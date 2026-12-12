import React, { useState } from 'react';
import { 
  X, 
  Database, 
  Cloud, 
  Check, 
  Copy, 
  ExternalLink, 
  AlertCircle, 
  RefreshCw, 
  Trash2,
  UploadCloud,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { 
  supabaseUrl, 
  supabaseAnonKey, 
  supabaseConfigSource,
  isSupabaseConfigured, 
  saveSupabaseConfig, 
  clearSupabaseConfig 
} from '../lib/supabaseClient';
import { useApp } from '../context/AppContext';

const MIGRATION_SQL_SNIPPET = `-- Jalankan di Supabase SQL Editor untuk menambah tabel users & social_posts
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role_label TEXT NOT NULL,
  role TEXT NOT NULL,
  avatar TEXT,
  email TEXT,
  phone TEXT,
  is_super_admin BOOLEAN DEFAULT FALSE,
  allowed_tabs JSONB DEFAULT '["command-center","campaigns-hub","social-media","daily-checkins"]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS social_posts (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL DEFAULT 'general',
  title TEXT NOT NULL,
  platform TEXT NOT NULL DEFAULT 'Instagram',
  format TEXT NOT NULL DEFAULT 'IG Reels',
  pillar TEXT DEFAULT 'Promo & Deals',
  scheduled_date TEXT NOT NULL,
  scheduled_time TEXT DEFAULT '12:00',
  pic_id TEXT NOT NULL DEFAULT 'alvi',
  status TEXT NOT NULL DEFAULT 'Idea',
  hook TEXT DEFAULT '',
  caption TEXT DEFAULT '',
  hashtags TEXT DEFAULT '',
  draft_link TEXT DEFAULT '',
  published_url TEXT DEFAULT '',
  revision_notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public full access to users" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access to social_posts" ON social_posts FOR ALL USING (true) WITH CHECK (true);
ALTER PUBLICATION supabase_realtime ADD TABLE users;
ALTER PUBLICATION supabase_realtime ADD TABLE social_posts;`;

export const CloudConfigModal = ({ isOpen, onClose }) => {
  const { cloudHealth, fetchCloudData, pushLocalDataToCloud, isSyncing } = useApp();
  const [urlInput, setUrlInput] = useState(supabaseUrl || '');
  const [keyInput, setKeyInput] = useState(supabaseAnonKey || '');
  const [copiedSql, setCopiedSql] = useState(false);
  const [pushResult, setPushResult] = useState(null);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    if (!urlInput.trim() || !keyInput.trim()) {
      alert("Harap masukkan Supabase Project URL dan Anon Key.");
      return;
    }
    saveSupabaseConfig(urlInput.trim(), keyInput.trim());
  };

  const handleClear = () => {
    if (window.confirm("Hapus konfigurasi manual dari browser ini?")) {
      clearSupabaseConfig();
    }
  };

  const handlePushLocal = async () => {
    setPushResult(null);
    const res = await pushLocalDataToCloud();
    setPushResult(res);
  };

  const copySqlToClipboard = () => {
    navigator.clipboard.writeText(MIGRATION_SQL_SNIPPET);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const statusConfig = {
    connected: {
      box: 'bg-emerald-50 border-emerald-200 text-emerald-900',
      dot: 'bg-emerald-500 animate-pulse',
      title: '🟢 Cloud Realtime Terhubung Penuh (7/7 Tabel Siap)',
      desc: 'Seluruh perubahan campaign, task, check-in, user, dan content calendar sinkron otomatis antar tim.'
    },
    partial: {
      box: 'bg-amber-50 border-amber-300 text-amber-950',
      dot: 'bg-amber-500',
      title: '🟡 Terhubung Sebagian — Ada Tabel Belum Dibuat di Supabase',
      desc: 'Project Supabase terhubung, tapi beberapa tabel baru (misal users / social_posts) belum dibuat di SQL Editor.'
    },
    error: {
      box: 'bg-rose-50 border-rose-200 text-rose-900',
      dot: 'bg-rose-500',
      title: '🔴 Gagal Terhubung ke Server Supabase',
      desc: cloudHealth.errorMsg || 'Periksa kembali Project URL, Anon Key, atau pastikan project Supabase tidak dalam status Paused.'
    },
    checking: {
      box: 'bg-blue-50 border-blue-200 text-blue-900',
      dot: 'bg-blue-500 animate-ping',
      title: '🔵 Sedang Memeriksa Koneksi Supabase...',
      desc: 'Menguji akses baca ke seluruh tabel database cloud.'
    },
    offline: {
      box: 'bg-amber-50 border-amber-200 text-amber-900',
      dot: 'bg-amber-500',
      title: '🟠 Mode Offline (LocalStorage Browser)',
      desc: 'Credentials Supabase belum aktif di build ini. Data hanya tersimpan di browser perangkat Anda saat ini.'
    }
  };

  const currentBanner = statusConfig[cloudHealth?.status || (isSupabaseConfigured ? 'checking' : 'offline')];
  const tableEntries = Object.entries(cloudHealth?.tableStatus || {});

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 bg-[#1B365D] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#F26522] flex items-center justify-center text-white">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base">Koneksi &amp; Diagnosa Database Cloud (Supabase)</h3>
              <p className="text-[11px] text-slate-300">
                Sumber konfigurasi saat ini:{' '}
                <strong className="text-white">
                  {supabaseConfigSource === 'env'
                    ? 'Environment Variable (Vercel / .env)'
                    : supabaseConfigSource === 'browser'
                      ? 'Input Manual Browser (LocalStorage)'
                      : 'Belum Dikonfigurasi'}
                </strong>
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          
          {/* Live Health Banner */}
          <div className={`p-4 rounded-xl border space-y-3 ${currentBanner.box}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className={`w-3 h-3 rounded-full mt-1 shrink-0 ${currentBanner.dot}`} />
                <div>
                  <p className="font-extrabold text-xs">{currentBanner.title}</p>
                  <p className="text-[11px] opacity-85 mt-0.5">{currentBanner.desc}</p>
                  {cloudHealth?.errorMsg && cloudHealth.status !== 'error' && (
                    <p className="text-[11px] font-mono bg-white/60 px-2 py-1 rounded mt-1.5 text-rose-800">
                      Detail: {cloudHealth.errorMsg}
                    </p>
                  )}
                </div>
              </div>

              {supabaseConfigSource === 'browser' && (
                <button
                  onClick={handleClear}
                  className="px-2.5 py-1 text-[11px] font-bold text-rose-700 bg-rose-100 hover:bg-rose-200 rounded-lg flex items-center gap-1 shrink-0"
                  title="Hapus config dari browser ini"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Action buttons when configured */}
            {isSupabaseConfigured && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={fetchCloudData}
                  disabled={isSyncing}
                  className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold rounded-lg flex items-center gap-1.5 shadow-xs disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>Test Koneksi &amp; Tarik Data Cloud</span>
                </button>

                <button
                  type="button"
                  onClick={handlePushLocal}
                  disabled={isSyncing}
                  className="px-3 py-1.5 bg-[#1B365D] hover:bg-[#24477A] text-white font-bold rounded-lg flex items-center gap-1.5 shadow-xs disabled:opacity-60"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>Upload Data Lokal ke Cloud</span>
                </button>
              </div>
            )}

            {pushResult && (
              <div className={`p-2 rounded-lg text-[11px] font-bold ${
                pushResult.ok ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
              }`}>
                {pushResult.ok
                  ? '✅ Data lokal berhasil disinkronkan ke seluruh tabel Supabase!'
                  : `❌ Gagal upload: ${pushResult.error}`}
              </div>
            )}
          </div>

          {/* 7-Table Health Grid */}
          {tableEntries.length > 0 && (
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700 uppercase text-[10px] tracking-wider">
                  Status Tabel Supabase:
                </span>
                {(cloudHealth.status === 'partial' || cloudHealth.status === 'error') && (
                  <button
                    type="button"
                    onClick={copySqlToClipboard}
                    className="px-2.5 py-1 bg-[#F26522] hover:bg-[#D95314] text-white font-bold rounded-lg text-[10px] flex items-center gap-1"
                  >
                    {copiedSql ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedSql ? 'SQL Disalin!' : 'Copy SQL Tabel Baru (users & social_posts)'}</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {tableEntries.map(([tbl, info]) => (
                  <div
                    key={tbl}
                    className={`p-2 rounded-lg border text-[11px] flex items-center justify-between ${
                      info.ok ? 'bg-white border-emerald-200' : 'bg-rose-50 border-rose-200'
                    }`}
                    title={info.error || 'Tabel siap'}
                  >
                    <span className="font-mono font-bold text-slate-700 truncate">{tbl}</span>
                    {info.ok ? (
                      <span className="text-emerald-600 font-bold flex items-center gap-0.5 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {info.count}
                      </span>
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Important Multi-Device Note */}
          <div className="bg-blue-50/70 p-4 rounded-xl border border-blue-200 space-y-1.5 text-blue-950">
            <span className="font-extrabold text-xs flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-blue-600 shrink-0" />
              Penting untuk Rilis ke Tim (Multi-Device / Vercel):
            </span>
            <p className="text-[11px] leading-relaxed">
              Mengisi form di bawah ini hanya menyimpan koneksi di <strong>browser perangkat ini saja</strong>. Agar seluruh tim (Alvi, Syntia, Joe, Fanny) otomatis terhubung saat membuka link Vercel tanpa setting ulang:
            </p>
            <ol className="list-decimal list-inside space-y-1 text-[11px] leading-relaxed">
              <li>Buka <strong>Vercel Dashboard → Project → Settings → Environment Variables</strong>.</li>
              <li>Tambahkan <code className="bg-white px-1.5 py-0.5 rounded font-mono font-bold">VITE_SUPABASE_URL</code> dan <code className="bg-white px-1.5 py-0.5 rounded font-mono font-bold">VITE_SUPABASE_ANON_KEY</code>.</li>
              <li>Klik menu <strong>Deployments → Redeploy</strong> agar variabel terbaca oleh build Vite.</li>
            </ol>
          </div>

          {/* Form */}
          <form onSubmit={handleSave} className="space-y-3 pt-1">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Supabase Project URL:
              </label>
              <input
                type="url"
                required
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://xyzcompany.supabase.co"
                className="w-full p-2.5 rounded-lg border border-slate-300 font-mono text-slate-800 focus:ring-2 focus:ring-[#F26522] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Supabase Anon / Public Key:
              </label>
              <textarea
                rows={2}
                required
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full p-2.5 rounded-lg border border-slate-300 font-mono text-slate-800 focus:ring-2 focus:ring-[#F26522] focus:outline-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-300 text-slate-700 font-bold rounded-lg hover:bg-slate-50"
              >
                Tutup
              </button>

              <button
                type="submit"
                className="px-5 py-2 bg-[#1B365D] hover:bg-[#24477A] text-white font-bold rounded-lg shadow-sm flex items-center gap-1.5"
              >
                <Cloud className="w-4 h-4" />
                <span>Simpan di Browser Ini</span>
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
};
