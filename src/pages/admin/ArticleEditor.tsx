import { useEffect, useState, useRef, useMemo } from 'react';
import { Save, ArrowLeft, Upload, X, Star, Zap, Image, Trash2, Bell, CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { navigate } from '../../lib/router';
import { RichTextEditor } from '../../components/RichTextEditor';
import type { Category } from '../../types/database';
import { UnsavedChangesModal } from '../../components/UnsavedChangesModal';
import { sendPushNotification } from '../../lib/pushNotifications';
import { WhatsAppIcon, shareArticleToWhatsApp } from '../../lib/whatsapp';

const DRAFT_CACHE_KEY_PREFIX = 'article_draft_content_';

interface ArticleEditorProps { articleId?: string; }

interface FormData {
  title: string; excerpt: string; content: string; image_url: string;
  category_id: string;
  category_ids: string[];
  is_featured: boolean; is_breaking: boolean;
  author: string; tags: string; published_at: string;
}

const EMPTY_FORM: FormData = {
  title: '', excerpt: '', content: '', image_url: '', category_id: '',
  category_ids: [],
  is_featured: false, is_breaking: false, author: 'संपादक',
  tags: '', published_at: new Date().toISOString().slice(0, 16),
};

const inputClass = "w-full px-4 py-3 rounded-xl bg-white/60 dark:bg-white/5 backdrop-blur-md border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red focus:border-transparent transition-all text-sm";
const labelClass = "block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2";
const cardClass = "rounded-2xl p-5 bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10";

export function ArticleEditor({ articleId }: ArticleEditorProps) {
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [initialForm, setInitialForm] = useState<FormData | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [sendPush, setSendPush] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(!!articleId);
  const [showExitModal, setShowExitModal] = useState(false);
  const [hasRestoredDraft, setHasRestoredDraft] = useState(false);
  const [lastAutoSaved, setLastAutoSaved] = useState<Date | null>(null);
  const pendingNavRef = useRef<(() => void) | null>(null);

  const draftStorageKey = useMemo(() => {
    return `${DRAFT_CACHE_KEY_PREFIX}${articleId || 'new'}`;
  }, [articleId]);

  const isDirty = useMemo(() => {
    if (saving || deleting) return false;
    if (!articleId) {
      return (
        form.title.trim() !== '' ||
        form.excerpt.trim() !== '' ||
        form.content.trim() !== '' ||
        form.image_url !== ''
      );
    }
    if (!initialForm) return false;
    return (
      form.title !== initialForm.title ||
      form.content !== initialForm.content ||
      form.excerpt !== initialForm.excerpt ||
      form.image_url !== initialForm.image_url ||
      form.author !== initialForm.author ||
      form.is_featured !== initialForm.is_featured ||
      form.is_breaking !== initialForm.is_breaking ||
      JSON.stringify(form.category_ids.sort()) !== JSON.stringify(initialForm.category_ids.sort())
    );
  }, [form, initialForm, articleId, saving, deleting]);

  // Keep a ref to isDirty and form so event handlers and callbacks always see latest values
  const isDirtyRef = useRef(isDirty);
  isDirtyRef.current = isDirty;
  const formRef = useRef(form);
  formRef.current = form;

  // Intercept beforeunload (tab close / refresh)
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirtyRef.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  // Intercept browser and mobile back button (popstate / hashchange)
  useEffect(() => {
    // Push dummy history entry so back button can be intercepted
    window.history.pushState({ isEditor: true }, '');

    const handlePopState = (e: PopStateEvent) => {
      if (isDirtyRef.current) {
        // Prevent exiting immediately by pushing editor back into history stack
        window.history.pushState({ isEditor: true }, '');
        pendingNavRef.current = () => navigate('#/admin/articles');
        setShowExitModal(true);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // Temporary draft autosave: continuously cache rich text editor content (and title/excerpt)
  useEffect(() => {
    if (loading) return;
    const textContent = form.content;
    const hasText = textContent && textContent.replace(/<[^>]*>/g, '').trim().length > 0;
    
    // Only cache if there is meaningful text or title
    if (hasText || form.title.trim()) {
      try {
        localStorage.setItem(draftStorageKey, JSON.stringify({
          content: form.content,
          title: form.title,
          excerpt: form.excerpt,
          timestamp: new Date().toISOString()
        }));
        setLastAutoSaved(new Date());
      } catch (err) {
        console.warn('Draft save error:', err);
      }
    }
  }, [form.content, form.title, form.excerpt, draftStorageKey, loading]);

  const attemptExit = (targetNav?: () => void) => {
    if (isDirty) {
      pendingNavRef.current = targetNav || (() => navigate('#/admin/articles'));
      setShowExitModal(true);
    } else {
      if (targetNav) targetNav();
      else navigate('#/admin/articles');
    }
  };

  const handleDelete = async () => {
    if (!articleId) return;
    if (!confirm('Are you sure you want to permanently delete this news article?')) return;
    setDeleting(true); setError(''); setSuccess('');
    try {
      const { error: err } = await supabase.from('articles').delete().eq('id', articleId);
      if (err) throw err;
      setSuccess('News article deleted successfully!');
      setTimeout(() => navigate('#/admin/articles'), 1000);
    } catch (err: unknown) {
      setError('Error while deleting: ' + ((err as any)?.message || 'Unknown error'));
      setDeleting(false);
    }
  };
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    supabase.from('categories').select('*').order('display_order').then(({ data }) => {
      if (data) setCategories(data);
    });
  }, []);

  useEffect(() => {
    if (!articleId) {
      // Check for cached draft for new article
      try {
        const cached = localStorage.getItem(draftStorageKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && (parsed.content || parsed.title || parsed.excerpt)) {
            setForm(prev => ({
              ...prev,
              content: parsed.content || prev.content,
              title: parsed.title || prev.title,
              excerpt: parsed.excerpt || prev.excerpt,
            }));
            setHasRestoredDraft(true);
          }
        }
      } catch (e) {
        console.warn('Failed to parse cached draft', e);
      }
      setLoading(false);
      return;
    }

    supabase.from('articles').select('*').eq('id', articleId).maybeSingle().then(({ data }) => {
      if (data) {
        const categoryIdsFromTags = (data.tags || [])
          .filter((t: string) => t.startsWith('cat:'))
          .map((t: string) => t.replace('cat:', ''));

        const categoryIds = categoryIdsFromTags.length > 0
          ? categoryIdsFromTags
          : (data.category_id ? [data.category_id] : []);

        const userTags = (data.tags || [])
          .filter((t: string) => !t.startsWith('cat:'))
          .join(', ');

        const initialData: FormData = {
          title: data.title || '', excerpt: data.excerpt || '', content: data.content || '',
          image_url: data.image_url || '',
          category_id: data.category_id || '',
          category_ids: categoryIds,
          is_featured: data.is_featured, is_breaking: data.is_breaking,
          author: data.author || 'संपादक', tags: userTags,
          published_at: data.published_at ? new Date(data.published_at).toISOString().slice(0, 16) : EMPTY_FORM.published_at,
        };

        // Check if there is an unsaved cached draft for this existing article
        try {
          const cached = localStorage.getItem(draftStorageKey);
          if (cached) {
            const parsed = JSON.parse(cached);
            if (parsed && parsed.content && parsed.content !== data.content) {
              initialData.content = parsed.content;
              if (parsed.title) initialData.title = parsed.title;
              if (parsed.excerpt) initialData.excerpt = parsed.excerpt;
              setHasRestoredDraft(true);
            }
          }
        } catch (e) {
          console.warn('Failed to parse cached draft for article', e);
        }

        setForm(initialData);
        setInitialForm(initialData);
      }
      setLoading(false);
    });
  }, [articleId, draftStorageKey]);

  const handleImageUpload = async (file: File) => {
    if (!file) return;
    setUploading(true); setError('');
    try {
      const ext = file.name.split('.').pop();
      const filename = `${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from('news-images').upload(filename, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage.from('news-images').getPublicUrl(filename);
      setForm(prev => ({ ...prev, image_url: urlData.publicUrl }));
    } catch (err: unknown) {
      setError('Image upload failed: ' + ((err as any)?.message || 'Unknown error'));
    } finally { setUploading(false); }
  };

  const handleSave = async () => {
    if (!form.title.trim()) { setError('Title is required'); return; }
    setSaving(true); setError(''); setSuccess('');
    const userTags = form.tags.split(',').map(t => t.trim()).filter(Boolean);
    const categoryTags = form.category_ids.map(id => `cat:${id}`);
    const combinedTags = [...categoryTags, ...userTags];
    const payload = {
      title: form.title.trim(), excerpt: form.excerpt.trim() || null, content: form.content || null,
      image_url: form.image_url.trim() || null,
      category_id: form.category_ids[0] || null,
      is_featured: form.is_featured, is_breaking: form.is_breaking, author: form.author.trim() || 'संपादक',
      tags: combinedTags,
      published_at: new Date(form.published_at).toISOString(), updated_at: new Date().toISOString(),
    };
    try {
      let targetId = articleId;
      if (articleId) {
        const { error: err } = await supabase.from('articles').update(payload).eq('id', articleId);
        if (err) throw err;
        setSuccess('News article updated successfully!');
        setInitialForm({ ...form }); // Reset dirty state
        try { localStorage.removeItem(draftStorageKey); } catch (_) {}
        setTimeout(() => navigate('#/admin/articles'), 800);
      } else {
        const { data, error: err } = await supabase.from('articles').insert(payload).select().maybeSingle();
        if (err) throw err;
        setSuccess('News article added successfully!');
        setForm(EMPTY_FORM);
        setInitialForm(EMPTY_FORM); // Reset dirty state
        try { localStorage.removeItem(draftStorageKey); } catch (_) {}
        if (data) {
          targetId = data.id;
          setTimeout(() => navigate('#/admin/articles'), 800);
        }
      }

      if (sendPush && targetId) {
        const pushRes = await sendPushNotification({
          title: form.title,
          excerpt: form.excerpt,
          image_url: form.image_url,
          articleId: targetId,
        });
        if (pushRes.success) {
          setSuccess(prev => prev + ' 🔔 Notification sent!');
        } else if (pushRes.error) {
          setError(`Saved, but notification error: ${pushRes.error}`);
        }
      }
    } catch (err: unknown) {
      setError('Error while saving: ' + ((err as any)?.message || (err as any)?.details || 'Unknown error'));
    } finally { setSaving(false); }
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-400 dark:text-gray-500">Loading...</div>;
  }

  return (
    <div className="max-w-5xl space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <button onClick={() => attemptExit()}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-700 dark:text-gray-300" />
          </button>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white">{articleId ? 'Edit News' : 'Upload News'}</h2>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => attemptExit(() => navigate('#/admin'))}
            className="px-4 py-2.5 bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-200 rounded-xl font-bold hover:bg-brand-red hover:text-white transition-colors cursor-pointer text-sm shadow-sm"
          >
            Dashboard
          </button>
          {articleId && (
            <button
              onClick={() => shareArticleToWhatsApp({ id: articleId, title: form.title, excerpt: form.excerpt })}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#25D366] text-white rounded-xl font-bold hover:bg-[#20ba5a] transition-colors shadow-lg shadow-[#25D366]/20 cursor-pointer"
              title="WhatsApp वर शेअर करा"
            >
              <WhatsAppIcon className="w-4 h-4 fill-current" />
              <span className="hidden sm:inline">WhatsApp</span>
            </button>
          )}
          {articleId && (
            <button onClick={handleDelete} disabled={saving || deleting}
              className="flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors disabled:opacity-60 shadow-lg shadow-red-600/20">
              {deleting ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : <Trash2 className="w-4 h-4" />}
              हटवा
            </button>
          )}
          <button onClick={handleSave} disabled={saving || deleting}
            className="flex items-center gap-2 px-6 py-2.5 bg-brand-red text-white rounded-xl font-bold hover:bg-brand-red-dark transition-colors disabled:opacity-60 shadow-lg shadow-brand-red/20">
            {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : <Save className="w-4 h-4" />}
            Post
          </button>
        </div>
      </div>

      {error && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-xl px-4 py-3 text-sm">{error}</div>}
      {success && <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 rounded-xl px-4 py-3 text-sm">{success}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <div className={cardClass}>
            <label className={labelClass}>News Title *</label>
            <input type="text" value={form.title} onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
               placeholder="Write news title in Marathi..." className={inputClass + " text-lg font-bold"} />
          </div>
          <div className={cardClass}>
            <div className="flex items-center justify-between mb-3">
              <label className={labelClass + " mb-0"}>News Content</label>
              {lastAutoSaved && (
                <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800/40 animate-fade-in">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Draft saved in cache ({lastAutoSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })})</span>
                </span>
              )}
            </div>
            {hasRestoredDraft && (
              <div className="mb-3 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 rounded-xl flex items-center justify-between gap-3 text-xs text-amber-800 dark:text-amber-300">
                <span>पुन्हा स्वागत आहे! तुमचा आधीचा मसुदा (Draft Cache) आपोआप रिस्टोअर झाला आहे.</span>
                <button
                  type="button"
                  onClick={() => {
                    try { localStorage.removeItem(draftStorageKey); } catch (_) {}
                    setHasRestoredDraft(false);
                    setForm(initialForm || EMPTY_FORM);
                  }}
                  className="font-bold underline hover:text-amber-900 dark:hover:text-amber-200 whitespace-nowrap cursor-pointer"
                >
                  Clear Draft
                </button>
              </div>
            )}
            <RichTextEditor value={form.content} onChange={content => setForm(prev => ({ ...prev, content }))} placeholder="Write full news content here..." />
          </div>
        </div>

        <div className="space-y-5">
          <div className={cardClass}>
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Publish Settings</h3>
            <div className="space-y-3 mb-4">
              <label className="flex items-center justify-between cursor-pointer p-3 bg-gray-50 dark:bg-white/5 rounded-xl hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Featured News</span>
                </div>
                <div className={`relative w-10 h-6 rounded-full transition-colors ${form.is_featured ? 'bg-yellow-400' : 'bg-gray-300 dark:bg-gray-700'}`}
                  onClick={() => setForm(prev => ({ ...prev, is_featured: !prev.is_featured }))}>
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_featured ? 'translate-x-5' : 'translate-x-1'}`}></div>
                </div>
              </label>
              <label className="flex items-center justify-between cursor-pointer p-3 bg-gray-50 dark:bg-white/5 rounded-xl hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-brand-red" />
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Breaking News</span>
                </div>
                <div className={`relative w-10 h-6 rounded-full transition-colors ${form.is_breaking ? 'bg-brand-red' : 'bg-gray-300 dark:bg-gray-700'}`}
                  onClick={() => setForm(prev => ({ ...prev, is_breaking: !prev.is_breaking }))}>
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_breaking ? 'translate-x-5' : 'translate-x-1'}`}></div>
                </div>
              </label>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Publish Date</label>
              <input type="datetime-local" value={form.published_at} onChange={e => setForm(prev => ({ ...prev, published_at: e.target.value }))}
                className={inputClass} />
            </div>
          </div>

          <div className={cardClass}>
            <label className={labelClass}>Categories *</label>
            <div className="space-y-2 mt-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
              {categories.map(cat => {
                const checked = form.category_ids?.includes(cat.id);
                return (
                  <label key={cat.id} className="flex items-center gap-2.5 p-2 rounded-xl bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 cursor-pointer transition-colors select-none">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setForm(prev => ({
                            ...prev,
                            category_ids: [...(prev.category_ids || []), cat.id]
                          }));
                        } else {
                          setForm(prev => ({
                            ...prev,
                            category_ids: (prev.category_ids || []).filter(id => id !== cat.id)
                          }));
                        }
                      }}
                      className="rounded border-gray-300 dark:border-white/10 text-brand-red focus:ring-brand-red bg-white dark:bg-gray-950"
                    />
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{cat.name}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className={cardClass}>
            <label className={labelClass + " mb-3"}>Featured Image</label>
            {form.image_url && (
              <div className="relative mb-3 rounded-xl overflow-hidden">
                <img src={form.image_url} alt="Preview" className="w-full h-36 object-cover" />
                <button onClick={() => setForm(prev => ({ ...prev, image_url: '' }))}
                  className="absolute top-2 right-2 w-7 h-7 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-black/80 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            <input ref={imageInputRef} type="file" accept="image/*" className="hidden"
              onChange={e => { if (e.target.files?.[0]) handleImageUpload(e.target.files[0]); }} />
            <button onClick={() => imageInputRef.current?.click()} disabled={uploading}
              className="w-full flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-gray-300 dark:border-white/10 rounded-xl text-gray-500 dark:text-gray-400 hover:border-brand-red hover:text-brand-red transition-colors text-sm font-medium disabled:opacity-60">
              {uploading ? <span className="w-4 h-4 border-2 border-gray-300 dark:border-gray-700 border-t-brand-red rounded-full animate-spin"></span> : <Upload className="w-4 h-4" />}
              {uploading ? 'Uploading...' : 'Upload Image'}
            </button>
            <div className="mt-3">
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Or Enter URL</label>
              <div className="flex gap-2">
                <input type="url" value={form.image_url} onChange={e => setForm(prev => ({ ...prev, image_url: e.target.value }))}
                  placeholder="https://..." className={inputClass + " text-xs"} />
                <button type="button" className="p-2 bg-gray-100 dark:bg-white/10 rounded-xl hover:bg-gray-200 dark:hover:bg-white/20 transition-colors">
                  <Image className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                </button>
              </div>
            </div>
          </div>

          <div className={cardClass + " space-y-4"}>
            <div>
              <label className={labelClass}>Author</label>
              <input type="text" value={form.author} onChange={e => setForm(prev => ({ ...prev, author: e.target.value }))} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Tags (comma separated)</label>
              <input type="text" value={form.tags} onChange={e => setForm(prev => ({ ...prev, tags: e.target.value }))}
                placeholder="politics, election, mumbai" className={inputClass} />
            </div>
          </div>

          {/* Web Push Notification Option */}
          <div className="rounded-2xl p-5 bg-red-50/60 dark:bg-brand-red/10 border border-brand-red/30">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={sendPush}
                onChange={e => setSendPush(e.target.checked)}
                className="w-4 h-4 text-brand-red rounded border-gray-300 focus:ring-brand-red cursor-pointer"
              />
              <span className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-white">
                <Bell className="w-4 h-4 text-brand-red animate-pulse" />
                वाचकांना पुश नोटिफिकेशन पाठवा
              </span>
            </label>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 pl-7 leading-relaxed">
              प्रसिद्ध केल्यावर सर्व सबस्क्राईब केलेल्या वाचकांच्या मोबाईलवर या बातमीचे नोटिफिकेशन पाठवले जाईल.
            </p>
          </div>

          {/* Bottom Form Action Buttons (Mobile & Desktop) */}
          <div className="pt-4 border-t border-gray-200 dark:border-white/10 space-y-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || deleting}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-6 bg-brand-red text-white rounded-2xl font-black text-base hover:bg-brand-red-dark transition-all disabled:opacity-60 shadow-xl shadow-brand-red/25 cursor-pointer active:scale-[0.98]"
            >
              {saving ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : <Save className="w-5 h-5" />}
              <span>{saving ? 'प्रसिद्ध करत आहे...' : articleId ? 'Save & Update Article' : 'Post Article (बातमी प्रसिद्ध करा)'}</span>
            </button>

            {articleId && (
              <button
                type="button"
                onClick={() => shareArticleToWhatsApp({ id: articleId, title: form.title, excerpt: form.excerpt })}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-6 bg-[#25D366] text-white rounded-2xl font-bold text-base hover:bg-[#20ba5a] transition-all shadow-lg shadow-[#25D366]/20 cursor-pointer active:scale-[0.98]"
              >
                <WhatsAppIcon className="w-5 h-5 fill-current" />
                <span>WhatsApp वर शेअर करा</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <UnsavedChangesModal
        isOpen={showExitModal}
        stayText="Go Back to Article"
        discardText="Discard & Exit"
        title="Discard Unsaved Article?"
        message="Your news progress is not published yet. If you discard, all unsaved edits will be cleared and you will leave the editor."
        onStay={() => setShowExitModal(false)}
        onExit={() => {
          setShowExitModal(false);
          try { localStorage.removeItem(draftStorageKey); } catch (_) {}
          if (pendingNavRef.current) {
            pendingNavRef.current();
          } else {
            navigate('#/admin/articles');
          }
        }}
      />
    </div>
  );
}
