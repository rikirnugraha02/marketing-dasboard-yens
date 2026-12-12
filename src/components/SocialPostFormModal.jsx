import React, { useState, useEffect } from 'react';
import {
  X, Save, Calendar, Clock, Link2, Sparkles, User, Tag,
  Layers, Check, RotateCw, Trash2, Hash, FileText
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SOCIAL_PLATFORMS = ['Instagram', 'TikTok', 'WhatsApp', 'YouTube', 'Facebook'];
export const SOCIAL_FORMATS = ['IG Reels', 'Carousel', 'Single Post', 'IG Story', 'TikTok Video', 'WA Blast', 'Live Session'];
export const CONTENT_PILLARS = ['Promo & Deals', 'Edukasi Parenting', 'Product Showcase', 'Event & Aktivasi', 'UGC / Testimoni', 'Behind The Scene'];
export const SOCIAL_STATUSES = ['Idea', 'Briefing', 'In Production', 'Need Approval', 'Revision', 'Scheduled', 'Published'];

export const SocialPostFormModal = ({ isOpen, onClose, editPost = null, defaultDate = '', defaultCampaignId = 'all' }) => {
  const {
    campaigns,
    teamMembers,
    currentUser,
    addSocialPost,
    updateSocialPost,
    approveSocialPost,
    requestSocialPostRevision,
    deleteSocialPost
  } = useApp();

  const isEdit = Boolean(editPost);
  const isRiki = Boolean(currentUser?.isSuperAdmin || currentUser?.role === 'head_of_marketing');

  const [form, setForm] = useState({
    title: '',
    campaignId: 'general',
    platform: 'Instagram',
    format: 'IG Reels',
    pillar: 'Promo & Deals',
    scheduledDate: '2026-11-20',
    scheduledTime: '12:00',
    picId: 'alvi',
    status: 'Idea',
    hook: '',
    caption: '',
    hashtags: '',
    draftLink: '',
    publishedUrl: '',
  });
  const [revisionNote, setRevisionNote] = useState('');
  const [showRevisionInput, setShowRevisionInput] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setShowRevisionInput(false);
    setRevisionNote('');
    if (isEdit && editPost) {
      setForm({
        title: editPost.title || '',
        campaignId: editPost.campaignId || 'general',
        platform: editPost.platform || 'Instagram',
        format: editPost.format || 'IG Reels',
        pillar: editPost.pillar || 'Promo & Deals',
        scheduledDate: editPost.scheduledDate || '2026-11-20',
        scheduledTime: editPost.scheduledTime || '12:00',
        picId: editPost.picId || 'alvi',
        status: editPost.status || 'Idea',
        hook: editPost.hook || '',
        caption: editPost.caption || '',
        hashtags: editPost.hashtags || '',
        draftLink: editPost.draftLink || '',
        publishedUrl: editPost.publishedUrl || '',
      });
    } else {
      const initialCamp = defaultCampaignId && defaultCampaignId !== 'all'
        ? defaultCampaignId
        : (campaigns[0]?.id || 'general');
      setForm({
        title: '',
        campaignId: initialCamp,
        platform: 'Instagram',
        format: 'IG Reels',
        pillar: 'Promo & Deals',
        scheduledDate: defaultDate || new Date().toISOString().split('T')[0],
        scheduledTime: '12:00',
        picId: currentUser?.id || 'alvi',
        status: 'Idea',
        hook: '',
        caption: '',
        hashtags: '#YensBabyShop #Bandung',
        draftLink: '',
        publishedUrl: '',
      });
    }
  }, [isOpen, editPost, isEdit, defaultDate, defaultCampaignId, campaigns, currentUser]);

  if (!isOpen) return null;

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.scheduledDate) return;

    if (isEdit) {
      await updateSocialPost({ ...editPost, ...form });
    } else {
      await addSocialPost({ ...form, revisionNotes: '' });
    }
    onClose();
  };

  const handleApprove = async () => {
    if (!editPost) return;
    await approveSocialPost(editPost.id);
    onClose();
  };

  const handleRequestRevision = async () => {
    if (!editPost || !revisionNote.trim()) return;
    await requestSocialPostRevision(editPost.id, revisionNote.trim());
    onClose();
  };

  const handleDelete = async () => {
    if (!editPost) return;
    if (window.confirm(`Hapus jadwal konten "${editPost.title}"?`)) {
      await deleteSocialPost(editPost.id);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 flex flex-col max-h-[94vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 bg-[#1B365D] text-white rounded-t-2xl flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[#F26522] rounded-lg flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold">
                {isEdit ? 'Detail & Edit Jadwal Konten' : 'Jadwalkan Konten Sosial Media'}
              </h2>
              <p className="text-xs text-slate-300">
                Sinkronkan konten IG, TikTok, dan WhatsApp dengan Campaign aktif
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Revision alert if any */}
        {isEdit && editPost?.revisionNotes && (
          <div className="mx-5 mt-4 p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900">
            <strong className="block mb-0.5">Catatan Revisi dari Riki:</strong>
            <span>{editPost.revisionNotes}</span>
          </div>
        )}

        {/* Body Form */}
        <form id="social-post-form" onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-5 space-y-4 text-xs">
          {/* Judul */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Judul / Topik Konten <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="cth: Reels POV Belanja Botol Pigeon Buy 1 Get 1 di Setiabudi"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F26522]"
            />
          </div>

          {/* Linked Campaign */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              <Layers className="w-3.5 h-3.5 inline mr-1 text-[#F26522]" />
              Terhubung ke Campaign / Project
            </label>
            <select
              value={form.campaignId}
              onChange={(e) => set('campaignId', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#F26522]"
            >
              <option value="general">🌟 General / Konten Reguler Yen's (Non-Campaign)</option>
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  [{c.brandPartner}] {c.title} ({c.status})
                </option>
              ))}
            </select>
          </div>

          {/* Platform, Format, Pillar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Platform</label>
              <select
                value={form.platform}
                onChange={(e) => set('platform', e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold border border-slate-300 rounded-xl bg-white"
              >
                {SOCIAL_PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Format Konten</label>
              <select
                value={form.format}
                onChange={(e) => set('format', e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold border border-slate-300 rounded-xl bg-white"
              >
                {SOCIAL_FORMATS.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Content Pillar</label>
              <select
                value={form.pillar}
                onChange={(e) => set('pillar', e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold border border-slate-300 rounded-xl bg-white"
              >
                {CONTENT_PILLARS.map(pl => <option key={pl} value={pl}>{pl}</option>)}
              </select>
            </div>
          </div>

          {/* Date, Time, PIC, Status */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                <Calendar className="w-3 h-3 inline mr-1 text-[#F26522]" /> Tanggal Tayang
              </label>
              <input
                type="date"
                required
                value={form.scheduledDate}
                onChange={(e) => set('scheduledDate', e.target.value)}
                className="w-full px-2.5 py-2 border border-slate-300 rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                <Clock className="w-3 h-3 inline mr-1 text-[#F26522]" /> Jam Posting
              </label>
              <input
                type="time"
                value={form.scheduledTime}
                onChange={(e) => set('scheduledTime', e.target.value)}
                className="w-full px-2.5 py-2 border border-slate-300 rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                <User className="w-3 h-3 inline mr-1 text-[#F26522]" /> PIC
              </label>
              <select
                value={form.picId}
                onChange={(e) => set('picId', e.target.value)}
                className="w-full px-2.5 py-2 border border-slate-300 rounded-xl text-xs bg-white"
              >
                {teamMembers.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                <Tag className="w-3 h-3 inline mr-1 text-[#F26522]" /> Status
              </label>
              <select
                value={form.status}
                onChange={(e) => set('status', e.target.value)}
                className="w-full px-2.5 py-2 border border-slate-300 rounded-xl text-xs font-bold bg-white"
              >
                {SOCIAL_STATUSES.map(st => <option key={st} value={st}>{st}</option>)}
              </select>
            </div>
          </div>

          {/* Hook */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              <Sparkles className="w-3.5 h-3.5 inline mr-1 text-[#F26522]" />
              Hook / Konsep Visual 3 Detik Pertama
            </label>
            <input
              type="text"
              value={form.hook}
              onChange={(e) => set('hook', e.target.value)}
              placeholder="cth: Bunda wajib tau promo botol susu B1G1 minggu ini!"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#F26522]"
            />
          </div>

          {/* Caption */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              <FileText className="w-3.5 h-3.5 inline mr-1 text-[#F26522]" />
              Draft Caption / Copywriting
            </label>
            <textarea
              rows={3}
              value={form.caption}
              onChange={(e) => set('caption', e.target.value)}
              placeholder="Tulis draft caption lengkap dengan CTA..."
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#F26522]"
            />
          </div>

          {/* Hashtags & Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                <Hash className="w-3.5 h-3.5 inline mr-1 text-[#F26522]" /> Hashtags
              </label>
              <input
                type="text"
                value={form.hashtags}
                onChange={(e) => set('hashtags', e.target.value)}
                placeholder="#YensBabyShop #PromoBayiBandung"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                <Link2 className="w-3.5 h-3.5 inline mr-1 text-[#F26522]" /> Link Draft (Canva / Google Drive)
              </label>
              <input
                type="url"
                value={form.draftLink}
                onChange={(e) => set('draftLink', e.target.value)}
                placeholder="https://canva.com/..."
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
              />
            </div>
          </div>

          {/* Published URL if Published */}
          {(form.status === 'Published' || form.publishedUrl) && (
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Link Postingan Tayang (Published URL)
              </label>
              <input
                type="url"
                value={form.publishedUrl}
                onChange={(e) => set('publishedUrl', e.target.value)}
                placeholder="https://instagram.com/p/..."
                className="w-full px-3 py-2 border border-emerald-300 bg-emerald-50/40 rounded-xl text-xs"
              />
            </div>
          )}

          {/* Quick Riki Approval Bar inside edit modal */}
          {isEdit && isRiki && editPost?.status === 'Need Approval' && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2.5">
              <p className="font-bold text-amber-900">Review Head of Marketing:</p>
              {showRevisionInput ? (
                <div className="space-y-2">
                  <textarea
                    rows={2}
                    value={revisionNote}
                    onChange={(e) => setRevisionNote(e.target.value)}
                    placeholder="Tulis catatan revisi untuk tim..."
                    className="w-full p-2 border border-amber-300 rounded-lg bg-white text-xs"
                  />
                  <div className="flex gap-2 justify-end">
                    <button type="button" onClick={() => setShowRevisionInput(false)} className="px-2.5 py-1 text-slate-600">Batal</button>
                    <button type="button" onClick={handleRequestRevision} className="px-3 py-1 bg-amber-600 text-white font-bold rounded-lg">Kirim Revisi</button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleApprove}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve & Jadwalkan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRevisionInput(true)}
                    className="px-3.5 py-1.5 bg-white hover:bg-amber-100 text-amber-800 border border-amber-300 font-bold rounded-lg flex items-center gap-1"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Minta Revisi</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 rounded-b-2xl flex items-center justify-between shrink-0">
          <div>
            {isEdit && (
              <button
                type="button"
                onClick={handleDelete}
                className="px-3 py-2 text-rose-600 hover:bg-rose-50 font-bold rounded-xl text-xs flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 border border-slate-300 rounded-xl"
            >
              Batal
            </button>
            <button
              type="submit"
              form="social-post-form"
              className="px-5 py-2 bg-[#F26522] hover:bg-[#D95314] text-white text-xs font-extrabold rounded-xl shadow flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isEdit ? 'Simpan Perubahan' : 'Jadwalkan Konten'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
