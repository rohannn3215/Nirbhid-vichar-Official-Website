import { useEffect, useState } from 'react';
import { FileText, Calendar, BookOpen, Download, ChevronLeft, Newspaper } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { NewspaperReader } from '../components/NewspaperReader';
import { navigate } from '../lib/router';
import type { NewsPdf } from '../types/database';
import { injectJsonLd, generateBreadcrumbSchema } from '../lib/seo';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

const MONTHS_MR = ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून', 'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'];
function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS_MR[d.getMonth()]}, ${d.getFullYear()}`;
}

export function EpaperPage() {
  useDocumentMetadata({
    title: 'साप्ताहिक E-Paper',
    description: 'निर्भीड विचार चे साप्ताहिक E-Paper डिजिटल स्वरूपात वाचा आणि PDF डाउनलोड करा.',
    canonicalPath: '#/epaper',
  });

  useEffect(() => {
    injectJsonLd(
      'breadcrumb-jsonld',
      generateBreadcrumbSchema([
        { name: 'मुख्यपृष्ठ', url: '/' },
        { name: 'साप्ताहिक E-Paper', url: '/#/epaper' },
      ])
    );
  }, []);

  const [pdfs, setPdfs] = useState<NewsPdf[]>([]);
  const [loading, setLoading] = useState(true);
  const [readerPdf, setReaderPdf] = useState<NewsPdf | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    supabase.from('news_pdfs').select('*').eq('is_active', true).order('published_date', { ascending: false })
      .then(({ data }) => { if (data) setPdfs(data); setLoading(false); });
  }, []);

  const readerPages = readerPdf
    ? (readerPdf.page_images && readerPdf.page_images.length > 0
        ? readerPdf.page_images
        : readerPdf.cover_image_url
          ? [readerPdf.cover_image_url]
          : [])
    : [];

  const readerFileUrl = readerPdf && (!readerPdf.page_images || readerPdf.page_images.length === 0) ? readerPdf.file_url : null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Back button */}
        <button onClick={() => navigate('#/')}
          className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-white font-medium mb-8 transition-colors group">
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          मुख्यपृष्ठावर जा
        </button>

        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-brand-red flex items-center justify-center shadow-lg shadow-brand-red/30">
              <Newspaper className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white">साप्ताहिक E-Paper</h1>
              <p className="text-gray-400 text-sm mt-0.5">निर्भीड विचारचे डिजिटल अंक — पृष्ठानुसार वाचा</p>
            </div>
          </div>
          <div className="mt-6 h-px bg-gradient-to-r from-brand-red via-gray-800 to-transparent"></div>
        </div>

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-gray-900 animate-pulse rounded-2xl h-80 border border-gray-800"></div>
            ))}
          </div>
        )}

        {!loading && pdfs.length === 0 && (
          <div className="text-center py-20 rounded-3xl border border-gray-800 bg-gray-900/50">
            <FileText className="w-16 h-16 text-gray-700 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-400">अजून कोणतेही E-Paper नाहीत</h3>
            <p className="text-gray-600 mt-2">Admin Panel मधून E-Paper अपलोड करा</p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {pdfs.map((pdf, idx) => {
            const pageCount = pdf.page_images?.length || 0;
            const isLatest = idx === 0;
            return (
              <div key={pdf.id}
                className={`group cursor-pointer rounded-2xl overflow-hidden border transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl
                  ${isLatest
                    ? 'border-brand-red/50 bg-gray-900 hover:shadow-brand-red/20 hover:border-brand-red'
                    : 'border-gray-800 bg-gray-900 hover:shadow-gray-900/80 hover:border-gray-600'}`}
                onClick={() => setReaderPdf(pdf)}
              >
                {/* Cover */}
                <div className="relative h-52 bg-gray-950 flex items-center justify-center overflow-hidden">
                  {pdf.cover_image_url || (pdf.page_images && pdf.page_images.length > 0) ? (
                    <img
                      loading="lazy"
                      src={pdf.cover_image_url || pdf.page_images![0]}
                      alt={pdf.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
                    />
                  ) : (
                    <div className="text-center text-gray-600">
                      <FileText className="w-16 h-16 mx-auto mb-3" />
                      <p className="font-bold text-sm px-4 text-gray-500">{pdf.title}</p>
                    </div>
                  )}

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="w-14 h-14 bg-brand-red rounded-full flex items-center justify-center shadow-lg shadow-brand-red/50">
                      <BookOpen className="w-6 h-6 text-white" />
                    </div>
                  </div>

                  {/* Latest badge */}
                  {isLatest && (
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 bg-brand-red rounded-full shadow-lg">
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                      <span className="text-white text-[10px] font-black tracking-wide">नवीनतम</span>
                    </div>
                  )}

                  {/* Page count */}
                  {pageCount > 0 && (
                    <div className="absolute top-3 right-3 px-2.5 py-1 bg-black/80 backdrop-blur-sm text-white text-[10px] font-bold rounded-full border border-white/10">
                      {pageCount} पृष्ठे
                    </div>
                  )}

                  {/* Bottom gradient */}
                  <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-gray-900 to-transparent"></div>
                </div>

                {/* Info */}
                <div className="p-4">
                  <h3 className="font-black text-white text-sm line-clamp-2 mb-1.5 leading-snug">{pdf.title}</h3>
                  {pdf.description && (
                    <p className="text-gray-500 text-xs line-clamp-2 mb-3">{pdf.description}</p>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs text-gray-500">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(pdf.published_date)}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setReaderPdf(pdf);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-red text-white text-xs font-bold rounded-lg hover:bg-brand-red-dark transition-colors shadow-sm shadow-brand-red/30"
                    >
                      <BookOpen className="w-3.5 h-3.5" />PDF वाचा
                    </button>
                  </div>
                  {pdf.file_url && (
                    <a
                      href={pdf.file_url}
                      download
                      onClick={e => e.stopPropagation()}
                      className="flex items-center gap-1.5 mt-3 text-xs text-gray-600 hover:text-brand-red transition-colors"
                    >
                      <Download className="w-3 h-3" />PDF डाउनलोड करा
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Newspaper reader */}
      {readerPdf && (
        <NewspaperReader
          title={readerPdf.title}
          pages={readerPages}
          fileUrl={readerFileUrl}
          onClose={() => setReaderPdf(null)}
        />
      )}
    </div>
  );
}
