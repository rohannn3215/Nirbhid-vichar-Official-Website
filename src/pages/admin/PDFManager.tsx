import { useEffect, useState, useRef } from 'react';
import { Upload, Trash2, FileText, ExternalLink, Plus, X, Images } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { NewsPdf } from '../../types/database';

const MONTHS_MR = ['जाने', 'फेब्रु', 'मार्च', 'एप्रि', 'मे', 'जून', 'जुलै', 'ऑग', 'सप्टे', 'ऑक्टो', 'नोव्हे', 'डिसे'];
function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS_MR[d.getMonth()]}, ${d.getFullYear()}`;
}

const cardClass = "rounded-2xl p-5 bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10";
const inputClass = "w-full px-3 py-2.5 rounded-xl bg-white/60 dark:bg-white/5 backdrop-blur-md border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red text-sm transition-all";
const labelClass = "block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2";

export function PDFManager() {
  const [pdfs, setPdfs] = useState<NewsPdf[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const imgInputRef = useRef<HTMLInputElement>(null);
  const pageImagesRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    title: '', description: '', file_url: '', cover_image_url: '',
    page_images: [] as string[],
    published_date: new Date().toISOString().slice(0, 10), is_active: true,
  });

  const load = async () => {
    const { data } = await supabase.from('news_pdfs').select('*').order('published_date', { ascending: false });
    if (data) setPdfs(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const uploadFile = async (file: File, bucket: string): Promise<string> => {
    const ext = file.name.split('.').pop();
    const filename = `${Date.now()}.${ext}`;
    const { error: uploadErr } = await supabase.storage.from(bucket).upload(filename, file, { upsert: true });
    if (uploadErr) throw uploadErr;
    return supabase.storage.from(bucket).getPublicUrl(filename).data.publicUrl;
  };

  const handlePdfUpload = async (file: File) => {
    setUploading(true); setError('');
    try {
      const url = await uploadFile(file, 'news-pdfs');
      setForm(prev => ({ ...prev, file_url: url }));
      if (!form.title) setForm(prev => ({ ...prev, title: file.name.replace('.pdf', '') }));
    } catch (err: unknown) {
      setError('PDF upload failed: ' + ((err as any)?.message || 'Unknown error'));
    } finally { setUploading(false); }
  };

  const handleCoverUpload = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadFile(file, 'news-images');
      setForm(prev => ({ ...prev, cover_image_url: url }));
    } catch { setError('Image upload failed'); }
    finally { setUploading(false); }
  };

  const handlePageImagesUpload = async (files: FileList) => {
    setUploading(true); setError('');
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadFile(file, 'news-images');
        urls.push(url);
      }
      setForm(prev => ({ ...prev, page_images: [...prev.page_images, ...urls] }));
    } catch { setError('Page images upload failed'); }
    finally { setUploading(false); }
  };

  const removePageImage = (idx: number) => {
    setForm(prev => ({ ...prev, page_images: prev.page_images.filter((_, i) => i !== idx) }));
  };

  const handleSubmit = async () => {
    if (!form.title.trim()) { setError('Title is required'); return; }
    if (!form.file_url && form.page_images.length === 0) { setError('PDF file or page images are required'); return; }
    setError('');
    const { data, error: err } = await supabase.from('news_pdfs').insert({
      title: form.title.trim(), description: form.description.trim() || null,
      file_url: form.file_url || '', cover_image_url: form.cover_image_url || null,
      page_images: form.page_images,
      published_date: form.published_date, is_active: form.is_active,
    }).select().maybeSingle();
    if (err) { setError('Error while saving: ' + (err.message || 'Unknown error')); return; }
    if (data) setPdfs(prev => [data, ...prev]);
    setForm({ title: '', description: '', file_url: '', cover_image_url: '', page_images: [], published_date: new Date().toISOString().slice(0, 10), is_active: true });
    setShowForm(false);
    setMessage('E-Paper added successfully!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this E-Paper?')) return;
    await supabase.from('news_pdfs').delete().eq('id', id);
    setPdfs(prev => prev.filter(p => p.id !== id));
  };

  const toggleActive = async (id: string, current: boolean) => {
    await supabase.from('news_pdfs').update({ is_active: !current }).eq('id', id);
    setPdfs(prev => prev.map(p => p.id === id ? { ...p, is_active: !current } : p));
  };

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white">E-Paper व्यवस्थापन</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">साप्ताहिक अंक अपलोड करा — PDF किंवा पृष्ठ इमेजेस</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-red text-white rounded-xl text-sm font-semibold hover:bg-brand-red-dark transition-colors shadow-lg shadow-brand-red/20">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'रद्द करा' : 'नवीन E-Paper जोडा'}
        </button>
      </div>

      {message && <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 rounded-xl px-4 py-3 text-sm">{message}</div>}
      {error && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-xl px-4 py-3 text-sm">{error}</div>}

      {showForm && (
        <div className={`${cardClass} space-y-4`}>
          <h3 className="font-bold text-gray-900 dark:text-white text-base">नवीन E-Paper जोडा</h3>

          {/* Title + Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className={labelClass}>शीर्षक *</label>
              <input type="text" value={form.title} onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))} className={inputClass} placeholder="उदा. निर्भीड विचार - जुलै 2026" /></div>
            <div><label className={labelClass}>प्रकाशन तारीख</label>
              <input type="date" value={form.published_date} onChange={e => setForm(prev => ({ ...prev, published_date: e.target.value }))} className={inputClass} /></div>
          </div>

          <div><label className={labelClass}>विवरण (पर्यायी)</label>
            <textarea value={form.description} onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))} rows={2} className={inputClass + " resize-none"} placeholder="अंकाबद्दल थोडक्यात माहिती..." /></div>

          {/* ── Newspaper page images (PRIMARY) ── */}
          <div>
            <label className={labelClass}>वर्तमानपत्राची पृष्ठे (इमेजेस) — पुस्तकासारखे वाचन *</label>
            <input ref={pageImagesRef} type="file" accept="image/*" multiple className="hidden"
              onChange={e => e.target.files && handlePageImagesUpload(e.target.files)} />
            {form.page_images.length > 0 ? (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mb-2">
                {form.page_images.map((url, i) => (
                  <div key={i} className="relative group">
                    <img src={url} alt={`पृष्ठ ${i + 1}`} className="w-full h-20 object-cover rounded-lg border border-gray-200 dark:border-white/10" />
                    <button onClick={() => removePageImage(i)}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <X className="w-3 h-3" />
                    </button>
                    <span className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-black/60 text-white text-[10px] rounded">{i + 1}</span>
                  </div>
                ))}
                <button onClick={() => pageImagesRef.current?.click()} disabled={uploading}
                  className="h-20 border-2 border-dashed border-gray-300 dark:border-white/10 rounded-lg flex items-center justify-center text-gray-400 hover:border-brand-red hover:text-brand-red transition-colors">
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button onClick={() => pageImagesRef.current?.click()} disabled={uploading}
                className="w-full flex flex-col items-center justify-center gap-2 py-8 border-2 border-dashed border-gray-300 dark:border-white/10 rounded-xl text-gray-500 dark:text-gray-400 hover:border-brand-red hover:text-brand-red transition-colors disabled:opacity-60">
                {uploading ? <span className="w-6 h-6 border-2 border-gray-300 dark:border-gray-700 border-t-brand-red rounded-full animate-spin"></span>
                  : <><Images className="w-8 h-8" /><span className="font-semibold">वर्तमानपत्राची पृष्ठे अपलोड करा</span><span className="text-xs">एकावेळी अनेक इमेजेस निवडा</span></>}
              </button>
            )}
            <p className="text-xs text-gray-400 mt-1">हे इमेजेस पुस्तकासारखे स्वाइप करून वाचता येतील</p>
          </div>

          {/* Cover image */}
          <div>
            <label className={labelClass}>मुखपृष्ठ इमेज (पर्यायी)</label>
            <input ref={imgInputRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handleCoverUpload(e.target.files[0])} />
            <div className="flex gap-3 items-start">
              {form.cover_image_url && <img src={form.cover_image_url} alt="Cover" className="w-20 h-20 object-cover rounded-xl border border-gray-200 dark:border-white/10" />}
              <div className="flex-1 space-y-2">
                <button onClick={() => imgInputRef.current?.click()} disabled={uploading}
                  className="flex items-center gap-2 px-3 py-2 border border-gray-200 dark:border-white/10 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/10 transition-colors disabled:opacity-60">
                  <Upload className="w-4 h-4" /> इमेज अपलोड करा
                </button>
                <input type="url" value={form.cover_image_url} onChange={e => setForm(prev => ({ ...prev, cover_image_url: e.target.value }))}
                  placeholder="किंवा इमेज URL" className={inputClass} />
              </div>
            </div>
          </div>

          {/* PDF (optional) */}
          <div>
            <label className={labelClass}>PDF फाइल (पर्यायी — डाउनलोडसाठी)</label>
            <input ref={pdfInputRef} type="file" accept=".pdf" className="hidden" onChange={e => e.target.files?.[0] && handlePdfUpload(e.target.files[0])} />
            {form.file_url ? (
              <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
                <FileText className="w-5 h-5 text-green-600" />
                <span className="text-sm text-green-700 dark:text-green-400 flex-1 truncate">PDF अपलोड झाला</span>
                <a href={form.file_url} target="_blank" rel="noopener noreferrer" className="text-green-600"><ExternalLink className="w-4 h-4" /></a>
                <button onClick={() => setForm(prev => ({ ...prev, file_url: '' }))} className="text-gray-400 hover:text-red-500"><X className="w-4 h-4" /></button>
              </div>
            ) : (
              <button onClick={() => pdfInputRef.current?.click()} disabled={uploading}
                className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-300 dark:border-white/10 rounded-xl text-sm text-gray-500 dark:text-gray-400 hover:border-brand-red hover:text-brand-red transition-colors disabled:opacity-60">
                {uploading ? <span className="w-5 h-5 border-2 border-gray-300 dark:border-gray-700 border-t-brand-red rounded-full animate-spin"></span>
                  : <><Upload className="w-5 h-5" /> PDF अपलोड करा (पर्यायी)</>}
              </button>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={handleSubmit} disabled={uploading || (!form.file_url && form.page_images.length === 0) || !form.title}
              className="px-6 py-2.5 bg-brand-red text-white rounded-xl font-bold text-sm hover:bg-brand-red-dark transition-colors disabled:opacity-60 shadow-lg shadow-brand-red/20">जोडा</button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2.5 border border-gray-200 dark:border-white/10 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/10 transition-colors">रद्द करा</button>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="bg-gray-200 dark:bg-gray-800 animate-pulse rounded-2xl h-48"></div>)}
        </div>
      ) : pdfs.length === 0 ? (
        <div className="text-center py-16 rounded-2xl bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10">
          <FileText className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 dark:text-gray-500 text-lg">अजून कोणतेही E-Paper नाहीत</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {pdfs.map(pdf => {
            const pageCount = pdf.page_images?.length || 0;
            return (
              <div key={pdf.id} className="rounded-2xl overflow-hidden bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10 hover:shadow-lg transition-shadow">
                <div className="h-40 bg-gradient-to-br from-brand-red to-brand-red-dark flex items-center justify-center relative">
                  {pdf.cover_image_url || pdf.page_images?.[0] ? <img src={pdf.cover_image_url || pdf.page_images![0]} alt={pdf.title} className="w-full h-full object-cover" />
                    : <FileText className="w-14 h-14 text-white/40" />}
                  {!pdf.is_active && <div className="absolute inset-0 bg-black/50 flex items-center justify-center"><span className="text-white text-xs font-bold bg-gray-600 px-2 py-1 rounded">निष्क्रिय</span></div>}
                  {pageCount > 0 && <div className="absolute top-2 right-2 px-2 py-0.5 bg-black/60 text-white text-[10px] font-bold rounded">{pageCount} पृष्ठे</div>}
                </div>
                <div className="p-4">
                  <h4 className="font-bold text-gray-900 dark:text-white text-sm line-clamp-2 mb-1">{pdf.title}</h4>
                  <p className="text-xs text-gray-400 mb-3">{formatDate(pdf.published_date)}</p>
                  <div className="flex gap-2">
                    {pdf.file_url && (
                      <a href={pdf.file_url} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1 px-2 py-1.5 bg-gray-700 text-white rounded text-xs font-semibold hover:bg-gray-800 transition-colors">
                        <ExternalLink className="w-3 h-3" /> PDF
                      </a>
                    )}
                    <button onClick={() => toggleActive(pdf.id, pdf.is_active)}
                      className={`px-2 py-1.5 rounded text-xs font-semibold transition-colors ${pdf.is_active ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-200' : 'bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-400 hover:bg-gray-200'}`}>
                      {pdf.is_active ? 'सक्रिय' : 'निष्क्रिय'}
                    </button>
                    <button onClick={() => handleDelete(pdf.id)} className="ml-auto p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
