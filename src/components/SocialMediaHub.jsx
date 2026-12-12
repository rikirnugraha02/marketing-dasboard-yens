import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  LayoutGrid,
  List,
  Plus,
  ChevronLeft,
  ChevronRight,
  Layers,
  Clock,
  ExternalLink,
  Edit3,
  Check,
  AlertTriangle,
  Share2,
  Filter,
  Sparkles,
  CheckCircle2,
  Camera,
  MessageCircle,
  Video,
  PlaySquare,
  Globe
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getStatusBadgeStyle, formatPeriodLabel, campaignMatchesPeriod } from '../utils/formatters';
import { SocialPostFormModal, SOCIAL_PLATFORMS, SOCIAL_STATUSES } from './SocialPostFormModal';

const WEEKDAYS_ID = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const getPlatformBadge = (platform) => {
  switch (platform) {
    case 'Instagram':
      return { bg: 'bg-pink-50 text-pink-700 border-pink-200', dot: 'bg-pink-500', Icon: Camera };
    case 'TikTok':
      return { bg: 'bg-slate-900 text-white border-slate-800', dot: 'bg-cyan-400', Icon: Video };
    case 'WhatsApp':
      return { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500', Icon: MessageCircle };
    case 'YouTube':
      return { bg: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-600', Icon: PlaySquare };
    case 'Facebook':
      return { bg: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-600', Icon: Globe };
    default:
      return { bg: 'bg-slate-100 text-slate-700 border-slate-200', dot: 'bg-slate-500', Icon: Share2 };
  }
};

export const SocialMediaHub = () => {
  const {
    campaigns,
    socialPosts,
    teamMembers,
    currentUser,
    selectedPeriod,
    selectedSocialCampaignFilter,
    setSelectedSocialCampaignFilter,
    updateSocialPostStatus,
    approveSocialPost
  } = useApp();

  const isRiki = Boolean(currentUser?.isSuperAdmin || currentUser?.role === 'head_of_marketing');

  // View mode: 'calendar' | 'kanban' | 'list'
  const [viewMode, setViewMode] = useState('calendar');

  // Active Calendar Month ('YYYY-MM'), default to selectedPeriod if specific, else '2026-11'
  const [calendarMonth, setCalendarMonth] = useState(() =>
    selectedPeriod && selectedPeriod !== 'all' ? selectedPeriod : '2026-11'
  );

  useEffect(() => {
    if (selectedPeriod && selectedPeriod !== 'all') {
      setCalendarMonth(selectedPeriod);
    }
  }, [selectedPeriod]);

  // Filters
  const [platformFilter, setPlatformFilter] = useState('All');
  const [picFilter, setPicFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal state
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [defaultModalDate, setDefaultModalDate] = useState('');

  // Month navigation helpers
  const shiftMonth = (delta) => {
    const [y, m] = calendarMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    const next = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    setCalendarMonth(next);
  };

  // Filtered posts
  const filteredPosts = useMemo(() => {
    return socialPosts.filter((post) => {
      if (selectedSocialCampaignFilter !== 'all' && post.campaignId !== selectedSocialCampaignFilter) {
        return false;
      }
      if (platformFilter !== 'All' && post.platform !== platformFilter) return false;
      if (picFilter !== 'All' && post.picId !== picFilter) return false;
      if (statusFilter !== 'All' && post.status !== statusFilter) return false;
      return true;
    });
  }, [socialPosts, selectedSocialCampaignFilter, platformFilter, picFilter, statusFilter]);

  // Posts scoped to active calendar month (for calendar, metrics & campaign alignment)
  const monthPosts = useMemo(() => {
    return filteredPosts.filter((p) => p.scheduledDate && p.scheduledDate.startsWith(calendarMonth));
  }, [filteredPosts, calendarMonth]);

  // Active campaigns overlapping calendarMonth
  const activeMonthCampaigns = useMemo(() => {
    return campaigns.filter((c) => campaignMatchesPeriod(c, calendarMonth));
  }, [campaigns, calendarMonth]);

  // Calendar Grid cells for `calendarMonth` (Monday-first)
  const calendarDays = useMemo(() => {
    const [year, month] = calendarMonth.split('-').map(Number);
    const firstDayOfMonth = new Date(year, month - 1, 1);
    const daysInMonth = new Date(year, month, 0).getDate();
    // JS getDay(): 0=Sun..6=Sat -> Monday-first offset: (getDay() + 6) % 7
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;

    const cells = [];
    // Leading days from previous month
    const prevMonthLastDate = new Date(year, month - 1, 0).getDate();
    for (let i = startOffset - 1; i >= 0; i--) {
      const dNum = prevMonthLastDate - i;
      const prevDateObj = new Date(year, month - 2, dNum);
      const iso = `${prevDateObj.getFullYear()}-${String(prevDateObj.getMonth() + 1).padStart(2, '0')}-${String(dNum).padStart(2, '0')}`;
      cells.push({ date: iso, dayNum: dNum, inMonth: false });
    }
    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${calendarMonth}-${String(d).padStart(2, '0')}`;
      cells.push({ date: iso, dayNum: d, inMonth: true });
    }
    // Trailing days to complete 35 or 42 grid cells
    const totalCells = cells.length <= 35 ? 35 : 42;
    let nextDay = 1;
    while (cells.length < totalCells) {
      const nextDateObj = new Date(year, month, nextDay);
      const iso = `${nextDateObj.getFullYear()}-${String(nextDateObj.getMonth() + 1).padStart(2, '0')}-${String(nextDay).padStart(2, '0')}`;
      cells.push({ date: iso, dayNum: nextDay, inMonth: false });
      nextDay++;
    }
    return cells;
  }, [calendarMonth]);

  const handleOpenCreateOnDate = (dateStr) => {
    setEditingPost(null);
    setDefaultModalDate(dateStr || `${calendarMonth}-15`);
    setIsPostModalOpen(true);
  };

  const handleOpenEditPost = (post) => {
    setEditingPost(post);
    setDefaultModalDate('');
    setIsPostModalOpen(true);
  };

  const getCampaignMeta = (campaignId) => {
    if (!campaignId || campaignId === 'general') {
      return { brandPartner: 'Yen\'s Reguler', title: 'Konten Reguler / Evergreen' };
    }
    return campaigns.find(c => c.id === campaignId) || { brandPartner: 'Campaign', title: campaignId };
  };

  // Summary metrics for active calendarMonth
  const totalInMonth = monthPosts.length;
  const readyOrPublishedCount = monthPosts.filter(p => p.status === 'Scheduled' || p.status === 'Published').length;
  const needReviewCount = monthPosts.filter(p => p.status === 'Need Approval' || p.status === 'Revision').length;
  const productionCount = monthPosts.filter(p => ['Idea', 'Briefing', 'In Production'].includes(p.status)).length;

  // Kanban columns definition
  const kanbanColumns = [
    { id: 'idea', title: 'Idea & Briefing', statuses: ['Idea', 'Briefing'], accent: 'border-t-slate-400' },
    { id: 'prod', title: 'In Production', statuses: ['In Production'], accent: 'border-t-blue-500' },
    { id: 'review', title: 'Approval & Revisi', statuses: ['Need Approval', 'Revision'], accent: 'border-t-amber-500' },
    { id: 'scheduled', title: 'Scheduled (Siap Tayang)', statuses: ['Scheduled'], accent: 'border-t-teal-500' },
    { id: 'published', title: 'Published', statuses: ['Published'], accent: 'border-t-emerald-500' },
  ];

  const todayIso = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-[#F26522]" />
            <h1 className="text-xl font-extrabold text-slate-800 tracking-tight">
              Social Media Management & Content Calendar
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Selaraskan jadwal konten Instagram, TikTok, dan WhatsApp langsung dengan timeline Campaign & Brand Partner.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          {/* View Mode Switcher */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'calendar' ? 'bg-[#1B365D] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>Kalender</span>
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'kanban' ? 'bg-[#1B365D] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Pipeline</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'list' ? 'bg-[#1B365D] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Tabel Jadwal</span>
            </button>
          </div>

          <button
            onClick={() => handleOpenCreateOnDate('')}
            className="px-4 py-2.5 bg-[#F26522] hover:bg-[#D95314] text-white text-xs font-extrabold rounded-xl shadow-xs flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>+ Jadwalkan Konten</span>
          </button>
        </div>
      </div>

      {/* Campaign Alignment Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#1B365D]" />
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
              Sinkronisasi Campaign Aktif ({formatPeriodLabel(calendarMonth)})
            </h2>
          </div>
          <span className="text-[11px] text-slate-400">
            Klik campaign untuk memfilter kalender konten
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedSocialCampaignFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
              selectedSocialCampaignFilter === 'all'
                ? 'bg-[#1B365D] text-white border-[#1B365D] shadow-xs'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
            }`}
          >
            <span>Semua Program</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white/20">
              {socialPosts.filter(p => p.scheduledDate?.startsWith(calendarMonth)).length}
            </span>
          </button>

          {activeMonthCampaigns.map((camp) => {
            const countForCamp = socialPosts.filter(
              p => p.campaignId === camp.id && p.scheduledDate?.startsWith(calendarMonth)
            ).length;
            const isSelected = selectedSocialCampaignFilter === camp.id;
            const noContentAlert = countForCamp === 0;

            return (
              <button
                key={camp.id}
                onClick={() => setSelectedSocialCampaignFilter(isSelected ? 'all' : camp.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
                  isSelected
                    ? 'bg-[#F26522] text-white border-[#F26522] shadow-xs'
                    : noContentAlert
                      ? 'bg-rose-50 text-rose-800 border-rose-200 hover:border-rose-300'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#1B365D]/40'
                }`}
              >
                <span className="font-extrabold">{camp.brandPartner}</span>
                <span className="hidden sm:inline opacity-80 truncate max-w-[140px]">
                  • {camp.title.replace(/^Yen's x [^:]+:\s*/i, '')}
                </span>
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                  isSelected
                    ? 'bg-white/25 text-white'
                    : noContentAlert
                      ? 'bg-rose-200 text-rose-900'
                      : 'bg-[#1B365D]/10 text-[#1B365D]'
                }`}>
                  {noContentAlert ? '0 Konten!' : `${countForCamp} konten`}
                </span>
              </button>
            );
          })}

          <button
            onClick={() => setSelectedSocialCampaignFilter(selectedSocialCampaignFilter === 'general' ? 'all' : 'general')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
              selectedSocialCampaignFilter === 'general'
                ? 'bg-[#F26522] text-white border-[#F26522]'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
            }`}
          >
            <span>Reguler / Evergreen</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-200 text-slate-700">
              {socialPosts.filter(p => p.campaignId === 'general' && p.scheduledDate?.startsWith(calendarMonth)).length}
            </span>
          </button>
        </div>
      </div>

      {/* Metrics & Filter Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase text-slate-400">Konten Bulan Ini</span>
          <p className="text-xl font-black text-[#1B365D] mt-0.5">{totalInMonth} Post</p>
          <span className="text-[11px] text-slate-500">{formatPeriodLabel(calendarMonth)}</span>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase text-slate-400">Siap / Sudah Tayang</span>
          <p className="text-xl font-black text-emerald-600 mt-0.5">{readyOrPublishedCount} Post</p>
          <span className="text-[11px] text-slate-500">Scheduled & Published</span>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase text-slate-400">Menunggu Review / Revisi</span>
          <p className="text-xl font-black text-amber-600 mt-0.5">{needReviewCount} Post</p>
          <span className="text-[11px] text-slate-500">Butuh approval Riki</span>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase text-slate-400">Sedang Diproduksi</span>
          <p className="text-xl font-black text-blue-600 mt-0.5">{productionCount} Post</p>
          <span className="text-[11px] text-slate-500">Idea, Briefing & Editing</span>
        </div>
      </div>

      {/* Month Navigator & Multi-Filters */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Month Switcher */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => shiftMonth(-1)}
            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600"
            title="Bulan Sebelumnya"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="min-w-[160px] text-center">
            <span className="text-sm font-extrabold text-[#1B365D]">
              {formatPeriodLabel(calendarMonth)}
            </span>
          </div>
          <button
            onClick={() => shiftMonth(1)}
            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600"
            title="Bulan Berikutnya"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Platform / PIC / Status filters */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-bold flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>

          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-slate-50 font-semibold text-slate-700"
          >
            <option value="All">Semua Platform</option>
            {SOCIAL_PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
          </select>

          <select
            value={picFilter}
            onChange={(e) => setPicFilter(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-slate-50 font-semibold text-slate-700"
          >
            <option value="All">Semua PIC</option>
            {teamMembers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-slate-50 font-semibold text-slate-700"
          >
            <option value="All">Semua Status</option>
            {SOCIAL_STATUSES.map(st => <option key={st} value={st}>{st}</option>)}
          </select>
        </div>
      </div>

      {/* ============================================================== */}
      {/* VIEW 1: MONTHLY CONTENT CALENDAR GRID */}
      {/* ============================================================== */}
      {viewMode === 'calendar' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {/* Weekday Headers */}
          <div className="grid grid-cols-7 bg-[#1B365D] text-white text-center text-[11px] font-extrabold uppercase tracking-wider">
            {WEEKDAYS_ID.map((day) => (
              <div key={day} className="py-2.5 border-r border-white/10 last:border-r-0">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Cells */}
          <div className="grid grid-cols-1 sm:grid-cols-7 divide-y sm:divide-y-0 border-t border-slate-200">
            {calendarDays.map((cell) => {
              const dayPosts = filteredPosts
                .filter((p) => p.scheduledDate === cell.date)
                .sort((a, b) => (a.scheduledTime || '').localeCompare(b.scheduledTime || ''));
              const isToday = cell.date === todayIso;

              return (
                <div
                  key={cell.date}
                  className={`group min-h-[120px] sm:min-h-[140px] p-2 border-b sm:border-r border-slate-200 flex flex-col transition-colors ${
                    !cell.inMonth ? 'bg-slate-50/70 text-slate-400' : 'bg-white hover:bg-slate-50/40'
                  } ${isToday ? 'ring-2 ring-inset ring-[#F26522]/50 bg-orange-50/20' : ''}`}
                >
                  {/* Day Header */}
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className={`text-xs font-extrabold px-1.5 py-0.5 rounded-md ${
                        isToday
                          ? 'bg-[#F26522] text-white'
                          : cell.inMonth
                            ? 'text-slate-700'
                            : 'text-slate-400'
                      }`}
                    >
                      {cell.dayNum}
                      <span className="sm:hidden ml-1 font-normal text-[11px]">
                        ({cell.date})
                      </span>
                    </span>

                    <button
                      onClick={() => handleOpenCreateOnDate(cell.date)}
                      className="sm:opacity-0 group-hover:opacity-100 p-1 rounded-md bg-[#1B365D]/10 hover:bg-[#F26522] text-[#1B365D] hover:text-white transition-all"
                      title={`Tambah konten tanggal ${cell.date}`}
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Posts Stack */}
                  <div className="space-y-1.5 flex-1">
                    {dayPosts.map((post) => {
                      const pMeta = getPlatformBadge(post.platform);
                      const camp = getCampaignMeta(post.campaignId);
                      const pic = teamMembers.find(m => m.id === post.picId);

                      return (
                        <div
                          key={post.id}
                          onClick={() => handleOpenEditPost(post)}
                          className={`p-1.5 rounded-lg border text-[10px] cursor-pointer hover:shadow-sm transition-all ${pMeta.bg}`}
                        >
                          <div className="flex items-center justify-between gap-1 mb-0.5">
                            <span className="font-extrabold uppercase tracking-tight truncate">
                              {post.format}
                            </span>
                            <span className="font-mono opacity-75 shrink-0">{post.scheduledTime}</span>
                          </div>
                          <p className="font-bold leading-tight line-clamp-2">
                            {post.title}
                          </p>
                          <div className="flex items-center justify-between gap-1 mt-1 pt-1 border-t border-current/15">
                            <span className="font-bold opacity-85 truncate max-w-[70px]">
                              {camp.brandPartner}
                            </span>
                            <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold border ${getStatusBadgeStyle(post.status)}`}>
                              {post.status === 'Published' ? '✓ Live' : post.status}
                            </span>
                          </div>
                          {pic && (
                            <div className="text-[9px] opacity-70 mt-0.5">PIC: {pic.name}</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* VIEW 2: KANBAN PRODUCTION PIPELINE */}
      {/* ============================================================== */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {kanbanColumns.map((col) => {
            const colPosts = filteredPosts
              .filter((p) => col.statuses.includes(p.status))
              .sort((a, b) => (a.scheduledDate || '').localeCompare(b.scheduledDate || ''));

            return (
              <div
                key={col.id}
                className={`bg-slate-100/80 rounded-2xl border border-slate-200 border-t-4 ${col.accent} p-3 flex flex-col min-h-[380px]`}
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <h3 className="text-xs font-extrabold text-slate-800">{col.title}</h3>
                  <span className="text-[11px] font-bold bg-white px-2 py-0.5 rounded-full text-slate-600 border border-slate-200">
                    {colPosts.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1">
                  {colPosts.map((post) => {
                    const pMeta = getPlatformBadge(post.platform);
                    const camp = getCampaignMeta(post.campaignId);
                    const pic = teamMembers.find(m => m.id === post.picId);

                    return (
                      <div
                        key={post.id}
                        className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition-all space-y-2"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${pMeta.bg}`}>
                            {post.platform} • {post.format}
                          </span>
                          <button
                            onClick={() => handleOpenEditPost(post)}
                            className="p-1 text-slate-400 hover:text-[#1B365D]"
                            title="Edit Detail"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <h4
                          onClick={() => handleOpenEditPost(post)}
                          className="text-xs font-extrabold text-slate-800 leading-snug cursor-pointer hover:text-[#F26522]"
                        >
                          {post.title}
                        </h4>

                        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                          <span className="font-bold px-2 py-0.5 rounded bg-[#1B365D]/10 text-[#1B365D]">
                            {camp.brandPartner}
                          </span>
                          <span className="text-slate-500 flex items-center gap-0.5">
                            <CalendarIcon className="w-3 h-3" /> {post.scheduledDate}
                          </span>
                        </div>

                        {post.revisionNotes && (
                          <div className="text-[10px] bg-amber-50 text-amber-800 p-1.5 rounded border border-amber-200">
                            Revisi: {post.revisionNotes}
                          </div>
                        )}

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                          <span className="text-[10px] font-semibold text-slate-500">
                            PIC: <strong className="text-slate-700">{pic?.name}</strong>
                          </span>

                          {isRiki && post.status === 'Need Approval' ? (
                            <button
                              onClick={() => approveSocialPost(post.id)}
                              className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-md flex items-center gap-1"
                            >
                              <Check className="w-3 h-3" /> Approve
                            </button>
                          ) : (
                            <select
                              value={post.status}
                              onChange={(e) => updateSocialPostStatus(post.id, e.target.value)}
                              className="text-[10px] font-bold p-1 border border-slate-200 rounded bg-slate-50"
                            >
                              {SOCIAL_STATUSES.map(st => <option key={st} value={st}>{st}</option>)}
                            </select>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {colPosts.length === 0 && (
                    <div className="text-center py-8 text-[11px] text-slate-400">
                      Kosong
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ============================================================== */}
      {/* VIEW 3: SCHEDULE TABLE */}
      {/* ============================================================== */}
      {viewMode === 'list' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#1B365D] text-white text-[10px] uppercase tracking-wider font-bold">
                <tr>
                  <th className="py-3 px-4">Tanggal & Jam</th>
                  <th className="py-3 px-4">Platform & Format</th>
                  <th className="py-3 px-4">Judul & Hook Konten</th>
                  <th className="py-3 px-4">Campaign Terkait</th>
                  <th className="py-3 px-4">PIC</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPosts
                  .slice()
                  .sort((a, b) => (a.scheduledDate || '').localeCompare(b.scheduledDate || ''))
                  .map((post) => {
                    const pMeta = getPlatformBadge(post.platform);
                    const camp = getCampaignMeta(post.campaignId);
                    const pic = teamMembers.find(m => m.id === post.picId);

                    return (
                      <tr key={post.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-extrabold text-slate-800">{post.scheduledDate}</div>
                          <div className="text-[11px] text-slate-400">{post.scheduledTime} WIB</div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-bold ${pMeta.bg}`}>
                            {post.platform} • {post.format}
                          </span>
                          <div className="text-[10px] text-slate-400 mt-0.5">{post.pillar}</div>
                        </td>
                        <td className="py-3 px-4 max-w-xs">
                          <div className="font-bold text-slate-800">{post.title}</div>
                          {post.hook && <p className="text-[11px] text-slate-500 line-clamp-1">Hook: {post.hook}</p>}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded bg-[#1B365D]/10 text-[#1B365D] font-bold text-[11px]">
                            {camp.brandPartner}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-700">{pic?.name}</td>
                        <td className="py-3 px-4">
                          <select
                            value={post.status}
                            onChange={(e) => updateSocialPostStatus(post.id, e.target.value)}
                            className={`text-[11px] font-bold px-2 py-1 rounded-lg border cursor-pointer ${getStatusBadgeStyle(post.status)}`}
                          >
                            {SOCIAL_STATUSES.map(st => <option key={st} value={st}>{st}</option>)}
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {post.draftLink && (
                              <a
                                href={post.draftLink}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg"
                                title="Buka Draft"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                            <button
                              onClick={() => handleOpenEditPost(post)}
                              className="px-2.5 py-1.5 bg-[#1B365D] hover:bg-[#24477A] text-white rounded-lg font-bold flex items-center gap-1"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                {filteredPosts.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400">
                      Belum ada jadwal konten sesuai filter saat ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      <SocialPostFormModal
        isOpen={isPostModalOpen}
        onClose={() => {
          setIsPostModalOpen(false);
          setEditingPost(null);
        }}
        editPost={editingPost}
        defaultDate={defaultModalDate}
        defaultCampaignId={selectedSocialCampaignFilter}
      />

    </div>
  );
};
