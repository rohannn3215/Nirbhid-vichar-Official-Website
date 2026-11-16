import { useEffect, useState, useRef, useMemo } from 'react';
import { Plus, Trash2, Zap, Eye, X, Upload, LayoutDashboard } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { navigate } from '../../lib/router';
import { UnsavedChangesModal } from '../../components/UnsavedChangesModal';
import { processAndCompressImage } from '../../lib/imageOptimization';

interface ShortNewsItem {
  id: string;
  headline: string;
  summary: string;
  image_url: string | null;
  source: string | null;
  is_active: boolean;
  display_order: number;
  views: number;
  created_at: string;
}

const cardClass = "rounded-2xl p-5 bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10";
const inputClass = "w-full px-3 py-2.5 rounded-xl bg-white/60 dark:bg-white/5 backdrop-blur-md border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red text-sm transition-all";
const labelClass = "block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2";

export function ShortNewsManager() {
  const [items, setItems] = useState<ShortNewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showExitModal, setShowExitModal] = useState(false);
  const imgInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    headline: '', summary: '', image_url: '', source: '',
  });

  const isDirty = useMemo(() => {
    return showForm && (form.headline.trim() !== '' || form.summary.trim() !== '' || form.image_url !== '');
  }, [showForm, form]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const toggleForm = () => {
    if (showForm && isDirty) {
      setShowExitModal(true);
    } else {
      setShowForm(!showForm);
    }
  };

  const load = async () => {
    const { data } = await supabase.from('short_news').select('*').order('display_order');
    if (data) setItems(data as ShortNewsItem[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleImageUpload = async (file: File) => {
    if (!file) return;
    setUploading(true);
    setError('');
    setUploadStatus('Optimizing image...');
    try {
      const processed = await processAndCompressImage(file, 1920, 0.85);
      setUploadStatus('Uploading...');
      const { error: uploadErr } = await supabase.storage
        .from('news-images')
        .upload(processed.filename, processed.blob, {
          contentType: processed.contentType,
          upsert: true,
        });
      if (uploadErr) throw uploadErr;
      const url = supabase.storage.from('news-images').getPublicUrl(processed.filename).data.publicUrl;
      setForm(prev => ({ ...prev, image_url: url }));
      setMessage('Image uploaded successfully');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setError('Image upload failed: ' + (err?.message || err));
    } finally {
      setUploading(false);
      setUploadStatus('');
    }
  };

  const handleSubmit = async () => {
    if (!form.headline.trim() || !form.summary.trim()) { setError('Headline and summary are required'); return; }
    setError('');
    const { data, error: err } = await supabase.from('short_news').insert({
      headline: form.headline.trim(), summary: form.summary.trim(),
      image_url: form.image_url || null, source: form.source.trim() || null,
      is_active: true, display_order: items.length,
    }).select().maybeSingle();
    if (err) { setError('Error while saving'); return; }
    if (data) setItems(prev => [data as ShortNewsItem, ...prev]);
    setForm({ headline: '', summary: '', image_url: '', source: '' });
    setShowForm(false);
    setMessage('Short news added successfully!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this Short news item?')) return;
    await supabase.from('short_news').delete().eq('id', id);
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const toggleActive = async (id: string, current: boolean) => {
    await supabase.from('short_news').update({ is_active: !current }).eq('id', id);
    setItems(prev => prev.map(i => i.id === id ? { ...i, is_active: !current } : i));
  };

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white">Short News</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Manage Short News articles</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('#/admin')}
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 dark:bg-white/10 hover:bg-brand-red hover:text-white dark:hover:bg-brand-red dark:hover:text-white text-gray-800 dark:text-gray-200 rounded-xl font-bold text-sm transition-colors shadow-sm cursor-pointer"
            title="Go to Dashboard"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </button>
          <button onClick={toggleForm}
            className="flex items-center gap-2 px-4 py-2.5 bg-brand-red text-white rounded-xl text-sm font-semibold hover:bg-brand-red-dark transition-colors shadow-lg shadow-brand-red/20 cursor-pointer">
            {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showForm ? 'Cancel' : 'Add Short News'}
          </button>
        </div>
      </div>

      {message && <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 rounded-xl px-4 py-3 text-sm">{message}</div>}
      {error && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-xl px-4 py-3 text-sm">{error}</div>}

      {showForm && (
        <div className={`${cardClass} space-y-4`}>
          <div>
            <label className={labelClass}>Headline *</label>
            <input type="text" value={form.headline} onChange={e => setForm(prev => ({ ...prev, headline: e.target.value }))}
              placeholder="Short news headline..." className={inputClass + " font-bold"} />
          </div>
          <div>
            <label className={labelClass}>Summary *</label>
            <textarea value={form.summary} onChange={e => setForm(prev => ({ ...prev, summary: e.target.value }))}
              placeholder="Short news summary (60-80 words)..." rows={3} className={inputClass + " resize-none"} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Source</label>
              <input type="text" value={form.source} onChange={e => setForm(prev => ({ ...prev, source: e.target.value }))}
                placeholder="e.g. Agency, Self" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Image URL</label>
              <input type="url" value={form.image_url} onChange={e => setForm(prev => ({ ...prev, image_url: e.target.value }))}
                placeholder="https://..." className={inputClass} />
            </div>
          </div>
          <div>
            <input
              id="short-news-image-input"
              type="file"
              accept="image/*"
              disabled={uploading}
              className="sr-only"
              onClick={e => {
                (e.currentTarget as HTMLInputElement).value = '';
              }}
              onChange={e => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
            />
            <label
              htmlFor="short-news-image-input"
              className={`inline-flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-semibold transition-colors cursor-pointer select-none ${
                uploading
                  ? 'border-brand-red bg-brand-red/5 text-brand-red opacity-80 pointer-events-none'
                  : 'border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:border-brand-red hover:text-brand-red bg-gray-50/50 dark:bg-white/5'
              }`}
            >
              {uploading ? (
                <>
                  <span className="w-4 h-4 border-2 border-gray-300 dark:border-gray-700 border-t-brand-red rounded-full animate-spin"></span>
                  <span>{uploadStatus || 'Uploading...'}</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Upload Image</span>
                </>
              )}
            </label>
          </div>
          <button onClick={handleSubmit}
            className="px-6 py-2.5 bg-brand-red text-white rounded-xl font-bold text-sm hover:bg-brand-red-dark transition-colors shadow-lg shadow-brand-red/20">
            Add
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="bg-gray-200 dark:bg-gray-800 animate-pulse rounded-2xl h-20"></div>)}</div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 rounded-2xl bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10">
          <Zap className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 dark:text-gray-500 text-lg">No Short News available</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(item => (
            <div key={item.id} className="rounded-2xl p-4 bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10 flex items-start gap-4">
              {item.image_url && <img src={item.image_url} alt="" className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />}
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-gray-900 dark:text-white text-sm mb-1">{item.headline}</h4>
                <p className="text-gray-500 dark:text-gray-400 text-xs line-clamp-2 mb-2">{item.summary}</p>
                <div className="flex items-center gap-3 text-xs">
                  {item.source && <span className="text-brand-red font-semibold">{item.source}</span>}
                  <span className="flex items-center gap-1 text-gray-400"><Eye className="w-3 h-3" />{item.views}</span>
                  <button onClick={() => toggleActive(item.id, item.is_active)}
                    className={`px-2 py-0.5 rounded text-xs font-semibold ${item.is_active ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400'}`}>
                    {item.is_active ? 'Active' : 'Inactive'}
                  </button>
                </div>
              </div>
              <button onClick={() => handleDelete(item.id)} className="p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <UnsavedChangesModal
        isOpen={showExitModal}
        onStay={() => setShowExitModal(false)}
        onExit={() => {
          setShowExitModal(false);
          setForm({ headline: '', summary: '', image_url: '', source: '' });
          setShowForm(false);
        }}
      />
    </div>
  );
}
