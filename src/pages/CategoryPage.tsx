import { useEffect, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { NewsCard } from '../components/NewsCard';
import { navigate } from '../lib/router';
import type { ArticleWithCategory, Category } from '../types/database';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';
import { injectJsonLd, generateBreadcrumbSchema } from '../lib/seo';
import { getCategoryDisplayName } from '../lib/categories';

interface CategoryPageProps {
  slug: string;
}

export function CategoryPage({ slug }: CategoryPageProps) {
  const [category, setCategory] = useState<Category | null>(null);
  const [articles, setArticles] = useState<ArticleWithCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const displayName = getCategoryDisplayName(category?.name || slug);

  useDocumentMetadata({
    title: `${displayName} News`,
    description: `${displayName} विभागात ताज्या व महत्त्वाच्या मराठी बातम्या. निर्भीड विचार वरील राजकारण, समाजकारण व खान्देशच्या अपडेट्स.`,
    canonicalPath: `#/category/${slug}`,
    pageType: 'category',
  });

  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const PAGE_SIZE = 12;

  useEffect(() => {
    window.scrollTo(0, 0);
    setArticles([]);
    setPage(0);
    setHasMore(true);
    setLoading(true);

    supabase
      .from('categories')
      .select('*')
      .eq('slug', slug)
      .maybeSingle()
      .then(({ data }) => {
        const catData: Category = data || {
          id: `cat-${slug}-id`,
          name: getCategoryDisplayName(slug),
          slug: slug,
          display_order: 99,
          created_at: new Date().toISOString(),
        };

        setCategory(catData);

        // Inject CollectionPage Schema
        injectJsonLd('category-jsonld', {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `${catData.name} News`,
          description: `${catData.name} बातम्या | निर्भीड विचार`,
          url: `https://nirbhidvichar.com/#/category/${slug}`,
          isPartOf: {
            '@type': 'WebSite',
            name: 'निर्भीड विचार',
            url: 'https://nirbhidvichar.com',
          },
        });

        // Inject Breadcrumb Schema
        injectJsonLd(
          'breadcrumb-jsonld',
          generateBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: `${getCategoryDisplayName(catData.name)} News`, url: `/#/category/${slug}` },
          ])
        );
      });

    loadArticles(slug, 0);
  }, [slug]);

  const loadArticles = async (catSlug: string, pageNum: number) => {
    setLoading(true);
    const catRes = await supabase
      .from('categories')
      .select('id')
      .eq('slug', catSlug)
      .maybeSingle();

    const catId = catRes.data?.id;

    if (!catId) {
      // Fallback search by tag or title if category row isn't in DB yet
      const { data } = await supabase
        .from('articles')
        .select('*, categories(*)')
        .or(`tags.cs.{"cat:cat-${catSlug}-id"},tags.ilike.%${catSlug}%,title.ilike.%${catSlug}%`)
        .order('published_at', { ascending: false })
        .range(pageNum * PAGE_SIZE, (pageNum + 1) * PAGE_SIZE - 1);

      if (data) {
        setArticles(prev => (pageNum === 0 ? (data as ArticleWithCategory[]) : [...prev, ...(data as ArticleWithCategory[])]));
        if (data.length < PAGE_SIZE) setHasMore(false);
      }
      setLoading(false);
      return;
    }

    const { data } = await supabase
      .from('articles')
      .select('*, categories(*)')
      .or(`category_id.eq.${catId},tags.cs.{"cat:${catId}"}`)
      .order('published_at', { ascending: false })
      .range(pageNum * PAGE_SIZE, (pageNum + 1) * PAGE_SIZE - 1);

    if (data) {
      setArticles(prev => (pageNum === 0 ? (data as ArticleWithCategory[]) : [...prev, ...(data as ArticleWithCategory[])]));
      if (data.length < PAGE_SIZE) setHasMore(false);
    }
    setLoading(false);
  };

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    loadArticles(slug, next);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="mb-4">
        <ol className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          <li>
            <button onClick={() => navigate('#/')} className="hover:text-brand-red transition-colors">
              Home
            </button>
          </li>
          <li>/</li>
          <li className="font-semibold text-gray-800 dark:text-gray-200">
            {displayName} News
          </li>
        </ol>
      </nav>

      {/* Back button */}
      <button
        onClick={() => navigate('#/')}
        className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-medium mb-4 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />Back to Home
      </button>

      {/* Category header */}
      <header className="mb-8 pb-4 border-b-2 border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <span className="w-1 h-8 bg-brand-red rounded-full"></span>
          <div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white">
              {displayName} News
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
              {articles.length} news available
            </p>
          </div>
        </div>
      </header>

      {/* Loading state */}
      {loading && articles.length === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="bg-gray-200 dark:bg-gray-800 animate-pulse rounded-lg h-72"></div>
          ))}
        </div>
      )}

      {/* Articles grid */}
      {articles.length > 0 && (
        <main className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {articles.map(article => (
            <NewsCard key={article.id} article={article} variant="vertical" />
          ))}
        </main>
      )}

      {/* Empty state */}
      {!loading && articles.length === 0 && (
        <div className="text-center py-16 bg-white dark:bg-gray-900 rounded-lg border border-gray-100 dark:border-gray-800">
          <p className="text-gray-400 dark:text-gray-500 text-lg">या विभागात अजून बातम्या नाहीत</p>
        </div>
      )}

      {/* Load more */}
      {hasMore && articles.length > 0 && (
        <div className="text-center mt-8">
          <button
            onClick={loadMore}
            disabled={loading}
            className="px-8 py-3 bg-brand-red text-white rounded-lg font-semibold hover:bg-brand-red-dark transition-colors disabled:opacity-50"
          >
            {loading ? 'लोड होत आहे...' : 'आणखी पहा'}
          </button>
        </div>
      )}
    </div>
  );
}
