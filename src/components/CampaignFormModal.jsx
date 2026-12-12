import React, { useState, useEffect } from 'react';
import {
  X, Save, Plus, Trash2, Building2, Calendar, Target,
  FileText, Store, Tag, TrendingUp, AlertCircle
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const CAMPAIGN_STATUSES = ['Active', 'Planning', 'Completed', 'Paused', 'Cancelled'];
const STORE_OPTIONS = ['Setiabudi', 'Dakota', 'TKI', 'Lembang', 'Tokem', 'Online', 'Semua Cabang'];
const KPI_TEMPLATES = [
  'Target Net Sales',
  'Target Net Sales (30 Hari)',
  'Target Net Sales (49 Hari)',
  'Target Ecosystem Points / Sales',
  'Target Participants (Ages 3-6)',
  'Target Transaksi',
  'Target Member Registrasi',
];

const EMPTY_FORM = {
  title: '',
  brandPartner: '',
  periodStart: '',
  periodEnd: '',
  kpiLabel: 'Target Net Sales',
  targetValue: '',
  actualValue: '0',
  stores: [],
  status: 'Planning',
  brief: '',
};

export const CampaignFormModal = ({ isOpen, onClose, editCampaign = null }) => {
  const { addCampaign, updateCampaign } = useApp();
  const isEdit = Boolean(editCampaign);

  const [form, setForm] = useState(EMPTY_FORM);
  const [customKpi, setCustomKpi] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Populate form when editing
  useEffect(() => {
    if (isEdit && editCampaign) {
      setForm({
        title: editCampaign.title || '',
        brandPartner: editCampaign.brandPartner || '',
        periodStart: editCampaign.periodStart || '',
        periodEnd: editCampaign.periodEnd || '',
        kpiLabel: editCampaign.kpiLabel || 'Target Net Sales',
        targetValue: String(editCampaign.targetValue || ''),
        actualValue: String(editCampaign.actualValue || '0'),
        stores: editCampaign.stores || [],
        status: editCampaign.status || 'Active',
        brief: editCampaign.brief || '',
      });
      // If kpiLabel is not in templates, it's custom
      if (!KPI_TEMPLATES.includes(editCampaign.kpiLabel)) {
        setCustomKpi(editCampaign.kpiLabel || '');
      }
    } else {
      setForm(EMPTY_FORM);
      setCustomKpi('');
    }
    setErrors({});
  }, [isOpen, editCampaign, isEdit]);

  if (!isOpen) return null;

  const set = (field, val) => {
    setForm(prev => ({ ...prev, [field]: val }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const toggleStore = (store) => {
    set('stores', form.stores.includes(store)
      ? form.stores.filter(s => s !== store)
      : [...form.stores, store]
    );
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Nama campaign wajib diisi';
    if (!form.brandPartner.trim()) e.brandPartner = 'Nama brand partner wajib diisi';
    if (!form.periodStart) e.periodStart = 'Tanggal mulai wajib diisi';
    if (!form.periodEnd) e.periodEnd = 'Tanggal selesai wajib diisi';
    if (form.periodStart && form.periodEnd && form.periodEnd < form.periodStart) {
      e.periodEnd = 'Tanggal selesai harus setelah tanggal mulai';
    }
    const effectiveKpi = form.kpiLabel === '__custom__' ? customKpi.trim() : form.kpiLabel;
    if (!effectiveKpi) e.kpiLabel = 'Label KPI wajib diisi';
    if (!form.targetValue || isNaN(Number(form.targetValue)) || Number(form.targetValue) <= 0) {
      e.targetValue = 'Target value harus berupa angka positif';
    }
    if (form.stores.length === 0) e.stores = 'Pilih minimal 1 toko/outlet';
    if (!form.brief.trim()) e.brief = 'Brief/mekanisme program wajib diisi';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSaving(true);
    try {
      const effectiveKpi = form.kpiLabel === '__custom__' ? customKpi.trim() : form.kpiLabel;
      const payload = {
        ...form,
        kpiLabel: effectiveKpi,
        targetValue: Number(form.targetValue),
        actualValue: Number(form.actualValue) || 0,
      };

      if (isEdit) {
        await updateCampaign({ ...editCampaign, ...payload });
      } else {
        await addCampaign(payload);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 flex flex-col max-h-[94vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 bg-[#1B365D] text-white rounded-t-2xl flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[#F26522] rounded-lg flex items-center justify-center">
              {isEdit ? <FileText className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </div>
            <div>
              <h2 className="text-base font-extrabold">
                {isEdit ? 'Edit Campaign' : 'Tambah Campaign Baru'}
              </h2>
              <p className="text-xs text-slate-300">
                {isEdit ? `Mengedit: ${editCampaign?.title}` : 'Buat program aktivasi brand partner baru'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-5 space-y-5">

          {/* Campaign Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              <Tag className="w-3.5 h-3.5 inline mr-1 text-[#F26522]" />
              Nama Campaign <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder="cth: Yen's x Pigeon: November Fun Fair"
              className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F26522] ${errors.title ? 'border-rose-400 bg-rose-50' : 'border-slate-300'}`}
            />
            {errors.title && <p className="text-rose-500 text-xs mt-1">{errors.title}</p>}
          </div>

          {/* Brand Partner + Status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                <Building2 className="w-3.5 h-3.5 inline mr-1 text-[#F26522]" />
                Brand Partner <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.brandPartner}
                onChange={e => set('brandPartner', e.target.value)}
                placeholder="cth: Pigeon, Libby, Molagi"
                className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F26522] ${errors.brandPartner ? 'border-rose-400 bg-rose-50' : 'border-slate-300'}`}
              />
              {errors.brandPartner && <p className="text-rose-500 text-xs mt-1">{errors.brandPartner}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Status Campaign
              </label>
              <select
                value={form.status}
                onChange={e => set('status', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F26522]"
              >
                {CAMPAIGN_STATUSES.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Period */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                <Calendar className="w-3.5 h-3.5 inline mr-1 text-[#F26522]" />
                Periode Mulai <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={form.periodStart}
                onChange={e => set('periodStart', e.target.value)}
                className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F26522] ${errors.periodStart ? 'border-rose-400 bg-rose-50' : 'border-slate-300'}`}
              />
              {errors.periodStart && <p className="text-rose-500 text-xs mt-1">{errors.periodStart}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                <Calendar className="w-3.5 h-3.5 inline mr-1 text-[#F26522]" />
                Periode Selesai <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={form.periodEnd}
                onChange={e => set('periodEnd', e.target.value)}
                className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F26522] ${errors.periodEnd ? 'border-rose-400 bg-rose-50' : 'border-slate-300'}`}
              />
              {errors.periodEnd && <p className="text-rose-500 text-xs mt-1">{errors.periodEnd}</p>}
            </div>
          </div>

          {/* KPI */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              <Target className="w-3.5 h-3.5 inline mr-1 text-[#F26522]" />
              Label KPI <span className="text-rose-500">*</span>
            </label>
            <select
              value={KPI_TEMPLATES.includes(form.kpiLabel) ? form.kpiLabel : '__custom__'}
              onChange={e => {
                if (e.target.value === '__custom__') {
                  set('kpiLabel', '__custom__');
                } else {
                  set('kpiLabel', e.target.value);
                  setCustomKpi('');
                }
              }}
              className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F26522] ${errors.kpiLabel ? 'border-rose-400 bg-rose-50' : 'border-slate-300'}`}
            >
              {KPI_TEMPLATES.map(k => <option key={k} value={k}>{k}</option>)}
              <option value="__custom__">✏️ Ketik Sendiri (Custom)...</option>
            </select>
            {(form.kpiLabel === '__custom__' || (!KPI_TEMPLATES.includes(form.kpiLabel) && form.kpiLabel)) && (
              <input
                type="text"
                value={customKpi}
                onChange={e => setCustomKpi(e.target.value)}
                placeholder="Tulis label KPI sendiri..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F26522]"
              />
            )}
            {errors.kpiLabel && <p className="text-rose-500 text-xs mt-1">{errors.kpiLabel}</p>}
          </div>

          {/* Target & Actual */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                <TrendingUp className="w-3.5 h-3.5 inline mr-1 text-[#F26522]" />
                Target Value <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={form.targetValue}
                onChange={e => set('targetValue', e.target.value)}
                placeholder="cth: 200000000"
                className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F26522] ${errors.targetValue ? 'border-rose-400 bg-rose-50' : 'border-slate-300'}`}
              />
              <p className="text-[10px] text-slate-400 mt-1">Angka saja tanpa titik/koma (Rp atau peserta)</p>
              {errors.targetValue && <p className="text-rose-500 text-xs mt-1">{errors.targetValue}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Realisasi s/d Hari Ini
              </label>
              <input
                type="number"
                min="0"
                value={form.actualValue}
                onChange={e => set('actualValue', e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F26522]"
              />
              <p className="text-[10px] text-slate-400 mt-1">Bisa diupdate kapanpun</p>
            </div>
          </div>

          {/* Stores */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              <Store className="w-3.5 h-3.5 inline mr-1 text-[#F26522]" />
              Outlet / Toko yang Terlibat <span className="text-rose-500">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {STORE_OPTIONS.map(store => (
                <button
                  key={store}
                  type="button"
                  onClick={() => toggleStore(store)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all ${
                    form.stores.includes(store)
                      ? 'bg-[#1B365D] text-white border-[#1B365D]'
                      : 'bg-white text-slate-600 border-slate-300 hover:border-[#1B365D] hover:text-[#1B365D]'
                  }`}
                >
                  {store}
                </button>
              ))}
            </div>
            {errors.stores && (
              <p className="text-rose-500 text-xs mt-1.5 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.stores}
              </p>
            )}
          </div>

          {/* Brief */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              <FileText className="w-3.5 h-3.5 inline mr-1 text-[#F26522]" />
              Program Brief / Mekanisme SKP <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={5}
              value={form.brief}
              onChange={e => set('brief', e.target.value)}
              placeholder="Jelaskan mekanisme promo, syarat & ketentuan, dan detail program aktivasi..."
              className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F26522] resize-none ${errors.brief ? 'border-rose-400 bg-rose-50' : 'border-slate-300'}`}
            />
            {errors.brief && <p className="text-rose-500 text-xs mt-1">{errors.brief}</p>}
          </div>

        </form>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 rounded-b-2xl flex items-center justify-between flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 border border-slate-300 rounded-xl"
          >
            Batal
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="px-5 py-2 bg-[#F26522] hover:bg-[#D95314] disabled:opacity-60 text-white text-xs font-extrabold rounded-xl shadow flex items-center gap-2 transition-all"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Buat Campaign'}
          </button>
        </div>
      </div>
    </div>
  );
};
