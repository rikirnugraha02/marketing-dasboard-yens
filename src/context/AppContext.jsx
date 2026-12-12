import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  CURRENT_DATE,
  INITIAL_USERS,
  ALL_AVAILABLE_TABS,
  INITIAL_CAMPAIGNS,
  INITIAL_DELIVERABLES,
  INITIAL_KOL_SLOTS,
  INITIAL_CHECKINS,
  INITIAL_AUDIT_LOGS,
  INITIAL_SOCIAL_POSTS
} from '../data/mockData';
import { 
  supabase, 
  isSupabaseConfigured 
} from '../lib/supabaseClient';
import {
  fromDbCampaign, toDbCampaign,
  fromDbDeliverable, toDbDeliverable,
  fromDbKol, toDbKol,
  fromDbCheckin, toDbCheckin,
  fromDbAudit, toDbAudit,
  fromDbUser, toDbUser,
  fromDbSocialPost, toDbSocialPost
} from '../utils/supabaseAdapter';

const AppContext = createContext();

const STORAGE_KEYS = {
  USERS: 'yens_users',
  AUTH_USER: 'yens_auth_user',
  CAMPAIGNS: 'yens_campaigns',
  DELIVERABLES: 'yens_deliverables',
  KOL_SLOTS: 'yens_kol_slots',
  CHECKINS: 'yens_checkins',
  AUDIT_LOGS: 'yens_audit_logs',
  SOCIAL_POSTS: 'yens_social_posts'
};

export const AppProvider = ({ children }) => {
  // 1. Users state (auto-grant new 'social-media' tab once if upgrading from previous localStorage)
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USERS);
    const parsed = saved ? JSON.parse(saved) : INITIAL_USERS;
    if (saved && !localStorage.getItem('yens_migrated_socmed_tab')) {
      localStorage.setItem('yens_migrated_socmed_tab', '1');
      return parsed.map(u => ({
        ...u,
        allowedTabs: u.allowedTabs?.includes('social-media')
          ? u.allowedTabs
          : [...(u.allowedTabs || ['command-center']), 'social-media']
      }));
    }
    return parsed;
  });

  // 2. Authenticated user
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.AUTH_USER);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!parsed.allowedTabs?.includes('social-media') && !localStorage.getItem('yens_migrated_socmed_auth')) {
          localStorage.setItem('yens_migrated_socmed_auth', '1');
          return { ...parsed, allowedTabs: [...(parsed.allowedTabs || ['command-center']), 'social-media'] };
        }
        return parsed;
      } catch {
        return null;
      }
    }
    return null;
  });

  // 3. Campaigns state
  const [campaigns, setCampaigns] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CAMPAIGNS);
    return saved ? JSON.parse(saved) : INITIAL_CAMPAIGNS;
  });

  // 4. Deliverables state
  const [deliverables, setDeliverables] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.DELIVERABLES);
    return saved ? JSON.parse(saved) : INITIAL_DELIVERABLES;
  });

  // 5. KOL Slots state
  const [kolSlots, setKolSlots] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.KOL_SLOTS);
    return saved ? JSON.parse(saved) : INITIAL_KOL_SLOTS;
  });

  // 6. Checkins state
  const [checkins, setCheckins] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CHECKINS);
    return saved ? JSON.parse(saved) : INITIAL_CHECKINS;
  });

  // 7. Audit Logs state
  const [auditLogs, setAuditLogs] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  });

  // 8. Social Media Content Calendar Posts state
  const [socialPosts, setSocialPosts] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SOCIAL_POSTS);
    return saved ? JSON.parse(saved) : INITIAL_SOCIAL_POSTS;
  });

  // Modals & Navigation
  const [activeTab, setActiveTab] = useState('command-center');
  const [selectedPeriod, setSelectedPeriod] = useState('all'); // 'all' | 'YYYY-MM' (e.g. '2026-11', '2026-12')
  const [selectedSocialCampaignFilter, setSelectedSocialCampaignFilter] = useState('all');
  const [isCheckinModalOpen, setIsCheckinModalOpen] = useState(false);
  const [isCloudModalOpen, setIsCloudModalOpen] = useState(false);
  const [isNotifModalOpen, setIsNotifModalOpen] = useState(false);
  const [selectedCampaignId, setSelectedCampaignId] = useState(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [cloudHealth, setCloudHealth] = useState({
    status: isSupabaseConfigured ? 'checking' : 'offline', // 'offline' | 'checking' | 'connected' | 'partial' | 'error'
    errorMsg: '',
    tableStatus: {},
    lastChecked: null
  });

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CAMPAIGNS, JSON.stringify(campaigns));
  }, [campaigns]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DELIVERABLES, JSON.stringify(deliverables));
  }, [deliverables]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.KOL_SLOTS, JSON.stringify(kolSlots));
  }, [kolSlots]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CHECKINS, JSON.stringify(checkins));
  }, [checkins]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SOCIAL_POSTS, JSON.stringify(socialPosts));
  }, [socialPosts]);

  // Fetch initial data from Supabase if configured
  const fetchCloudData = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setCloudHealth({
        status: 'offline',
        errorMsg: 'Project URL atau Anon Key Supabase belum dikonfigurasi.',
        tableStatus: {},
        lastChecked: new Date().toISOString()
      });
      return;
    }

    try {
      setIsSyncing(true);
      setCloudHealth(prev => ({ ...prev, status: 'checking', errorMsg: '' }));

      const [uRes, cRes, dRes, kRes, chRes, aRes, spRes] = await Promise.all([
        supabase.from('users').select('*').order('created_at', { ascending: true }),
        supabase.from('campaigns').select('*').order('created_at', { ascending: true }),
        supabase.from('deliverables').select('*').order('created_at', { ascending: false }),
        supabase.from('kol_slots').select('*').order('created_at', { ascending: true }),
        supabase.from('checkins').select('*').order('created_at', { ascending: false }),
        supabase.from('audit_logs').select('*').order('created_at', { ascending: false }),
        supabase.from('social_posts').select('*').order('scheduled_date', { ascending: true })
      ]);

      const tableResults = {
        users: uRes,
        campaigns: cRes,
        deliverables: dRes,
        kol_slots: kRes,
        checkins: chRes,
        audit_logs: aRes,
        social_posts: spRes
      };

      const tableStatus = {};
      let okCount = 0;
      let firstError = '';

      Object.entries(tableResults).forEach(([tbl, res]) => {
        if (res.error) {
          tableStatus[tbl] = { ok: false, error: res.error.message, count: 0 };
          if (!firstError) firstError = `[${tbl}] ${res.error.message}`;
        } else {
          okCount++;
          tableStatus[tbl] = { ok: true, error: '', count: res.data?.length || 0 };
        }
      });

      if (uRes.data && uRes.data.length > 0) setUsers(uRes.data.map(fromDbUser));
      if (cRes.data && cRes.data.length > 0) setCampaigns(cRes.data.map(fromDbCampaign));
      if (dRes.data && dRes.data.length > 0) setDeliverables(dRes.data.map(fromDbDeliverable));
      if (kRes.data && kRes.data.length > 0) setKolSlots(kRes.data.map(fromDbKol));
      if (chRes.data && chRes.data.length > 0) setCheckins(chRes.data.map(fromDbCheckin));
      if (aRes.data && aRes.data.length > 0) setAuditLogs(aRes.data.map(fromDbAudit));
      if (spRes.data && spRes.data.length > 0) setSocialPosts(spRes.data.map(fromDbSocialPost));

      const totalTables = Object.keys(tableResults).length;
      const computedStatus =
        okCount === totalTables ? 'connected' :
        okCount > 0 ? 'partial' : 'error';

      setCloudHealth({
        status: computedStatus,
        errorMsg: firstError,
        tableStatus,
        lastChecked: new Date().toISOString()
      });
    } catch (err) {
      console.warn("Supabase fetch error:", err);
      setCloudHealth({
        status: 'error',
        errorMsg: err?.message || 'Gagal menghubungi server Supabase.',
        tableStatus: {},
        lastChecked: new Date().toISOString()
      });
    } finally {
      setIsSyncing(false);
    }
  }, []);

  // Push all local state data up to Supabase (useful for seeding empty cloud tables or manual sync)
  const pushLocalDataToCloud = async () => {
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, error: 'Supabase belum dikonfigurasi.' };
    }
    try {
      setIsSyncing(true);
      const ops = [
        users.length ? supabase.from('users').upsert(users.map(toDbUser)) : Promise.resolve({ error: null }),
        campaigns.length ? supabase.from('campaigns').upsert(campaigns.map(toDbCampaign)) : Promise.resolve({ error: null }),
        deliverables.length ? supabase.from('deliverables').upsert(deliverables.map(toDbDeliverable)) : Promise.resolve({ error: null }),
        kolSlots.length ? supabase.from('kol_slots').upsert(kolSlots.map(toDbKol)) : Promise.resolve({ error: null }),
        checkins.length ? supabase.from('checkins').upsert(checkins.map(toDbCheckin)) : Promise.resolve({ error: null }),
        auditLogs.length ? supabase.from('audit_logs').upsert(auditLogs.map(toDbAudit)) : Promise.resolve({ error: null }),
        socialPosts.length ? supabase.from('social_posts').upsert(socialPosts.map(toDbSocialPost)) : Promise.resolve({ error: null }),
      ];
      const results = await Promise.all(ops);
      const failed = results.find(r => r.error);
      await fetchCloudData();
      if (failed?.error) {
        return { ok: false, error: failed.error.message };
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message || 'Gagal upload data ke cloud.' };
    } finally {
      setIsSyncing(false);
    }
  };

  // Supabase Realtime Listener Setup
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    fetchCloudData();

    // Subscribe to all changes
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'campaigns' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setCampaigns(prev => [...prev.filter(x => x.id !== payload.new.id), fromDbCampaign(payload.new)]);
          } else if (payload.eventType === 'UPDATE') {
            setCampaigns(prev => prev.map(x => x.id === payload.new.id ? fromDbCampaign(payload.new) : x));
          } else if (payload.eventType === 'DELETE') {
            setCampaigns(prev => prev.filter(x => x.id !== payload.old.id));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'users' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setUsers(prev => [...prev.filter(x => x.id !== payload.new.id), fromDbUser(payload.new)]);
          } else if (payload.eventType === 'UPDATE') {
            setUsers(prev => prev.map(x => x.id === payload.new.id ? fromDbUser(payload.new) : x));
          } else if (payload.eventType === 'DELETE') {
            setUsers(prev => prev.filter(x => x.id !== payload.old.id));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'deliverables' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setDeliverables(prev => [fromDbDeliverable(payload.new), ...prev.filter(x => x.id !== payload.new.id)]);
          } else if (payload.eventType === 'UPDATE') {
            setDeliverables(prev => prev.map(x => x.id === payload.new.id ? fromDbDeliverable(payload.new) : x));
          } else if (payload.eventType === 'DELETE') {
            setDeliverables(prev => prev.filter(x => x.id !== payload.old.id));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'checkins' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setCheckins(prev => [fromDbCheckin(payload.new), ...prev.filter(x => x.id !== payload.new.id)]);
          } else if (payload.eventType === 'UPDATE') {
            setCheckins(prev => prev.map(x => x.id === payload.new.id ? fromDbCheckin(payload.new) : x));
          } else if (payload.eventType === 'DELETE') {
            setCheckins(prev => prev.filter(x => x.id !== payload.old.id));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'kol_slots' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setKolSlots(prev => [...prev.filter(x => x.id !== payload.new.id), fromDbKol(payload.new)]);
          } else if (payload.eventType === 'UPDATE') {
            setKolSlots(prev => prev.map(x => x.id === payload.new.id ? fromDbKol(payload.new) : x));
          } else if (payload.eventType === 'DELETE') {
            setKolSlots(prev => prev.filter(x => x.id !== payload.old.id));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'audit_logs' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setAuditLogs(prev => [fromDbAudit(payload.new), ...prev.filter(x => x.id !== payload.new.id)]);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'social_posts' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setSocialPosts(prev => [...prev.filter(x => x.id !== payload.new.id), fromDbSocialPost(payload.new)]);
          } else if (payload.eventType === 'UPDATE') {
            setSocialPosts(prev => prev.map(x => x.id === payload.new.id ? fromDbSocialPost(payload.new) : x));
          } else if (payload.eventType === 'DELETE') {
            setSocialPosts(prev => prev.filter(x => x.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchCloudData]);

  // Auth Functions
  const login = (inputUsername, inputPassword) => {
    const matched = users.find(
      u => u.username.toLowerCase() === inputUsername.trim().toLowerCase() && u.password === inputPassword.trim()
    );

    if (matched) {
      setCurrentUser(matched);
      // Set active tab to first allowed tab
      const firstTab = matched.allowedTabs && matched.allowedTabs.length > 0 
        ? matched.allowedTabs[0] 
        : 'command-center';
      setActiveTab(firstTab);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
    setActiveTab('command-center');
  };

  // User Management Actions (Super Admin Riki)
  const addUser = async (newUserData) => {
    const item = {
      ...newUserData,
      id: newUserData.id || `usr-${Date.now()}`
    };

    setUsers(prev => [...prev, item]);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('users').insert(toDbUser(item));
    }
  };

  const updateUser = async (userId, updatedData) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, ...updatedData } : u));

    if (currentUser && currentUser.id === userId) {
      setCurrentUser(prev => ({ ...prev, ...updatedData }));
    }

    if (isSupabaseConfigured && supabase) {
      await supabase.from('users').update(toDbUser({ id: userId, ...updatedData })).eq('id', userId);
    }
  };

  const deleteUser = async (userId) => {
    setUsers(prev => prev.filter(u => u.id !== userId));

    if (isSupabaseConfigured && supabase) {
      await supabase.from('users').delete().eq('id', userId);
    }
  };

  // Deliverable Actions
  const approveDeliverable = async (deliverableId, note = "Approved by Head of Marketing") => {
    const updatedStatus = 'Approved';
    
    setDeliverables(prev =>
      prev.map(item => item.id === deliverableId ? { ...item, status: updatedStatus, revisionNotes: '' } : item)
    );

    const target = deliverables.find(d => d.id === deliverableId);
    const newLog = {
      id: `log-${Date.now()}`,
      deliverableId,
      deliverableTitle: target?.title || deliverableId,
      action: 'Approved',
      actorId: currentUser?.id || 'riki',
      actorName: `${currentUser?.name || 'Riki'} (${currentUser?.roleLabel || 'Head of Marketing'})`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      note: note || "Deliverable approved for rollout."
    };
    setAuditLogs(prev => [newLog, ...prev]);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('deliverables').update({
        status: updatedStatus,
        revision_notes: ''
      }).eq('id', deliverableId);

      await supabase.from('audit_logs').insert(toDbAudit(newLog));
    }
  };

  const requestRevision = async (deliverableId, revisionNote) => {
    if (!revisionNote) return;

    setDeliverables(prev =>
      prev.map(item => item.id === deliverableId ? { ...item, status: 'Revision', revisionNotes: revisionNote } : item)
    );

    const target = deliverables.find(d => d.id === deliverableId);
    const newLog = {
      id: `log-${Date.now()}`,
      deliverableId,
      deliverableTitle: target?.title || deliverableId,
      action: 'Revision Requested',
      actorId: currentUser?.id || 'riki',
      actorName: `${currentUser?.name || 'Riki'} (${currentUser?.roleLabel || 'Head of Marketing'})`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      note: revisionNote
    };
    setAuditLogs(prev => [newLog, ...prev]);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('deliverables').update({
        status: 'Revision',
        revision_notes: revisionNote
      }).eq('id', deliverableId);

      await supabase.from('audit_logs').insert(toDbAudit(newLog));
    }
  };

  const updateDeliverableStatus = async (deliverableId, newStatus) => {
    setDeliverables(prev =>
      prev.map(item => item.id === deliverableId ? { ...item, status: newStatus } : item)
    );

    if (isSupabaseConfigured && supabase) {
      await supabase.from('deliverables').update({
        status: newStatus
      }).eq('id', deliverableId);
    }
  };

  const addDeliverable = async (newDeliverable) => {
    const item = {
      ...newDeliverable,
      id: `del-${Date.now()}`,
      status: newDeliverable.status || 'In Progress',
      priority: newDeliverable.priority || 'High',
      submittedAt: new Date().toISOString()
    };
    
    setDeliverables(prev => [item, ...prev]);

    const newLog = {
      id: `log-${Date.now()}`,
      deliverableId: item.id,
      deliverableTitle: item.title,
      action: 'Created',
      actorId: currentUser?.id || 'riki',
      actorName: `${currentUser?.name || 'Riki'} (${currentUser?.roleLabel || 'Head of Marketing'})`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      note: `Added task under campaign: ${item.campaignId}`
    };
    setAuditLogs(prev => [newLog, ...prev]);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('deliverables').insert(toDbDeliverable(item));
      await supabase.from('audit_logs').insert(toDbAudit(newLog));
    }
  };

  const addOrUpdateKolSlot = async (kolData) => {
    let finalItem = kolData;

    if (kolData.id) {
      setKolSlots(prev => prev.map(k => k.id === kolData.id ? { ...k, ...kolData } : k));
    } else {
      finalItem = {
        ...kolData,
        id: `kol-${Date.now()}`
      };
      setKolSlots(prev => [...prev, finalItem]);
    }

    if (isSupabaseConfigured && supabase) {
      await supabase.from('kol_slots').upsert(toDbKol(finalItem));
    }
  };

  const submitCheckin = async (checkinData) => {
    const newCheckin = {
      ...checkinData,
      id: `chk-${Date.now()}`,
      userId: currentUser?.id || 'riki',
      date: CURRENT_DATE,
      timestamp: new Date().toISOString(),
      resolved: !checkinData.hasBlocker
    };

    setCheckins(prev => [newCheckin, ...prev]);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('checkins').insert(toDbCheckin(newCheckin));
    }
  };

  const resolveBlocker = async (checkinId) => {
    setCheckins(prev =>
      prev.map(c => (c.id === checkinId ? { ...c, resolved: true } : c))
    );

    if (isSupabaseConfigured && supabase) {
      await supabase.from('checkins').update({ resolved: true }).eq('id', checkinId);
    }
  };

  const addCampaign = async (newCampaignData) => {
    const item = {
      ...newCampaignData,
      id: `cmp-${Date.now()}`,
      eventReadiness: {
        venueConfirmed: false,
        crewBriefed: false,
        merchandiseReady: false,
        posmPrinted: 0,
        notes: 'Baru dibuat — silakan isi detail kesiapan event.'
      }
    };

    setCampaigns(prev => [...prev, item]);

    const newLog = {
      id: `log-${Date.now()}`,
      deliverableId: item.id,
      deliverableTitle: item.title,
      action: 'Campaign Created',
      actorId: currentUser?.id || 'riki',
      actorName: `${currentUser?.name || 'Riki'} (${currentUser?.roleLabel || 'Head of Marketing'})`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      note: `Created campaign: ${item.brandPartner} (${item.periodStart} s/d ${item.periodEnd})`
    };
    setAuditLogs(prev => [newLog, ...prev]);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('campaigns').insert(toDbCampaign(item));
      await supabase.from('audit_logs').insert(toDbAudit(newLog));
    }
  };

  const updateCampaign = async (updatedCampaign) => {
    setCampaigns(prev => prev.map(c => c.id === updatedCampaign.id ? updatedCampaign : c));

    if (isSupabaseConfigured && supabase) {
      await supabase.from('campaigns').upsert(toDbCampaign(updatedCampaign));
    }
  };

  const updateCampaignStatus = async (campaignId, newStatus) => {
    setCampaigns(prev => prev.map(c => c.id === campaignId ? { ...c, status: newStatus } : c));

    if (isSupabaseConfigured && supabase) {
      await supabase.from('campaigns').update({ status: newStatus }).eq('id', campaignId);
    }
  };

  const deleteCampaign = async (campaignId) => {
    setCampaigns(prev => prev.filter(c => c.id !== campaignId));
    if (selectedCampaignId === campaignId) setSelectedCampaignId(null);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('campaigns').delete().eq('id', campaignId);
    }
  };

  // Social Media Content Calendar Actions
  const addSocialPost = async (postData) => {
    const item = {
      ...postData,
      id: `soc-${Date.now()}`
    };
    setSocialPosts(prev => [...prev, item]);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('social_posts').insert(toDbSocialPost(item));
    }
  };

  const updateSocialPost = async (updatedPost) => {
    setSocialPosts(prev => prev.map(p => p.id === updatedPost.id ? updatedPost : p));

    if (isSupabaseConfigured && supabase) {
      await supabase.from('social_posts').upsert(toDbSocialPost(updatedPost));
    }
  };

  const updateSocialPostStatus = async (postId, newStatus) => {
    setSocialPosts(prev => prev.map(p => p.id === postId ? { ...p, status: newStatus } : p));

    if (isSupabaseConfigured && supabase) {
      await supabase.from('social_posts').update({ status: newStatus }).eq('id', postId);
    }
  };

  const approveSocialPost = async (postId) => {
    setSocialPosts(prev => prev.map(p => p.id === postId ? { ...p, status: 'Scheduled', revisionNotes: '' } : p));

    const target = socialPosts.find(p => p.id === postId);
    const newLog = {
      id: `log-${Date.now()}`,
      deliverableId: postId,
      deliverableTitle: `[SocMed] ${target?.title || postId}`,
      action: 'Approved',
      actorId: currentUser?.id || 'riki',
      actorName: `${currentUser?.name || 'Riki'} (${currentUser?.roleLabel || 'Head of Marketing'})`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      note: 'Konten kalender sosial media disetujui & masuk jadwal tayang.'
    };
    setAuditLogs(prev => [newLog, ...prev]);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('social_posts').update({ status: 'Scheduled', revision_notes: '' }).eq('id', postId);
      await supabase.from('audit_logs').insert(toDbAudit(newLog));
    }
  };

  const requestSocialPostRevision = async (postId, note) => {
    if (!note) return;
    setSocialPosts(prev => prev.map(p => p.id === postId ? { ...p, status: 'Revision', revisionNotes: note } : p));

    if (isSupabaseConfigured && supabase) {
      await supabase.from('social_posts').update({ status: 'Revision', revision_notes: note }).eq('id', postId);
    }
  };

  const deleteSocialPost = async (postId) => {
    setSocialPosts(prev => prev.filter(p => p.id !== postId));

    if (isSupabaseConfigured && supabase) {
      await supabase.from('social_posts').delete().eq('id', postId);
    }
  };

  const resetAllData = async () => {
    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
    localStorage.removeItem(STORAGE_KEYS.CAMPAIGNS);
    localStorage.removeItem(STORAGE_KEYS.DELIVERABLES);
    localStorage.removeItem(STORAGE_KEYS.KOL_SLOTS);
    localStorage.removeItem(STORAGE_KEYS.CHECKINS);
    localStorage.removeItem(STORAGE_KEYS.AUDIT_LOGS);
    localStorage.removeItem(STORAGE_KEYS.SOCIAL_POSTS);

    setUsers(INITIAL_USERS);
    setCurrentUser(null);
    setCampaigns(INITIAL_CAMPAIGNS);
    setDeliverables(INITIAL_DELIVERABLES);
    setKolSlots(INITIAL_KOL_SLOTS);
    setCheckins(INITIAL_CHECKINS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setSocialPosts(INITIAL_SOCIAL_POSTS);
  };

  // Derived Alerts
  const pendingApprovals = deliverables.filter(d => d.status === 'Need Approval');
  const revisionsCount = deliverables.filter(d => d.status === 'Revision');
  const emptyKolSlots = kolSlots.filter(k => k.status === 'Slot Empty' || !k.kolName);
  
  const overdueDeliverables = deliverables.filter(d => {
    const isDone = d.status === 'Published/Done' || d.status === 'Approved';
    if (isDone) return false;
    const deadlineDate = d.deadline ? d.deadline.split('T')[0] : '';
    return deadlineDate && deadlineDate < CURRENT_DATE;
  });

  const activeBlockers = checkins.filter(c => c.hasBlocker && !c.resolved);

  return (
    <AppContext.Provider
      value={{
        currentDate: CURRENT_DATE,
        users,
        teamMembers: users, // Dynamic backwards-compatible alias
        currentUser,
        setCurrentUser,
        login,
        logout,
        addUser,
        updateUser,
        deleteUser,
        campaigns,
        deliverables,
        kolSlots,
        checkins,
        auditLogs,
        socialPosts,
        activeTab,
        setActiveTab,
        selectedPeriod,
        setSelectedPeriod,
        selectedSocialCampaignFilter,
        setSelectedSocialCampaignFilter,
        isCheckinModalOpen,
        setIsCheckinModalOpen,
        isCloudModalOpen,
        setIsCloudModalOpen,
        isNotifModalOpen,
        setIsNotifModalOpen,
        isCloudConnected: isSupabaseConfigured && cloudHealth.status === 'connected',
        isCloudConfigured: isSupabaseConfigured,
        cloudHealth,
        fetchCloudData,
        pushLocalDataToCloud,
        isSyncing,
        selectedCampaignId,
        setSelectedCampaignId,
        isMobileSidebarOpen,
        setIsMobileSidebarOpen,
        approveDeliverable,
        requestRevision,
        updateDeliverableStatus,
        addDeliverable,
        addOrUpdateKolSlot,
        submitCheckin,
        resolveBlocker,
        addCampaign,
        updateCampaign,
        updateCampaignStatus,
        deleteCampaign,
        addSocialPost,
        updateSocialPost,
        updateSocialPostStatus,
        approveSocialPost,
        requestSocialPostRevision,
        deleteSocialPost,
        resetAllData,
        pendingApprovals,
        revisionsCount,
        emptyKolSlots,
        overdueDeliverables,
        activeBlockers
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
