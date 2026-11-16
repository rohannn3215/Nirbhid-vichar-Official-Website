import { useEffect, useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Category } from '../../types/database';
import { normalizeCategories, syncCategoriesToSupabase } from '../../lib/categories';

const cardClass = "rounded-2xl bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10";
const inputClass = "w-full px-3 py-2.5 rounded-xl bg-white/60 dark:bg-white/5 backdrop-blur-md border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red text-sm transition-all";
const labelClass = "block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1";

export function CategoryManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    await syncCategoriesToSupabase();
    const { data } = await supabase.from('categories').select('*').order('display_order');
    if (data) setCategories(normalizeCategories(data));
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    if (!newName.trim() || !newSlug.trim()) return;
    const { data, error } = await supabase.from('categories')
      .insert({ name: newName.trim(), slug: newSlug.trim().toLowerCase(), display_order: categories.length }).select().maybeSingle();
    if (!error && data) {
      setCategories(prev => [...prev, data]);
      setNewName(''); setNewSlug('');
      showMessage('Category added!');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category? The articles in this category will not be affected.')) return;
    await supabase.from('categories').delete().eq('id', id);
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  const handleNameChange = (id: string, name: string) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, name } : c));
  };

  const handleSaveAll = async () => {
    await Promise.all(categories.map((cat, i) =>
      supabase.from('categories').update({ name: cat.name, display_order: i }).eq('id', cat.id)
    ));
    showMessage('All changes saved!');
  };

  const showMessage = (msg: string) => { setMessage(msg); setTimeout(() => setMessage(''), 2000); };
  const autoSlug = (name: string) => name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');

  return (
    <div className="max-w-2xl space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white">Categories</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Manage news categories and navigation tabs</p>
        </div>
        <button onClick={handleSaveAll}
          className="flex items-center gap-2 px-4 py-2 bg-brand-red text-white rounded-xl text-sm font-semibold hover:bg-brand-red-dark transition-colors shadow-lg shadow-brand-red/20">
          <Save className="w-3.5 h-3.5" /> Save All
        </button>
      </div>

      {message && <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 rounded-xl px-4 py-3 text-sm">{message}</div>}

      <div className={`${cardClass} p-5`}>
        <h3 className="font-bold text-gray-900 dark:text-white mb-3">Add New Category</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <div>
            <label className={labelClass}>Category Name</label>
            <input type="text" value={newName} onChange={e => { setNewName(e.target.value); setNewSlug(autoSlug(e.target.value)); }}
              placeholder="e.g. Education" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>URL Slug</label>
            <input type="text" value={newSlug} onChange={e => setNewSlug(e.target.value)}
              placeholder="e.g. education" className={inputClass} />
          </div>
        </div>
        <button onClick={handleAdd} disabled={!newName.trim() || !newSlug.trim()}
          className="flex items-center gap-2 px-4 py-2 bg-brand-red text-white rounded-xl text-sm font-semibold hover:bg-brand-red-dark transition-colors disabled:opacity-60">
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      <div className={`${cardClass} divide-y divide-gray-100 dark:divide-white/5`}>
        {loading ? (
          <div className="p-8 text-center text-gray-400 dark:text-gray-500">Loading...</div>
        ) : (
          categories.map((cat, i) => (
            <div key={cat.id} className="flex items-center gap-3 p-4">
              <span className="w-6 text-center text-sm font-bold text-gray-400 dark:text-gray-500">{i + 1}</span>
              <input type="text" value={cat.name} onChange={e => handleNameChange(cat.id, e.target.value)}
                className="flex-1 px-3 py-2 border border-transparent rounded-lg hover:border-gray-200 dark:hover:border-white/10 focus:outline-none focus:ring-2 focus:ring-brand-red text-sm text-gray-900 dark:text-white font-semibold transition-colors bg-transparent" />
              <span className="text-xs text-gray-400 dark:text-gray-500 font-mono bg-gray-50 dark:bg-white/5 px-2 py-1 rounded">/{cat.slug}</span>
              <button onClick={() => handleDelete(cat.id)}
                className="p-1.5 rounded-lg text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
