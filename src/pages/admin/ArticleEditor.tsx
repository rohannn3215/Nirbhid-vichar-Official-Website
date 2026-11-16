import { useEffect, useState, useRef, useMemo } from 'react';
import { Save, ArrowLeft, Upload, X, Star, Zap, Image, Trash2, Bell, CheckCircle2, Sparkles, RotateCcw } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { navigate } from '../../lib/router';
import { RichTextEditor } from '../../components/RichTextEditor';
import type { Category } from '../../types/database';
import { UnsavedChangesModal } from '../../components/UnsavedChangesModal';
import { sendPushNotification } from '../../lib/pushNotifications';
import { WhatsAppIcon, shareArticleToWhatsApp } from '../../lib/whatsapp';
import { loadArticleDraft, saveArticleDraft, clearArticleDraft, hasMeaningfulContent, formatDraftTime } from '../../lib/articleDraft';
import { processAndCompressImage } from '../../lib/imageOptimization';
import { normalizeCategories } from '../../lib/categories';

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
  // Load draft synchronously on initial state if creating a new article
  const initialDraft = useMemo(() => (!articleId ? loadArticleDraft() : null), [articleId]);

  const [form, setForm] = useState<FormData>(() => {
    if (!articleId) {
      const draft = loadArticleDraft();
      if (draft) {
        return {
          title: draft.title || '',
          excerpt: draft.excerpt || '',
          content: draft.content || '',
          image_url: draft.image_url || '',
          category_id: draft.category_id || '',
          category_ids: draft.category_ids || [],
          is_featured: !!draft.is_featured,
          is_breaking: !!draft.is_breaking,
          author: draft.author || 'संपादक',
          tags: draft.tags || '',
          published_at: draft.published_at || EMPTY_FORM.published_at,
        };
      }
    }
    return EMPTY_FORM;
  });

  const [initialForm, setInitialForm] = useState<FormData | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [sendPush, setSendPush] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(!!articleId);
  const [showExitModal, setShowExitModal] = useState(false);
  const [showDraftBanner, setShowDraftBanner] = useState<boolean>(() => !articleId && !!initialDraft);
  const [lastAutoSaved, setLastAutoSaved] = useState<string | null>(() => initialDraft?.updatedAt || null);
  const pendingNavRef = useRef<(() => void) | null>(null);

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
        if (formRef.current && hasMeaningfulContent(formRef.current)) {
          saveArticleDraft(articleId, formRef.current);
        }
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [articleId]);

  // Intercept browser and mobile back button (popstate / hashchange)
  useEffect(() => {
    // Push dummy history entry so back button can be intercepted
    window.history.pushState({ isEditor: true }, '');

    const handlePopState = (e: PopStateEvent) => {
      if (isDirtyRef.current) {
        // Prevent exiting immediately by pushing editor back into history stack
        window.history.pushState({ isEditor: true }, '');
        // Save current draft state immediately!
        if (formRef.current && hasMeaningfulContent(formRef.current)) {
          saveArticleDraft(articleId, formRef.current);
        }
        pendingNavRef.current = () => navigate('#/admin/articles');
        setShowExitModal(true);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [articleId]);

  // Auto-save draft continuously whenever form changes
  useEffect(() => {
    if (loading || saving || deleting) return;
    if (hasMeaningfulContent(form)) {
      saveArticleDraft(articleId, form);
      setLastAutoSaved(new Date().toISOString());
    }
  }, [form, articleId, loading, saving, deleting]);

  // Save draft immediately on tab switch, minimizing, or pressing home button
  useEffect(() => {
    const handleImmediateSave = () => {
      if (formRef.current && hasMeaningfulContent(formRef.current)) {
        saveArticleDraft(articleId, formRef.current);
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        handleImmediateSave();
      }
    };

    window.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handleImmediateSave);
    window.addEventListener('beforeunload', handleImmediateSave);

    return () => {
      window.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handleImmediateSave);
      window.removeEventListener('beforeunload', handleImmediateSave);
    };
  }, [articleId]);

  const attemptExit = (targetNav?: () => void) => {
    if (formRef.current && hasMeaningfulContent(formRef.current)) {
      saveArticleDraft(articleId, formRef.current);
    }
    if (isDirty) {
      pendingNavRef.current = targetNav || (() => navigate('#/admin/articles'));
      setShowExitModal(true);
    } else {
      if (targetNav) targetNav();
      else navigate('#/admin/articles');
    }
  };

  const handleStartFresh = () => {
    if (confirm('Discard draft and start a fresh article?')) {
      clearArticleDraft(articleId);
      setForm(initialForm || EMPTY_FORM);
      setShowDraftBanner(false);
      setLastAutoSaved(null);
    }
  };

  const handleDelete = async () => {
    if (!articleId) return;
    if (!confirm('Are you sure you want to permanently delete this news article?')) return;
    setDeleting(true); setError(''); setSuccess('');
    try {
      const { error: err } = await supabase.from('articles').delete().eq('id', articleId);
      if (err) throw err;
      clearArticleDraft(articleId);
      setSuccess('News article deleted successfully!');
      setTimeout(() => navigate('#/admin/articles'), 1000);
    } catch (err: unknown) {
      setError('Error while deleting: ' + ((err as any)?.message || 'Unknown error'));
      setDeleting(false);
    }
  };

  useEffect(() => {
    supabase.from('categories').select('*').order('display_order').then(({ data }) => {
      if (data) setCategories(normalizeCategories(data));
    });
  }, []);

  useEffect(() => {
    if (!articleId) {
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
        const existingDraft = loadArticleDraft(articleId);
        if (existingDraft && existingDraft.updatedAt) {
          if (existingDraft.content !== data.content || existingDraft.title !== data.title) {
            initialData.content = existingDraft.content || initialData.content;
            initialData.title = existingDraft.title || initialData.title;
            initialData.excerpt = existingDraft.excerpt || initialData.excerpt;
            if (existingDraft.image_url) initialData.image_url = existingDraft.image_url;
            setShowDraftBanner(true);
            setLastAutoSaved(existingDraft.updatedAt);
          }
        }

        setForm(initialData);
        setInitialForm(initialData);
      }
      setLoading(false);
    });
  }, [articleId]);

  const handleImageUpload = async (file: File) => {
    if (!file) return;
    setUploading(true);
    setError('');
    setUploadStatus('Optimizing image...');
    try {
      // Automatically compress and resize client-side for mobile compatibility and fast upload
      const processed = await processAndCompressImage(file, 1920, 0.85);
      setUploadStatus('Uploading...');

      const { error: uploadError } = await supabase.storage
        .from('news-images')
        .upload(processed.filename, processed.blob, {
          contentType: processed.contentType,
          upsert: true,
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('news-images')
        .getPublicUrl(processed.filename);

      setForm(prev => {
        const updated = { ...prev, image_url: urlData.publicUrl };
        saveArticleDraft(articleId, updated);
        return updated;
      });
      setLastAutoSaved(new Date().toISOString());
      setSuccess('Image uploaded and optimized successfully!');
      setTimeout(() => setSuccess(''), 4000);
    } catch (err: unknown) {
      setError('Image upload failed: ' + ((err as any)?.message || 'Unknown error'));
    } finally {
      setUploading(false);
      setUploadStatus('');
    }
  };

  const handleSave = async () => {
    if (!form.title.trim()) { setError('Title is required'); return; }
    setSaving(true); setError(''); setSuccess('');

    // Resolve any placeholder category IDs to real database UUIDs
    const resolvedCategoryIds = [...form.category_ids];
    for (let i = 0; i < resolvedCategoryIds.length; i++) {
      const catId = resolvedCategoryIds[i];
      if (catId.startsWith('cat-')) {
        const slug = catId.replace('cat-', '').replace('-id', '');
        const { data: realCat } = await supabase.from('categories').select('id').eq('slug', slug).maybeSingle();
        if (realCat) {
          resolvedCategoryIds[i] = realCat.id;
        }
      }
    }
    const validCategoryIds = resolvedCategoryIds.filter(id => !id.startsWith('cat-'));

    const userTags = form.tags.split(',').map(t => t.trim()).filter(Boolean);
    const categoryTags = resolvedCategoryIds.map(id => `cat:${id}`);
    const combinedTags = [...categoryTags, ...userTags];
    const payload = {
      title: form.title.trim(), excerpt: form.excerpt.trim() || null, content: form.content || null,
      image_url: form.image_url.trim() || null,
      category_id: validCategoryIds[0] || null,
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
        clearArticleDraft(articleId);
        setTimeout(() => navigate('#/admin/articles'), 800);
      } else {
        const { data, error: err } = await supabase.from('articles').insert(payload).select().maybeSingle();
        if (err) throw err;
        setSuccess('News article added successfully!');
        clearArticleDraft(articleId);
        setForm(EMPTY_FORM);
        setInitialForm(EMPTY_FORM); // Reset dirty state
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

      {/* Draft Restored Banner */}
      {showDraftBanner && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm animate-fade-in">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-bold text-gray-900 dark:text-white">
                  Draft Restored
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  Saved in draft
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate max-w-xl">
                Your previous progress has been restored.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
            <button
              type="button"
              onClick={() => setShowDraftBanner(false)}
              className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 bg-brand-red hover:bg-brand-red-dark text-white rounded-xl text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Continue Editing</span>
            </button>
            <button
              type="button"
              onClick={handleStartFresh}
              className="px-3 py-2 bg-white dark:bg-white/10 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 text-gray-700 dark:text-gray-300 rounded-xl text-xs font-semibold transition-all border border-gray-200 dark:border-white/10 cursor-pointer flex items-center justify-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Start Fresh</span>
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <div className={cardClass}>
            <label className={labelClass}>News Title *</label>
            <input type="text" value={form.title} onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
               placeholder="Write news title..." className={inputClass + " text-lg font-bold"} />
          </div>
          <div className={cardClass}>
            <div className="flex items-center justify-between mb-3">
              <label className={labelClass + " mb-0"}>News Content</label>
              {lastAutoSaved && (
                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800/40 animate-fade-in">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Saved in draft</span>
                </span>
              )}
            </div>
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
            {form.image_url ? (
              <div className="relative mb-3 rounded-xl overflow-hidden border border-gray-200 dark:border-white/10 group">
                <img src={form.image_url} alt="Preview" className="w-full h-44 object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <label
                    htmlFor="featured-image-file-input"
                    className="px-3 py-1.5 bg-white text-gray-900 rounded-lg text-xs font-bold cursor-pointer hover:bg-gray-100 transition-colors shadow"
                  >
                    Change Image
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setForm(prev => {
                      const updated = { ...prev, image_url: '' };
                      saveArticleDraft(articleId, updated);
                      return updated;
                    });
                  }}
                  title="Remove Image"
                  className="absolute top-2 right-2 w-8 h-8 bg-black/70 hover:bg-black/90 rounded-full flex items-center justify-center text-white transition-colors shadow-md"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : null}

            {/* Mobile-friendly native file input trigger */}
            <div className="relative">
              <input
                id="featured-image-file-input"
                type="file"
                accept="image/*"
                disabled={uploading}
                className="sr-only"
                onClick={e => {
                  (e.currentTarget as HTMLInputElement).value = '';
                }}
                onChange={e => {
                  if (e.target.files?.[0]) {
                    handleImageUpload(e.target.files[0]);
                  }
                }}
              />
              <label
                htmlFor="featured-image-file-input"
                className={`w-full flex flex-col items-center justify-center gap-2 py-5 px-4 border-2 border-dashed rounded-xl transition-all cursor-pointer text-center select-none active:scale-[0.99] ${
                  uploading
                    ? 'border-brand-red bg-brand-red/5 opacity-80 pointer-events-none'
                    : 'border-gray-300 dark:border-white/10 hover:border-brand-red hover:bg-brand-red/5 bg-gray-50/50 dark:bg-white/[0.02]'
                }`}
              >
                {uploading ? (
                  <div className="flex flex-col items-center gap-2">
                    <span className="w-6 h-6 border-2 border-gray-300 dark:border-gray-700 border-t-brand-red rounded-full animate-spin"></span>
                    <span className="text-xs font-semibold text-brand-red animate-pulse">
                      {uploadStatus || 'Uploading Image...'}
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-full bg-brand-red/10 flex items-center justify-center text-brand-red">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-sm font-bold text-gray-900 dark:text-white block">
                        {form.image_url ? 'Replace Image' : 'Tap to Upload Image'}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 block">
                        Camera or Gallery (JPG, PNG, WebP, HEIC)
                      </span>
                      <span className="text-[10px] text-green-600 dark:text-green-400 font-semibold mt-1 block">
                        Auto-compressed for mobile
                      </span>
                    </div>
                  </>
                )}
              </label>
            </div>

            <div className="mt-3">
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Or Enter Image URL</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={form.image_url}
                  onChange={e => {
                    const val = e.target.value;
                    setForm(prev => {
                      const updated = { ...prev, image_url: val };
                      saveArticleDraft(articleId, updated);
                      return updated;
                    });
                  }}
                  placeholder="https://..."
                  className={inputClass + " text-xs"}
                />
                <button
                  type="button"
                  title="Image URL"
                  className="p-2 bg-gray-100 dark:bg-white/10 rounded-xl hover:bg-gray-200 dark:hover:bg-white/20 transition-colors"
                >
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
        discardText="Save Draft & Exit"
        title="Exit News Editor?"
        message="Your news progress is saved in draft. You can continue editing it anytime."
        onStay={() => setShowExitModal(false)}
        onExit={() => {
          setShowExitModal(false);
          if (formRef.current && hasMeaningfulContent(formRef.current)) {
            saveArticleDraft(articleId, formRef.current);
          }
          if (pendingNavRef.current) {
            pendingNavRef.current();
          } else {
            navigate('#/admin/articles');
          }
        }}
        onDiscard={() => {
          if (confirm('Are you sure you want to discard this draft?')) {
            clearArticleDraft(articleId);
            setShowExitModal(false);
            if (pendingNavRef.current) {
              pendingNavRef.current();
            } else {
              navigate('#/admin/articles');
            }
          }
        }}
      />
    </div>
  );
}
