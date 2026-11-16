import { useEffect, useState, useRef, useMemo } from 'react';
import { Plus, Trash2, Image, X, Upload, Eye, EyeOff, LayoutDashboard } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { navigate } from '../../lib/router';
import type { PosterNewsItem } from '../../types/database';
import { UnsavedChangesModal } from '../../components/UnsavedChangesModal';
import { processAndCompressImage } from '../../lib/imageOptimization';

const cardClass = "rounded-2xl p-5 bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10";
const inputClass = "w-full px-3 py-2.5 rounded-xl bg-white/60 dark:bg-white/5 backdrop-blur-md border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red text-sm transition-all";
const labelClass = "block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2";

export function PosterNewsManager() {
  const [items, setItems] = useState<PosterNewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showExitModal, setShowExitModal] = useState(false);
  const imgRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({ headline: '', summary: '', image_url: '' });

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
    const { data } = await supabase.from('poster_news').select('*').order('created_at', { ascending: false });
    if (data) setItems(data as PosterNewsItem[]);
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
    } catch (err: unknown) {
      setError('Image upload failed: ' + ((err as any)?.message || 'Unknown error'));
    } finally {
      setUploading(false);
      setUploadStatus('');
    }
  };

  const handleSubmit = async () => {
    if (!form.headline.trim()) { setError('Headline is required'); return; }
    if (!form.image_url) { setError('Poster image is required'); return; }
    setError('');
    const { data, error: err } = await supabase.from('poster_news').insert({
      headline: form.headline.trim(),
      summary: form.summary.trim() || null,
      image_url: form.image_url,
      is_active: true,
      display_order: items.length,
    }).select().maybeSingle();
    if (err) { setError('Error while saving'); return; }
    if (data) setItems(prev => [data as PosterNewsItem, ...prev]);
    setForm({ headline: '', summary: '', image_url: '' });
    setShowForm(false);
    setMessage('Poster news added!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this poster?')) return;
    await supabase.from('poster_news').delete().eq('id', id);
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const toggleActive = async (id: string, current: boolean) => {
    await supabase.from('poster_news').update({ is_active: !current }).eq('id', id);
    setItems(prev => prev.map(i => i.id === id ? { ...i, is_active: !current } : i));
  };

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white">Poster News</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Create visual posters with custom headlines</p>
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
            {showForm ? 'Cancel' : 'Add Poster'}
          </button>
        </div>
      </div>

      {message && <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 rounded-xl px-4 py-3 text-sm">{message}</div>}
      {error && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-xl px-4 py-3 text-sm">{error}</div>}

      {showForm && (
        <div className={`${cardClass} space-y-4`}>
          <h3 className="font-bold text-gray-900 dark:text-white">New Poster News</h3>
          <div>
            <label className={labelClass}>Headline *</label>
            <input type="text" value={form.headline}
              onChange={e => setForm(prev => ({ ...prev, headline: e.target.value }))}
              placeholder="Enter poster headline..." className={`${inputClass} font-bold`} />
          </div>
          <div>
            <label className={labelClass}>Summary (Optional)</label>
            <textarea value={form.summary} rows={2}
              onChange={e => setForm(prev => ({ ...prev, summary: e.target.value }))}
              placeholder="Brief description..." className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Poster Image *</label>
            <input
              id="poster-image-file-input"
              type="file"
              accept="image/*"
              disabled={uploading}
              className="sr-only"
              onClick={e => {
                (e.currentTarget as HTMLInputElement).value = '';
              }}
              onChange={e => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
            />
            {form.image_url ? (
              <div className="relative group w-full max-w-sm mb-3">
                <img src={form.image_url} alt="" className="w-full rounded-xl object-cover border border-gray-200 dark:border-white/10" />
                <button
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, image_url: '' }))}
                  className="absolute top-2 right-2 w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : null}

            <label
              htmlFor="poster-image-file-input"
              className={`w-full flex flex-col items-center justify-center gap-2 py-8 border-2 border-dashed rounded-xl transition-colors cursor-pointer select-none text-center ${
                uploading
                  ? 'border-brand-red bg-brand-red/5 opacity-80 pointer-events-none'
                  : 'border-gray-300 dark:border-white/10 hover:border-brand-red hover:bg-brand-red/5 text-gray-500 dark:text-gray-400'
              }`}
            >
              {uploading ? (
                <div className="flex flex-col items-center gap-2">
                  <span className="w-6 h-6 border-2 border-gray-300 border-t-brand-red rounded-full animate-spin"></span>
                  <span className="text-xs font-semibold text-brand-red animate-pulse">
                    {uploadStatus || 'Uploading Poster Image...'}
                  </span>
                </div>
              ) : (
                <>
                  <Upload className="w-8 h-8 text-brand-red" />
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {form.image_url ? 'Replace Poster Image' : 'Upload Poster Image'}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    Camera or Gallery (Auto-compressed)
                  </span>
                </>
              )}
            </label>
            <div className="mt-2">
              <label className={labelClass}>Or Image URL</label>
              <input type="url" value={form.image_url} onChange={e => setForm(prev => ({ ...prev, image_url: e.target.value }))}
                placeholder="https://..." className={inputClass} />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={handleSubmit} disabled={uploading || !form.headline || !form.image_url}
              className="px-6 py-2.5 bg-brand-red text-white rounded-xl font-bold text-sm hover:bg-brand-red-dark transition-colors disabled:opacity-60 shadow-lg shadow-brand-red/20">
              Add
            </button>
            <button onClick={toggleForm}
              className="px-4 py-2.5 border border-gray-200 dark:border-white/10 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/10 transition-colors">
              Cancel
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="bg-gray-200 dark:bg-gray-800 animate-pulse rounded-2xl h-48"></div>)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 rounded-2xl bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10">
          <Image className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 dark:text-gray-500 text-lg">No posters available</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map(item => (
            <div key={item.id} className="rounded-2xl overflow-hidden bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10 hover:shadow-lg transition-shadow group">
              <div className="relative h-48">
                <img src={item.image_url} alt={item.headline} className="w-full h-full object-cover" />
                {!item.is_active && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="text-white text-xs font-bold bg-gray-600 px-2 py-1 rounded">निष्क्रिय</span>
                  </div>
                )}
              </div>
              <div className="p-3">
                <p className="font-bold text-gray-900 dark:text-white text-sm line-clamp-2 mb-3">{item.headline}</p>
                <div className="flex items-center gap-2">
                  <button onClick={() => toggleActive(item.id, item.is_active)}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${item.is_active ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400'}`}>
                    {item.is_active ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    {item.is_active ? 'Active' : 'Inactive'}
                  </button>
                  <button onClick={() => handleDelete(item.id)}
                    className="ml-auto p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <UnsavedChangesModal
        isOpen={showExitModal}
        onStay={() => setShowExitModal(false)}
        onExit={() => {
          setShowExitModal(false);
          setForm({ headline: '', summary: '', image_url: '' });
          setShowForm(false);
        }}
      />
    </div>
  );
}
