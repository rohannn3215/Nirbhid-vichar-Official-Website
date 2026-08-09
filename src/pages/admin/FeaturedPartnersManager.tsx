import { useEffect, useState, useRef, useMemo } from 'react';
import { Plus, Edit, Trash2, Upload, Phone, MapPin, Award, Check, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { FeaturedPartner } from '../../types/database';
import { UnsavedChangesModal } from '../../components/UnsavedChangesModal';

interface PartnerFormData {
  id?: string;
  business_name: string;
  category: string;
  logo: string;
  poster: string;
  tagline: string;
  description: string;
  website: string;
  phone: string;
  whatsapp: string;
  maps: string;
  priority: number;
  is_active: boolean;
}

const EMPTY_FORM: PartnerFormData = {
  business_name: '',
  category: 'Local Business',
  logo: '🏬',
  poster: '',
  tagline: '',
  description: '',
  website: '#',
  phone: '',
  whatsapp: '',
  maps: '',
  priority: 1,
  is_active: true,
};

const inputClass = "w-full px-4 py-2.5 rounded-xl bg-white/60 dark:bg-white/5 backdrop-blur-md border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red focus:border-transparent transition-all text-sm";
const labelClass = "block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5";
const cardClass = "rounded-2xl p-5 bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10";

export function FeaturedPartnersManager() {
  const [partners, setPartners] = useState<FeaturedPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [editingPartner, setEditingPartner] = useState<PartnerFormData | null>(null);
  const [initialForm, setInitialForm] = useState<PartnerFormData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showExitModal, setShowExitModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadPartners = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('featured_partners')
      .select('*')
      .order('priority', { ascending: true })
      .order('created_at', { ascending: false });

    if (data) {
      setPartners(data as FeaturedPartner[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadPartners();
  }, []);

  const isFormDirty = useMemo(() => {
    if (!editingPartner || !initialForm) return false;
    return (
      editingPartner.business_name !== initialForm.business_name ||
      editingPartner.category !== initialForm.category ||
      editingPartner.logo !== initialForm.logo ||
      editingPartner.poster !== initialForm.poster ||
      editingPartner.tagline !== initialForm.tagline ||
      editingPartner.description !== initialForm.description ||
      editingPartner.phone !== initialForm.phone ||
      editingPartner.whatsapp !== initialForm.whatsapp ||
      editingPartner.maps !== initialForm.maps ||
      editingPartner.priority !== initialForm.priority ||
      editingPartner.is_active !== initialForm.is_active
    );
  }, [editingPartner, initialForm]);

  const handleOpenAdd = () => {
    const nextPriority = partners.length > 0 ? Math.max(...partners.map(p => p.priority || 0)) + 1 : 1;
    const newForm: PartnerFormData = { ...EMPTY_FORM, priority: nextPriority };
    setEditingPartner(newForm);
    setInitialForm(newForm);
    setError('');
    setSuccess('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (partner: FeaturedPartner) => {
    const editForm: PartnerFormData = {
      id: partner.id,
      business_name: partner.business_name || '',
      category: partner.category || 'Local Business',
      logo: partner.logo || '🏢',
      poster: partner.poster || '',
      tagline: partner.tagline || '',
      description: partner.description || '',
      website: partner.website || '#',
      phone: partner.phone || '',
      whatsapp: partner.whatsapp || '',
      maps: partner.maps || '',
      priority: partner.priority || 1,
      is_active: partner.is_active ?? true,
    };
    setEditingPartner(editForm);
    setInitialForm(editForm);
    setError('');
    setSuccess('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (isFormDirty) {
      setShowExitModal(true);
    } else {
      setIsModalOpen(false);
      setEditingPartner(null);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');

    try {
      const ext = file.name.split('.').pop();
      const filename = `partner-${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from('article-images')
        .upload(filename, file, { cacheControl: '3600', upsert: true });

      if (uploadErr) throw uploadErr;

      const { data: publicUrlData } = supabase.storage
        .from('article-images')
        .getPublicUrl(filename);

      if (publicUrlData?.publicUrl) {
        setEditingPartner(prev => prev ? { ...prev, poster: publicUrlData.publicUrl } : null);
      }
    } catch (err: any) {
      setError('पिक्चर अपलोड करताना त्रुटी: ' + (err.message || 'त्रुटी'));
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!editingPartner) return;
    if (!editingPartner.business_name.trim()) {
      setError('व्यवसायाचे नाव आवश्यक आहे.');
      return;
    }
    if (!editingPartner.poster.trim()) {
      setError('जाहिरात इमेज (Poster Image) अपलोड करणे आवश्यक आहे.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    const payload = {
      business_name: editingPartner.business_name.trim(),
      category: editingPartner.category.trim() || 'Local Business',
      logo: editingPartner.logo.trim() || '🏢',
      poster: editingPartner.poster.trim(),
      tagline: editingPartner.tagline.trim() || null,
      description: editingPartner.description.trim() || null,
      website: editingPartner.website.trim() || '#',
      phone: editingPartner.phone.trim() || null,
      whatsapp: editingPartner.whatsapp.trim() || null,
      maps: editingPartner.maps.trim() || null,
      priority: Number(editingPartner.priority) || 1,
      is_active: editingPartner.is_active,
      updated_at: new Date().toISOString(),
    };

    try {
      if (editingPartner.id) {
        const { error: err } = await supabase
          .from('featured_partners')
          .update(payload)
          .eq('id', editingPartner.id);

        if (err) throw err;
        setSuccess('स्थानिक भागीदार जाहिरात अद्यतनित झाली!');
      } else {
        const { error: err } = await supabase
          .from('featured_partners')
          .insert(payload);

        if (err) throw err;
        setSuccess('नवीन स्थानिक भागीदार जाहिरात जोडली गेली!');
      }

      await loadPartners();
      setTimeout(() => {
        setIsModalOpen(false);
        setEditingPartner(null);
      }, 800);
    } catch (err: any) {
      setError('जतन करताना त्रुटी: ' + (err.message || 'त्रुटी'));
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (partner: FeaturedPartner) => {
    const nextActive = !partner.is_active;
    await supabase
      .from('featured_partners')
      .update({ is_active: nextActive })
      .eq('id', partner.id);

    setPartners(prev =>
      prev.map(p => (p.id === partner.id ? { ...p, is_active: nextActive } : p))
    );
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`"${name}" ही जाहिरात कायमस्वरूपी हटवायची आहे का?`)) return;
    setDeleting(id);
    await supabase.from('featured_partners').delete().eq('id', id);
    setPartners(prev => prev.filter(p => p.id !== id));
    setDeleting(null);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header section */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
            <Award className="w-6 h-6 text-brand-red" />
            Featured Local Partners (स्थानिक भागीदार जाहिराती)
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            वेबसाईटवरील "Trusted Local Partners" विभागातील सर्व जाहिराती, पोस्टर्स, फोन व माहिती व्यवस्थापित करा.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-5 py-2.5 bg-brand-red hover:bg-brand-red-dark text-white text-sm font-bold rounded-xl shadow-lg shadow-brand-red/20 transition-all active:scale-95 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          नवीन जाहिरात जोडा (Add New Partner Ad)
        </button>
      </div>

      {/* Main Table / Grid */}
      <div className={cardClass}>
        {loading ? (
          <div className="p-8 text-center text-gray-400">जाहिराती लोड होत आहेत...</div>
        ) : partners.length === 0 ? (
          <div className="p-12 text-center text-gray-500 dark:text-gray-400">
            <Award className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="font-bold text-base">अद्याप एकही भागीदार जाहिरात जोडलेली नाही</p>
            <button
              onClick={handleOpenAdd}
              className="mt-4 px-4 py-2 bg-brand-red text-white text-xs font-bold rounded-lg hover:bg-brand-red-dark transition-colors cursor-pointer"
            >
              पहिली जाहिरात जोडा
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200/60 dark:border-white/10 text-xs font-bold uppercase text-gray-400">
                  <th className="py-3 px-4">जाहिरात (Poster)</th>
                  <th className="py-3 px-4">व्यवसाय व श्रेणी</th>
                  <th className="py-3 px-4">टॅगलाईन</th>
                  <th className="py-3 px-4 text-center">फोन / Maps</th>
                  <th className="py-3 px-4 text-center">क्रमवार (Priority)</th>
                  <th className="py-3 px-4 text-center">स्थिती (Active)</th>
                  <th className="py-3 px-4 text-right">कृती (Actions)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-white/5 text-sm">
                {partners.map(partner => (
                  <tr key={partner.id} className="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4">
                      <div className="w-24 h-14 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800 bg-gray-100 relative">
                        <img
                          src={partner.poster}
                          alt={partner.business_name}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-1 left-1 text-xs bg-black/60 backdrop-blur-md px-1.5 py-0.5 rounded text-white font-mono">
                          {partner.logo}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <h4 className="font-bold text-gray-900 dark:text-white line-clamp-1">
                        {partner.business_name}
                      </h4>
                      <span className="inline-block text-[11px] font-semibold text-brand-red bg-brand-red/10 px-2 py-0.5 rounded mt-0.5">
                        {partner.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 max-w-xs text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                      {partner.tagline || partner.description || '-'}
                    </td>
                    <td className="py-3 px-4 text-center text-xs">
                      <div className="flex items-center justify-center gap-2">
                        {partner.phone && (
                          <span className="p-1 rounded bg-green-500/10 text-green-600" title={partner.phone}>
                            <Phone className="w-3.5 h-3.5" />
                          </span>
                        )}
                        {partner.maps && (
                          <a href={partner.maps} target="_blank" rel="noreferrer" className="p-1 rounded bg-blue-500/10 text-blue-600" title="Google Maps">
                            <MapPin className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-gray-700 dark:text-gray-300">
                      #{partner.priority}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => toggleActive(partner)}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                          partner.is_active
                            ? 'bg-green-500/10 text-green-600 dark:text-green-400 hover:bg-green-500/20'
                            : 'bg-gray-200 dark:bg-gray-800 text-gray-500 hover:bg-gray-300'
                        }`}
                      >
                        {partner.is_active ? 'सक्रिय (Active)' : 'असक्रिय (Inactive)'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(partner)}
                          className="p-2 rounded-lg hover:bg-brand-red/10 text-brand-red transition-colors cursor-pointer"
                          title="संपादित करा (Edit)"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(partner.id, partner.business_name)}
                          disabled={deleting === partner.id}
                          className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors disabled:opacity-50 cursor-pointer"
                          title="हटवा (Delete)"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && editingPartner && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-gray-900 rounded-3xl max-w-2xl w-full border border-white/20 shadow-2xl p-6 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-brand-red" />
                {editingPartner.id ? 'स्थानिक भागीदार जाहिरात संपादित करा' : 'नवीन स्थानिक भागीदार जाहिरात जोडा'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl text-xs font-semibold">
                {error}
              </div>
            )}
            {success && (
              <div className="p-3 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-xl text-xs font-semibold">
                {success}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={labelClass}>व्यवसायाचे नाव (Business Name) *</label>
                <input
                  type="text"
                  value={editingPartner.business_name}
                  onChange={e => setEditingPartner(prev => prev ? { ...prev, business_name: e.target.value } : null)}
                  placeholder="उदा. राम कोल्ड ड्रिंक्स अँड एजन्सी / नवकार ऑटो"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>श्रेणी / प्रकार (Category) *</label>
                <input
                  type="text"
                  value={editingPartner.category}
                  onChange={e => setEditingPartner(prev => prev ? { ...prev, category: e.target.value } : null)}
                  placeholder="उदा. Automobiles, Cold Drinks, Education"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>लोगो किंवा ईमोजी (Logo Icon / Emoji)</label>
                <input
                  type="text"
                  value={editingPartner.logo}
                  onChange={e => setEditingPartner(prev => prev ? { ...prev, logo: e.target.value } : null)}
                  placeholder="उदा. 🥤, 🏍️, 🎪, 🏥, 🛵"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2 space-y-2">
                <label className={labelClass}>जाहिरात इमेज पोस्टर (Ad Poster Image) *</label>
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={editingPartner.poster}
                    onChange={e => setEditingPartner(prev => prev ? { ...prev, poster: e.target.value } : null)}
                    placeholder="https://... किंवा खालील अपलोड बटण वापरा"
                    className={inputClass}
                  />
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="px-4 py-2.5 bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 text-gray-700 dark:text-gray-300 text-xs font-bold rounded-xl flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    {uploading ? 'अपलोड होत आहे...' : 'इमेज अपलोड'}
                  </button>
                </div>

                {editingPartner.poster && (
                  <div className="w-full h-32 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-gray-50 relative mt-2">
                    <img src={editingPartner.poster} alt="Preview" className="w-full h-full object-cover" />
                    <span className="absolute bottom-2 right-2 text-xs bg-black/70 text-white px-2 py-0.5 rounded font-mono">
                      Poster Preview
                    </span>
                  </div>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>टॅगलाईन / हायलाईट संदेश (Tagline)</label>
                <input
                  type="text"
                  value={editingPartner.tagline}
                  onChange={e => setEditingPartner(prev => prev ? { ...prev, tagline: e.target.value } : null)}
                  placeholder="उदा. थंडावा, ताजेपणा आणि विश्वासाचे नाव..."
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>सविस्तर माहिती (Description)</label>
                <textarea
                  rows={3}
                  value={editingPartner.description}
                  onChange={e => setEditingPartner(prev => prev ? { ...prev, description: e.target.value } : null)}
                  placeholder="जाहिरातीचे सविस्तर वर्णन, ऑफर्स, सर्व्हिसेस..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>संपर्क फोन (Phone Number)</label>
                <input
                  type="text"
                  value={editingPartner.phone}
                  onChange={e => setEditingPartner(prev => prev ? { ...prev, phone: e.target.value } : null)}
                  placeholder="+919689601111"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>व्हॉट्सॲप संपर्क (WhatsApp Number)</label>
                <input
                  type="text"
                  value={editingPartner.whatsapp}
                  onChange={e => setEditingPartner(prev => prev ? { ...prev, whatsapp: e.target.value } : null)}
                  placeholder="919689601111"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>गूगल मॅप्स ठिकाण लिंक (Google Maps Link)</label>
                <input
                  type="text"
                  value={editingPartner.maps}
                  onChange={e => setEditingPartner(prev => prev ? { ...prev, maps: e.target.value } : null)}
                  placeholder="https://maps.google.com/?q=..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>क्रमवार क्रमांक (Priority Order)</label>
                <input
                  type="number"
                  min={1}
                  value={editingPartner.priority}
                  onChange={e => setEditingPartner(prev => prev ? { ...prev, priority: parseInt(e.target.value) || 1 } : null)}
                  className={inputClass}
                />
              </div>

              <div className="flex items-center pt-6">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={editingPartner.is_active}
                    onChange={e => setEditingPartner(prev => prev ? { ...prev, is_active: e.target.checked } : null)}
                    className="w-4 h-4 text-brand-red rounded border-gray-300 focus:ring-brand-red cursor-pointer"
                  />
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                    जाहिरात वेबसाईटवर दाखवा (Active)
                  </span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
              <button
                type="button"
                onClick={handleCloseModal}
                className="px-5 py-2 bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 text-gray-700 dark:text-gray-300 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                रद्द करा
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || uploading}
                className="px-6 py-2 bg-brand-red hover:bg-brand-red-dark text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-brand-red/20 active:scale-95 disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                {saving ? 'जतन होत आहे...' : 'जाहिरात जतन करा (Save Ad)'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unsaved exit modal */}
      <UnsavedChangesModal
        isOpen={showExitModal}
        onStay={() => setShowExitModal(false)}
        onExit={() => {
          setShowExitModal(false);
          setIsModalOpen(false);
          setEditingPartner(null);
        }}
      />
    </div>
  );
}
