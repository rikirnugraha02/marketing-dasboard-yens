import React, { useState } from 'react';
import { 
  Layers, 
  Plus, 
  Calendar, 
  Target, 
  FileText, 
  CheckCircle2, 
  Users, 
  Sparkles, 
  ExternalLink, 
  X, 
  Edit3, 
  AlertTriangle,
  ChevronRight,
  Trash2,
  FolderPlus,
  Filter,
  Share2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { 
  formatIDR, 
  formatDateTime, 
  formatDateOnly, 
  getStatusBadgeStyle, 
  PERIOD_OPTIONS, 
  formatPeriodLabel, 
  campaignMatchesPeriod 
} from '../utils/formatters';
import { AddTaskModal } from './AddTaskModal';
import { CampaignFormModal } from './CampaignFormModal';

const CAMPAIGN_STATUSES = ['Active', 'Planning', 'Completed', 'Paused', 'Cancelled'];

export const CampaignsHub = () => {
  const { 
    campaigns, 
    deliverables, 
    kolSlots, 
    socialPosts,
    teamMembers, 
    currentUser,
    selectedPeriod,
    setSelectedPeriod,
    setActiveTab,
    setSelectedSocialCampaignFilter,
    updateDeliverableStatus,
    addOrUpdateKolSlot,
    updateCampaign,
    updateCampaignStatus,
    deleteCampaign,
    selectedCampaignId,
    setSelectedCampaignId
  } = useApp();

  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [isCampaignFormOpen, setIsCampaignFormOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [activeModalTab, setActiveModalTab] = useState('brief'); // 'brief' | 'deliverables' | 'kol' | 'readiness'
  
  // Quick Inline Brief Edit state inside Detail Modal
  const [isInlineEditingBrief, setIsInlineEditingBrief] = useState(false);
  const [inlineBriefText, setInlineBriefText] = useState('');
  const [inlineActualValue, setInlineActualValue] = useState('');

  // Quick KOL Assignment state
  const [editingKolSlot, setEditingKolSlot] = useState(null);
  const [kolFormName, setKolFormName] = useState('');
  const [kolFormStatus, setKolFormStatus] = useState('Briefed');
  const [kolFormDate, setKolFormDate] = useState('2026-11-20');

  // Quick Add KOL Slot state
  const [isAddingKol, setIsAddingKol] = useState(false);
  const [newKolWeek, setNewKolWeek] = useState('');
  const [newKolName, setNewKolName] = useState('');
  const [newKolStatus, setNewKolStatus] = useState('Briefed');
  const [newKolDate, setNewKolDate] = useState('');

  // Find currently opened campaign modal
  const activeCampaign = campaigns.find(c => c.id === selectedCampaignId) || null;

  // Filtered campaigns by period and status
  const filteredCampaigns = campaigns.filter(c => {
    const matchPeriod = campaignMatchesPeriod(c, selectedPeriod);
    const matchStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchPeriod && matchStatus;
  });

  const handleOpenCampaignModal = (campId) => {
    setSelectedCampaignId(campId);
    setActiveModalTab('brief');
    setIsInlineEditingBrief(false);
  };

  const handleOpenCreateCampaign = () => {
    setEditingCampaign(null);
    setIsCampaignFormOpen(true);
  };

  const handleOpenEditCampaign = (camp) => {
    setEditingCampaign(camp);
    setIsCampaignFormOpen(true);
  };

  const handleSaveInlineBrief = async () => {
    if (!activeCampaign) return;
    await updateCampaign({
      ...activeCampaign,
      brief: inlineBriefText.trim() || activeCampaign.brief,
      actualValue: inlineActualValue !== '' ? Number(inlineActualValue) : activeCampaign.actualValue
    });
    setIsInlineEditingBrief(false);
  };

  const handleToggleReadinessField = async (field) => {
    if (!activeCampaign) return;
    const current = activeCampaign.eventReadiness || {};
    await updateCampaign({
      ...activeCampaign,
      eventReadiness: {
        ...current,
        [field]: !current[field]
      }
    });
  };

  const handlePosmChange = async (val) => {
    if (!activeCampaign) return;
    const current = activeCampaign.eventReadiness || {};
    await updateCampaign({
      ...activeCampaign,
      eventReadiness: {
        ...current,
        posmPrinted: Number(val)
      }
    });
  };

  const handleSaveKolSlot = (e) => {
    e.preventDefault();
    if (!editingKolSlot) return;

    addOrUpdateKolSlot({
      ...editingKolSlot,
      kolName: kolFormName.trim() || 'Momfluencer Candidate',
      status: kolFormStatus,
      publishDate: kolFormDate
    });

    setEditingKolSlot(null);
  };

  const handleCreateKolSlot = async (e) => {
    e.preventDefault();
    if (!activeCampaign || !newKolWeek.trim()) return;
    await addOrUpdateKolSlot({
      campaignId: activeCampaign.id,
      week: newKolWeek.trim(),
      kolName: newKolName.trim(),
      picId: currentUser?.id || 'fanny',
      status: newKolName.trim() ? newKolStatus : 'Slot Empty',
      publishDate: newKolDate
    });
    setNewKolWeek('');
    setNewKolName('');
    setNewKolDate('');
    setIsAddingKol(false);
  };

  const handleDeleteCampaign = async (camp) => {
    if (window.confirm(`Hapus campaign "${camp.title}"? Tindakan ini tidak bisa dibatalkan.`)) {
      await deleteCampaign(camp.id);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#F26522]" />
            <h1 className="text-xl font-extrabold text-slate-800 tracking-tight">
              Campaigns & Programs Hub ({formatPeriodLabel(selectedPeriod)})
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Kelola program kemitraan brand retail, brief SKP, target realisasi, dan status aktivasi seluruh outlet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          <button
            onClick={handleOpenCreateCampaign}
            className="px-4 py-2.5 bg-[#1B365D] hover:bg-[#24477A] text-white text-xs font-bold rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all"
          >
            <FolderPlus className="w-4 h-4 text-[#F26522]" />
            <span>+ Tambah Campaign</span>
          </button>

          <button
            onClick={() => setIsAddTaskOpen(true)}
            className="px-4 py-2.5 bg-[#F26522] hover:bg-[#D95314] text-white text-xs font-bold rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add Task / Deliverable</span>
          </button>
        </div>
      </div>

      {/* Period & Status Filter Bar */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-400 uppercase mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" /> Status:
          </span>
          {['All', ...CAMPAIGN_STATUSES].map(st => {
            const count = st === 'All'
              ? campaigns.filter(c => campaignMatchesPeriod(c, selectedPeriod)).length
              : campaigns.filter(c => campaignMatchesPeriod(c, selectedPeriod) && c.status === st).length;
            return (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  statusFilter === st
                    ? 'bg-[#1B365D] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st === 'All' ? 'Semua' : st} ({count})
              </button>
            );
          })}
        </div>

        {/* Period Switcher */}
        <div className="flex items-center gap-2">
          <Calendar className="w-3.5 h-3.5 text-[#F26522]" />
          <span className="text-xs font-bold text-slate-500">Periode:</span>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-1.5 text-xs font-bold text-[#1B365D] bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F26522]"
          >
            {PERIOD_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Campaigns Grid */}
      {filteredCampaigns.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-3">
          <Layers className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-extrabold text-slate-700">
            Belum ada campaign di periode {formatPeriodLabel(selectedPeriod)}
            {statusFilter !== 'All' ? ` dengan status "${statusFilter}"` : ''}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Tambahkan campaign baru untuk periode ini atau ganti filter periode ke "Semua Periode".
          </p>
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              onClick={handleOpenCreateCampaign}
              className="px-4 py-2 bg-[#F26522] hover:bg-[#D95314] text-white text-xs font-bold rounded-xl shadow-xs inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Campaign Baru</span>
            </button>
            {selectedPeriod !== 'all' && (
              <button
                onClick={() => { setSelectedPeriod('all'); setStatusFilter('All'); }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
              >
                Tampilkan Semua Periode
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredCampaigns.map((camp) => {
            const campDeliverables = deliverables.filter(d => d.campaignId === camp.id);
            const campKolSlots = kolSlots.filter(k => k.campaignId === camp.id);
            const campSocialPosts = (socialPosts || []).filter(p => p.campaignId === camp.id);
            const emptySlots = campKolSlots.filter(k => k.status === 'Slot Empty' || !k.kolName);
            const percent = camp.targetValue > 0 ? Math.min(100, Math.round((camp.actualValue / camp.targetValue) * 100)) : 0;
            const isCurrency = camp.targetValue > 1000;

            return (
              <div 
                key={camp.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all p-6 flex flex-col justify-between"
              >
                <div>
                  {/* Partner badge, Quick Status Select & Period */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-xs px-2.5 py-1 rounded-lg bg-[#1B365D] text-white">
                        {camp.brandPartner}
                      </span>
                      <select
                        value={camp.status}
                        onChange={(e) => updateCampaignStatus(camp.id, e.target.value)}
                        title="Ubah status campaign"
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border cursor-pointer focus:outline-none ${getStatusBadgeStyle(camp.status)}`}
                      >
                        {CAMPAIGN_STATUSES.map(st => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <div className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{formatDateOnly(camp.periodStart)} – {formatDateOnly(camp.periodEnd)}</span>
                      </div>
                      <button
                        onClick={() => handleOpenEditCampaign(camp)}
                        className="p-1.5 text-slate-400 hover:text-[#1B365D] hover:bg-slate-100 rounded-lg transition-colors"
                        title="Edit Campaign & Brief"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h2 className="text-base font-extrabold text-slate-800 leading-snug">
                    {camp.title}
                  </h2>

                  <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                    {camp.brief}
                  </p>

                  {/* KPI Bar */}
                  <div className="mt-4 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                    <div className="flex justify-between items-center text-xs mb-1.5">
                      <span className="font-medium text-slate-600 flex items-center gap-1">
                        <Target className="w-3.5 h-3.5 text-[#F26522]" />
                        {camp.kpiLabel}
                      </span>
                      <span className="font-extrabold text-slate-800">{percent}%</span>
                    </div>

                    <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          percent >= 70 ? 'bg-emerald-500' : percent >= 30 ? 'bg-[#F26522]' : 'bg-amber-500'
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <div className="flex justify-between text-[11px] text-slate-500 mt-2">
                      <span>Realisasi: <strong className="text-slate-800">{isCurrency ? formatIDR(camp.actualValue) : `${camp.actualValue} Peserta`}</strong></span>
                      <span>Target: {isCurrency ? formatIDR(camp.targetValue) : `${camp.targetValue} Peserta`}</span>
                    </div>
                  </div>

                  {/* Stores & Mini stats */}
                  <div className="mt-4 flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase mr-1">Toko:</span>
                    {(camp.stores || []).map((st) => (
                      <span key={st} className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                        {st}
                      </span>
                    ))}
                  </div>

                  {/* Alerts inside card if any */}
                  {emptySlots.length > 0 && (
                    <div className="mt-3 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 p-2 rounded-lg flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      <span>Perhatian: Ada {emptySlots.length} slot KOL mingguan yang masih kosong!</span>
                    </div>
                  )}
                </div>

                {/* Card Footer CTA */}
                <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] text-slate-400">
                    <span className="font-bold text-slate-700">{campDeliverables.length}</span> Tasks &bull;{' '}
                    <span className="font-bold text-slate-700">{campKolSlots.length}</span> KOL &bull;{' '}
                    <span className="font-bold text-pink-600">{campSocialPosts.length}</span> Konten
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setSelectedSocialCampaignFilter(camp.id);
                        setActiveTab('social-media');
                      }}
                      className="px-2.5 py-1.5 bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 text-xs font-bold rounded-lg flex items-center gap-1 transition-colors"
                      title="Buka Content Calendar untuk campaign ini"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Kalender</span>
                    </button>

                    <button
                      onClick={() => handleOpenEditCampaign(camp)}
                      className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg flex items-center gap-1 transition-colors"
                      title="Edit Brief, Target & Periode"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Edit</span>
                    </button>

                    <button
                      onClick={() => handleOpenCampaignModal(camp.id)}
                      className="px-3.5 py-1.5 bg-[#1B365D] hover:bg-[#24477A] text-white text-xs font-bold rounded-lg shadow-xs flex items-center gap-1 transition-colors"
                    >
                      <span>Buka Detail & 4 Tab</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* ============================================================== */}
      {/* CAMPAIGN DETAIL MODAL / DRAWER (WITH 4 TABS) */}
      {/* ============================================================== */}
      {activeCampaign && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setSelectedCampaignId(null)}
        >
          <div 
            className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 sm:p-6 bg-[#1B365D] text-white flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded bg-[#F26522] text-white">
                    {activeCampaign.brandPartner}
                  </span>
                  <span className="text-xs font-semibold text-slate-300">
                    {formatDateOnly(activeCampaign.periodStart)} – {formatDateOnly(activeCampaign.periodEnd)}
                  </span>
                  <select
                    value={activeCampaign.status}
                    onChange={(e) => updateCampaignStatus(activeCampaign.id, e.target.value)}
                    className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/15 text-white border border-white/25 cursor-pointer focus:outline-none"
                  >
                    {CAMPAIGN_STATUSES.map(st => (
                      <option key={st} value={st} className="text-slate-900">{st}</option>
                    ))}
                  </select>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  {activeCampaign.title}
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 mt-1">
                  <span>Stores: {(activeCampaign.stores || []).join(', ')}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => handleOpenEditCampaign(activeCampaign)}
                  className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors"
                  title="Edit seluruh detail campaign"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Edit Campaign</span>
                </button>
                <button
                  onClick={() => setSelectedCampaignId(null)}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* 4 Tabs Navigation */}
            <div className="flex border-b border-slate-200 bg-slate-50 px-6 overflow-x-auto">
              <button
                onClick={() => setActiveModalTab('brief')}
                className={`py-3 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
                  activeModalTab === 'brief'
                    ? 'border-[#F26522] text-[#F26522]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>1. Program Brief & SKP</span>
              </button>

              <button
                onClick={() => setActiveModalTab('deliverables')}
                className={`py-3 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
                  activeModalTab === 'deliverables'
                    ? 'border-[#F26522] text-[#F26522]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>2. Deliverables Checklist ({deliverables.filter(d => d.campaignId === activeCampaign.id).length})</span>
              </button>

              <button
                onClick={() => setActiveModalTab('kol')}
                className={`py-3 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
                  activeModalTab === 'kol'
                    ? 'border-[#F26522] text-[#F26522]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>3. Weekly KOL Matrix</span>
              </button>

              <button
                onClick={() => setActiveModalTab('readiness')}
                className={`py-3 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
                  activeModalTab === 'readiness'
                    ? 'border-[#F26522] text-[#F26522]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>4. Event Readiness</span>
              </button>
            </div>

            {/* Modal Body Content */}
            <div className="p-6 overflow-y-auto flex-1 text-xs">
              
              {/* TAB 1: PROGRAM BRIEF & SKP */}
              {activeModalTab === 'brief' && (
                <div className="space-y-5">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-extrabold text-sm text-slate-800">Ringkasan Mekanisme & Target (SKP)</h3>
                      {!isInlineEditingBrief && (
                        <button
                          onClick={() => {
                            setInlineBriefText(activeCampaign.brief || '');
                            setInlineActualValue(String(activeCampaign.actualValue ?? 0));
                            setIsInlineEditingBrief(true);
                          }}
                          className="px-2.5 py-1 bg-white hover:bg-slate-100 text-[#1B365D] border border-slate-300 rounded-lg font-bold text-[11px] flex items-center gap-1"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit Brief / Realisasi</span>
                        </button>
                      )}
                    </div>

                    {isInlineEditingBrief ? (
                      <div className="space-y-3">
                        <textarea
                          rows={4}
                          value={inlineBriefText}
                          onChange={(e) => setInlineBriefText(e.target.value)}
                          className="w-full p-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#F26522] bg-white"
                          placeholder="Edit mekanisme / brief campaign..."
                        />
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Update Realisasi ({activeCampaign.targetValue > 1000 ? 'IDR' : 'Peserta'}):
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={inlineActualValue}
                            onChange={(e) => setInlineActualValue(e.target.value)}
                            className="w-full sm:w-64 p-2 border border-slate-300 rounded-lg text-xs font-bold bg-white focus:outline-none focus:ring-2 focus:ring-[#F26522]"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={handleSaveInlineBrief}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs"
                          >
                            Simpan Perubahan
                          </button>
                          <button
                            onClick={() => setIsInlineEditingBrief(false)}
                            className="px-3 py-1.5 text-slate-600 hover:text-slate-900 font-semibold text-xs"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-slate-700 leading-relaxed text-xs sm:text-sm whitespace-pre-line">
                        {activeCampaign.brief}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white p-4 rounded-xl border border-slate-200">
                      <span className="text-slate-400 font-bold block uppercase text-[10px]">Target Key Metric</span>
                      <p className="text-lg font-extrabold text-[#1B365D] mt-1">
                        {activeCampaign.targetValue > 1000 ? formatIDR(activeCampaign.targetValue) : `${activeCampaign.targetValue} Peserta`}
                      </p>
                      <span className="text-[11px] text-slate-500">{activeCampaign.kpiLabel}</span>
                    </div>

                    <div className="bg-white p-4 rounded-xl border border-slate-200">
                      <span className="text-slate-400 font-bold block uppercase text-[10px]">Realisasi Saat Ini</span>
                      <p className="text-lg font-extrabold text-emerald-600 mt-1">
                        {activeCampaign.targetValue > 1000 ? formatIDR(activeCampaign.actualValue) : `${activeCampaign.actualValue} Peserta`}
                      </p>
                      <span className="text-[11px] text-slate-500">
                        {activeCampaign.targetValue > 0 ? Math.round((activeCampaign.actualValue / activeCampaign.targetValue) * 100) : 0}% dari target
                      </span>
                    </div>

                    <div className="bg-white p-4 rounded-xl border border-slate-200">
                      <span className="text-slate-400 font-bold block uppercase text-[10px]">Cakupan Outlet</span>
                      <p className="text-lg font-extrabold text-slate-800 mt-1">
                        {(activeCampaign.stores || []).length} Cabang
                      </p>
                      <span className="text-[11px] text-slate-500">{(activeCampaign.stores || []).join(', ')}</span>
                    </div>
                  </div>

                  <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4">
                    <h4 className="font-bold text-blue-900 mb-1 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-blue-600" />
                      Key Marketing Objectives
                    </h4>
                    <ul className="list-disc list-inside space-y-1 text-blue-800">
                      <li>Mendorong basket size konsumen keluarga dan jastiper di seluruh cabang Bandung.</li>
                      <li>Memaksimalkan engagement media sosial melalui Reels promo dan activation mingguan.</li>
                      <li>Sinkronisasi collateral toko (Tent card kasir, hanging banner, clearance wagon) sesuai jadwal.</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* TAB 2: DELIVERABLES CHECKLIST */}
              {activeModalTab === 'deliverables' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-800">Checklist Pengerjaan Campaign</h3>
                      <p className="text-slate-500">Status penyelesaian deliverables untuk {activeCampaign.title}</p>
                    </div>
                    <button
                      onClick={() => setIsAddTaskOpen(true)}
                      className="px-3 py-1.5 bg-[#F26522] hover:bg-[#D95314] text-white font-bold rounded-lg flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>+ Task Baru</span>
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {deliverables.filter(d => d.campaignId === activeCampaign.id).map((item) => {
                      const pic = teamMembers.find(m => m.id === item.picId);
                      return (
                        <div 
                          key={item.id}
                          className="p-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadgeStyle(item.status)}`}>
                                {item.status}
                              </span>
                              <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                                {item.category}
                              </span>
                            </div>
                            <h4 className="font-bold text-slate-800 text-xs sm:text-sm">{item.title}</h4>
                            <p className="text-slate-500 text-[11px]">{item.notes}</p>
                            <div className="flex items-center gap-3 text-[11px] text-slate-400">
                              <span>PIC: <strong className="text-slate-700">{pic?.name}</strong></span>
                              <span>&bull;</span>
                              <span>Deadline: <strong className="text-slate-700">{formatDateTime(item.deadline)}</strong></span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-start sm:self-center">
                            {item.draftLink && (
                              <a
                                href={item.draftLink}
                                target="_blank"
                                rel="noreferrer"
                                className="px-2.5 py-1 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md font-semibold flex items-center gap-1"
                              >
                                <span>Preview</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                            
                            <select
                              value={item.status}
                              onChange={(e) => updateDeliverableStatus(item.id, e.target.value)}
                              className="text-xs p-1.5 rounded-lg border border-slate-300 bg-white font-medium focus:ring-1 focus:ring-[#F26522]"
                            >
                              <option value="In Progress">In Progress</option>
                              <option value="Need Approval">Need Approval</option>
                              <option value="Revision">Revision</option>
                              <option value="Approved">Approved</option>
                              <option value="Published/Done">Published/Done</option>
                            </select>
                          </div>
                        </div>
                      );
                    })}

                    {deliverables.filter(d => d.campaignId === activeCampaign.id).length === 0 && (
                      <p className="text-center py-6 text-slate-400">Belum ada deliverable untuk program ini.</p>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: WEEKLY KOL MATRIX */}
              {activeModalTab === 'kol' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-800">Weekly KOL Matrix & Push</h3>
                      <p className="text-slate-500">Penjadwalan influencer mingguan untuk boost campaign</p>
                    </div>
                    <button
                      onClick={() => setIsAddingKol(!isAddingKol)}
                      className="px-3 py-1.5 bg-[#1B365D] hover:bg-[#24477A] text-white font-bold rounded-lg flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>+ Slot KOL</span>
                    </button>
                  </div>

                  {isAddingKol && (
                    <form onSubmit={handleCreateKolSlot} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                      <h4 className="font-bold text-slate-700">Tambah Slot KOL Baru:</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                        <input
                          type="text"
                          required
                          value={newKolWeek}
                          onChange={e => setNewKolWeek(e.target.value)}
                          placeholder="cth: Week 1 (1-7 Des)"
                          className="p-2 border border-slate-300 rounded-lg text-xs"
                        />
                        <input
                          type="text"
                          value={newKolName}
                          onChange={e => setNewKolName(e.target.value)}
                          placeholder="@username (kosongkan jika empty)"
                          className="p-2 border border-slate-300 rounded-lg text-xs"
                        />
                        <select
                          value={newKolStatus}
                          onChange={e => setNewKolStatus(e.target.value)}
                          className="p-2 border border-slate-300 rounded-lg text-xs"
                        >
                          <option value="Briefed">Briefed</option>
                          <option value="Draft Review">Draft Review</option>
                          <option value="Published">Published</option>
                          <option value="Slot Empty">Slot Empty</option>
                        </select>
                        <input
                          type="date"
                          value={newKolDate}
                          onChange={e => setNewKolDate(e.target.value)}
                          className="p-2 border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setIsAddingKol(false)} className="px-3 py-1 text-slate-500">Batal</button>
                        <button type="submit" className="px-3.5 py-1.5 bg-emerald-600 text-white font-bold rounded-lg">Simpan Slot</button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-3">
                    {kolSlots.filter(k => k.campaignId === activeCampaign.id).map((slot) => {
                      const isEmpty = slot.status === 'Slot Empty' || !slot.kolName;

                      return (
                        <div 
                          key={slot.id}
                          className={`p-4 rounded-xl border transition-all ${
                            isEmpty 
                              ? 'bg-rose-50/60 border-rose-300' 
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-xs text-[#1B365D] bg-[#1B365D]/10 px-2 py-0.5 rounded">
                                  {slot.week}
                                </span>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadgeStyle(slot.status)}`}>
                                  {slot.status}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-sm font-extrabold text-slate-800">
                                  {isEmpty ? '⚠️ Slot Kosong / Belum Ada KOL' : slot.kolName}
                                </span>
                                {slot.followers && slot.followers !== '-' && (
                                  <span className="text-[11px] text-slate-400">({slot.followers} followers)</span>
                                )}
                              </div>

                              <p className="text-slate-500 text-[11px]">
                                Deliverables: {slot.deliverableType || 'IG Reels & Stories'}
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              {isEmpty ? (
                                <button
                                  onClick={() => {
                                    setEditingKolSlot(slot);
                                    setKolFormName('@mommy.bandung_nov');
                                    setKolFormStatus('Briefed');
                                    setKolFormDate('2026-11-20');
                                  }}
                                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg flex items-center gap-1 shadow-xs"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  <span>Assign Influencer Sekarang</span>
                                </button>
                              ) : (
                                <button
                                  onClick={() => {
                                    setEditingKolSlot(slot);
                                    setKolFormName(slot.kolName);
                                    setKolFormStatus(slot.status);
                                    setKolFormDate(slot.publishDate || '2026-11-20');
                                  }}
                                  className="px-2.5 py-1 text-slate-600 hover:text-slate-900 border border-slate-300 rounded-lg flex items-center gap-1"
                                >
                                  <Edit3 className="w-3 h-3" />
                                  <span>Edit</span>
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Quick Edit Subform if active */}
                          {editingKolSlot?.id === slot.id && (
                            <form onSubmit={handleSaveKolSlot} className="mt-3 pt-3 border-t border-slate-200 space-y-2 bg-slate-50 p-3 rounded-lg">
                              <h5 className="font-bold text-slate-700">Update Slot KOL:</h5>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-500">Username KOL:</label>
                                  <input
                                    type="text"
                                    required
                                    value={kolFormName}
                                    onChange={(e) => setKolFormName(e.target.value)}
                                    placeholder="@handle.instagram"
                                    className="w-full p-1.5 border border-slate-300 rounded text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-500">Status KOL:</label>
                                  <select
                                    value={kolFormStatus}
                                    onChange={(e) => setKolFormStatus(e.target.value)}
                                    className="w-full p-1.5 border border-slate-300 rounded text-xs"
                                  >
                                    <option value="Briefed">Briefed</option>
                                    <option value="Draft Review">Draft Review</option>
                                    <option value="Published">Published</option>
                                    <option value="Slot Empty">Slot Empty</option>
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-500">Publish Target Date:</label>
                                  <input
                                    type="date"
                                    value={kolFormDate}
                                    onChange={(e) => setKolFormDate(e.target.value)}
                                    className="w-full p-1.5 border border-slate-300 rounded text-xs"
                                  />
                                </div>
                              </div>
                              <div className="flex justify-end gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => setEditingKolSlot(null)}
                                  className="px-2.5 py-1 text-slate-500 hover:text-slate-800"
                                >
                                  Batal
                                </button>
                                <button
                                  type="submit"
                                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded shadow-xs"
                                >
                                  Simpan Slot KOL
                                </button>
                              </div>
                            </form>
                          )}
                        </div>
                      );
                    })}

                    {kolSlots.filter(k => k.campaignId === activeCampaign.id).length === 0 && (
                      <p className="text-center py-6 text-slate-400">Belum ada slot KOL untuk program ini. Klik "+ Slot KOL" untuk menambah.</p>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: EVENT READINESS */}
              {activeModalTab === 'readiness' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-sm text-slate-800">Kesiapan Operasional Toko & Event</h3>
                    <span className="text-[11px] text-slate-400">Klik badge untuk toggle status</span>
                  </div>
                  
                  {(() => {
                    const er = activeCampaign.eventReadiness || {
                      venueConfirmed: false,
                      crewBriefed: false,
                      merchandiseReady: false,
                      posmPrinted: 0,
                      notes: ''
                    };
                    return (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => handleToggleReadinessField('venueConfirmed')}
                            className="p-3 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-between text-left transition-colors"
                          >
                            <span className="font-semibold text-slate-700">1. Konfirmasi Lokasi / Venue</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              er.venueConfirmed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}>
                              {er.venueConfirmed ? 'Confirmed' : 'Pending'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleReadinessField('crewBriefed')}
                            className="p-3 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-between text-left transition-colors"
                          >
                            <span className="font-semibold text-slate-700">2. Briefing Crew & Kasir Toko</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              er.crewBriefed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {er.crewBriefed ? 'Sudah Briefing' : 'Belum Briefing'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleReadinessField('merchandiseReady')}
                            className="p-3 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-between text-left transition-colors"
                          >
                            <span className="font-semibold text-slate-700">3. Kesiapan Hadiah & Merchandise</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              er.merchandiseReady ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {er.merchandiseReady ? 'Ready di Store' : 'Menunggu Pengiriman'}
                            </span>
                          </button>

                          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                            <span className="font-semibold text-slate-700">4. Cetak & Pasang POSM / Collateral</span>
                            <span className="font-extrabold text-[#F26522]">
                              {er.posmPrinted || 0}% Siap
                            </span>
                          </div>
                        </div>

                        {/* POSM Progress Slider */}
                        <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-slate-700">Progress Cetak POSM Toko (geser untuk update):</span>
                            <span className="font-extrabold text-slate-800">{er.posmPrinted || 0}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            step="5"
                            value={er.posmPrinted || 0}
                            onChange={(e) => handlePosmChange(e.target.value)}
                            className="w-full accent-[#F26522] cursor-pointer"
                          />
                        </div>

                        {/* Notes */}
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Catatan Operasional:</span>
                          <p className="text-slate-700 leading-relaxed">
                            {er.notes || 'Belum ada catatan operasional.'}
                          </p>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={() => handleDeleteCampaign(activeCampaign)}
                className="px-3 py-2 text-rose-600 hover:bg-rose-50 font-bold rounded-lg text-xs flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Campaign</span>
              </button>

              <button
                onClick={() => setSelectedCampaignId(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg text-xs"
              >
                Tutup Brief
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Task Modal */}
      <AddTaskModal
        isOpen={isAddTaskOpen}
        onClose={() => setIsAddTaskOpen(false)}
        defaultCampaignId={selectedCampaignId || campaigns[0]?.id}
      />

      {/* Add / Edit Campaign Modal */}
      <CampaignFormModal
        isOpen={isCampaignFormOpen}
        onClose={() => {
          setIsCampaignFormOpen(false);
          setEditingCampaign(null);
        }}
        editCampaign={editingCampaign}
      />

    </div>
  );
};
