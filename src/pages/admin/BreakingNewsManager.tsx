import { useEffect, useState } from 'react';
import { Plus, Trash2, GripVertical, ToggleLeft, ToggleRight, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { BreakingNewsItem } from '../../types/database';

const cardClass = "rounded-2xl bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10";
const inputClass = "flex-1 px-4 py-3 rounded-xl bg-white/60 dark:bg-white/5 backdrop-blur-md border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red text-sm transition-all";

export function BreakingNewsManager() {
  const [items, setItems] = useState<BreakingNewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [newText, setNewText] = useState('');
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('breaking_news').select('*').order('display_order');
    if (data) setItems(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    if (!newText.trim()) return;
    setAdding(true);
    const { data, error } = await supabase.from('breaking_news')
      .insert({ text: newText.trim(), is_active: true, display_order: items.length }).select().maybeSingle();
    if (!error && data) {
      setItems(prev => [...prev, data]);
      setNewText('');
      setMessage('Breaking News added!');
      setTimeout(() => setMessage(''), 2000);
    }
    setAdding(false);
  };

  const handleToggle = async (id: string, current: boolean) => {
    await supabase.from('breaking_news').update({ is_active: !current }).eq('id', id);
    setItems(prev => prev.map(i => i.id === id ? { ...i, is_active: !current } : i));
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this breaking news item?')) return;
    await supabase.from('breaking_news').delete().eq('id', id);
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const handleTextChange = (id: string, text: string) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, text } : i));
  };

  const handleSaveAll = async () => {
    setSaving(true);
    await Promise.all(items.map(item =>
      supabase.from('breaking_news').update({ text: item.text, is_active: item.is_active }).eq('id', item.id)
    ));
    setSaving(false);
    setMessage('All changes saved!');
    setTimeout(() => setMessage(''), 2000);
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white">Breaking News</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">वेबसाइटच्या शीर्षावर धावत्या पट्टीत दिसणाऱ्या बातम्या</p>
        </div>
        <button onClick={handleSaveAll} disabled={saving}
          className="flex items-center gap-2 px-4 py-2 bg-brand-red text-white rounded-xl text-sm font-semibold hover:bg-brand-red-dark transition-colors disabled:opacity-60 shadow-lg shadow-brand-red/20">
          {saving ? <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : <Save className="w-3.5 h-3.5" />}
          Save All
        </button>
      </div>

      {message && <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 rounded-xl px-4 py-3 text-sm">{message}</div>}

      <div className={`${cardClass} p-5`}>
        <h3 className="font-bold text-gray-900 dark:text-white mb-3">नवीन Breaking News जोडा</h3>
        <div className="flex gap-3">
          <input type="text" value={newText} onChange={e => setNewText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()} placeholder="Breaking News मराठीत टाका..." className={inputClass} />
          <button onClick={handleAdd} disabled={adding || !newText.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-brand-red text-white rounded-xl text-sm font-semibold hover:bg-brand-red-dark transition-colors disabled:opacity-60">
            <Plus className="w-4 h-4" />जोडा
          </button>
        </div>
      </div>

      <div className={`${cardClass} divide-y divide-gray-100 dark:divide-white/5`}>
        {loading ? (
          <div className="p-8 text-center text-gray-400 dark:text-gray-500">Loading...</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-gray-400 dark:text-gray-500">No breaking news available</div>
        ) : (
          items.map(item => (
            <div key={item.id} className="flex items-center gap-3 p-4">
              <GripVertical className="w-5 h-5 text-gray-300 dark:text-gray-600 flex-shrink-0 cursor-grab" />
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${item.is_active ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-700'}`}></div>
              <input type="text" value={item.text} onChange={e => handleTextChange(item.id, e.target.value)}
                className="flex-1 px-3 py-2 border border-transparent rounded-lg hover:border-gray-200 dark:hover:border-white/10 focus:outline-none focus:ring-2 focus:ring-brand-red focus:border-transparent text-sm text-gray-900 dark:text-white bg-transparent transition-colors" />
              <button onClick={() => handleToggle(item.id, item.is_active)}
                className={`p-1.5 rounded-lg transition-colors ${item.is_active ? 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20' : 'text-gray-400 dark:text-gray-600 hover:bg-gray-100 dark:hover:bg-white/10'}`}
                title={item.is_active ? 'निष्क्रिय करा' : 'सक्रिय करा'}>
                {item.is_active ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
              </button>
              <button onClick={() => handleDelete(item.id)}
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
