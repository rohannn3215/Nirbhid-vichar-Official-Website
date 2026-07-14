import { useEffect, useState } from 'react';
import { Plus, Trash2, Zap, Eye, X, Upload } from 'lucide-react';
import { supabase } from '../../lib/supabase';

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
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const imgInputRef = useState<HTMLInputElement | null>(null)[0];
  const setImgInputRef = useState<HTMLInputElement | null>(null)[1];

  const [form, setForm] = useState({
    headline: '', summary: '', image_url: '', source: '',
  });

  const load = async () => {
    const { data } = await supabase.from('short_news').select('*').order('display_order');
    if (data) setItems(data as ShortNewsItem[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const filename = `${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage.from('news-images').upload(filename, file, { upsert: true });
      if (uploadErr) throw uploadErr;
      const url = supabase.storage.from('news-images').getPublicUrl(filename).data.publicUrl;
      setForm(prev => ({ ...prev, image_url: url }));
    } catch { setError('इमेज अपलोड अयशस्वी'); }
    finally { setUploading(false); }
  };

  const handleSubmit = async () => {
    if (!form.headline.trim() || !form.summary.trim()) { setError('शीर्षक आणि सारांश आवश्यक आहे'); return; }
    setError('');
    const { data, error: err } = await supabase.from('short_news').insert({
      headline: form.headline.trim(), summary: form.summary.trim(),
      image_url: form.image_url || null, source: form.source.trim() || null,
      is_active: true, display_order: items.length,
    }).select().maybeSingle();
    if (err) { setError('जतन करताना त्रुटी'); return; }
    if (data) setItems(prev => [data as ShortNewsItem, ...prev]);
    setForm({ headline: '', summary: '', image_url: '', source: '' });
    setShowForm(false);
    setMessage('छोटी बातमी जोडली!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('ही छोटी बातमी हटवायची आहे का?')) return;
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
          <h2 className="text-2xl font-black text-gray-900 dark:text-white">छोट्या बातम्या</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Inshorts-स्टाइल छोट्या बातम्या व्यवस्थापित करा</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-red text-white rounded-xl text-sm font-semibold hover:bg-brand-red-dark transition-colors shadow-lg shadow-brand-red/20">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'रद्द करा' : 'नवीन बातमी जोडा'}
        </button>
      </div>

      {message && <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 rounded-xl px-4 py-3 text-sm">{message}</div>}
      {error && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-xl px-4 py-3 text-sm">{error}</div>}

      {showForm && (
        <div className={`${cardClass} space-y-4`}>
          <div>
            <label className={labelClass}>शीर्षक *</label>
            <input type="text" value={form.headline} onChange={e => setForm(prev => ({ ...prev, headline: e.target.value }))}
              placeholder="छोटी बातमीचे शीर्षक..." className={inputClass + " font-bold"} />
          </div>
          <div>
            <label className={labelClass}>सारांश *</label>
            <textarea value={form.summary} onChange={e => setForm(prev => ({ ...prev, summary: e.target.value }))}
              placeholder="बातमीचा थोडक्यात सारांश (60-80 शब्द)..." rows={3} className={inputClass + " resize-none"} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>स्रोत</label>
              <input type="text" value={form.source} onChange={e => setForm(prev => ({ ...prev, source: e.target.value }))}
                placeholder="उदा. पटी तरफा" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>इमेज URL</label>
              <input type="url" value={form.image_url} onChange={e => setForm(prev => ({ ...prev, image_url: e.target.value }))}
                placeholder="https://..." className={inputClass} />
            </div>
          </div>
          <div>
            <input ref={el => setImgInputRef(el)} type="file" accept="image/*" className="hidden"
              onChange={e => e.target.files?.[0] && handleImageUpload(e.target.files[0])} />
            <button onClick={() => imgInputRef?.click()} disabled={uploading}
              className="flex items-center gap-2 px-3 py-2 border border-gray-200 dark:border-white/10 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/10 transition-colors disabled:opacity-60">
              {uploading ? <span className="w-4 h-4 border-2 border-gray-300 dark:border-gray-700 border-t-brand-red rounded-full animate-spin"></span> : <Upload className="w-4 h-4" />}
              इमेज अपलोड करा
            </button>
          </div>
          <button onClick={handleSubmit}
            className="px-6 py-2.5 bg-brand-red text-white rounded-xl font-bold text-sm hover:bg-brand-red-dark transition-colors shadow-lg shadow-brand-red/20">
            जोडा
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="bg-gray-200 dark:bg-gray-800 animate-pulse rounded-2xl h-20"></div>)}</div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 rounded-2xl bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10">
          <Zap className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 dark:text-gray-500 text-lg">अजून कोणत्याही छोट्या बातम्या नाहीत</p>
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
                    {item.is_active ? 'सक्रिय' : 'निष्क्रिय'}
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
    </div>
  );
}
