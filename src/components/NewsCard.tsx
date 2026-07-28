import { Clock, Eye } from 'lucide-react';
import { navigate } from '../lib/router';
import type { ArticleWithCategory } from '../types/database';

const MONTHS_MR = ['जाने', 'फेब्रु', 'मार्च', 'एप्रि', 'मे', 'जून', 'जुलै', 'ऑग', 'सप्टे', 'ऑक्टो', 'नोव्हे', 'डिसे'];

function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS_MR[d.getMonth()]}, ${d.getFullYear()}`;
}

interface NewsCardProps {
  article: ArticleWithCategory;
  variant?: 'horizontal' | 'vertical' | 'featured' | 'compact';
}

export function NewsCard({ article, variant = 'vertical' }: NewsCardProps) {
  const goToArticle = () => navigate(`#/article/${article.id}`);

  if (variant === 'featured') {
    return (
      <div className="relative group cursor-pointer overflow-hidden h-full" onClick={goToArticle}>
        <img
          loading="eager"
          fetchPriority="high"
          width={800}
          height={460}
          src={article.image_url || 'https://images.pexels.com/photos/1550336/pexels-photo-1550336.jpeg?auto=compress&cs=tinysrgb&w=800'}
          alt={article.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          style={{ minHeight: 300 }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end p-4 sm:p-6">
          {article.categories && (
            <span className="inline-block px-3 py-1 bg-brand-red text-white text-xs font-bold rounded mb-3 self-start backdrop-blur-md">
              {article.categories.name}
            </span>
          )}
          <h2 className="text-white text-xl sm:text-2xl md:text-3xl font-black leading-tight mb-3 drop-shadow-lg">
            {article.title}
          </h2>
          {article.excerpt && <p className="text-gray-300 text-sm line-clamp-2 mb-3">{article.excerpt}</p>}
          <div className="flex items-center gap-4 text-gray-400 text-xs">
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDate(article.published_at)}</span>
            <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{article.views} Views</span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'horizontal') {
    return (
      <div
        className="group cursor-pointer flex gap-3 p-3 rounded-xl
          bg-white/60 dark:bg-white/5 backdrop-blur-md
          border border-white/40 dark:border-white/10
          hover:bg-white/80 dark:hover:bg-white/10
          hover:border-brand-red/30 dark:hover:border-brand-red/40
          hover:shadow-lg hover:shadow-brand-red/10
          transition-all duration-300"
        onClick={goToArticle}
      >
        <img
          loading="lazy"
          width={96}
          height={80}
          src={article.image_url || 'https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=200'}
          alt={article.title}
          className="w-24 h-20 object-cover rounded-lg flex-shrink-0 group-hover:opacity-90 transition-opacity"
        />
        <div className="flex flex-col justify-between flex-1 min-w-0">
          <h4 className="font-bold text-gray-900 dark:text-white text-sm leading-snug line-clamp-3 group-hover:text-brand-red transition-colors">
            {article.title}
          </h4>
          <span className="text-xs text-gray-400 flex items-center gap-1 mt-1">
            <Clock className="w-3 h-3" />{formatDate(article.published_at)}
          </span>
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div
        className="group cursor-pointer flex items-start gap-3 py-3 border-b border-gray-100 dark:border-gray-800 last:border-0"
        onClick={goToArticle}
      >
        <span className="flex-shrink-0 w-1 h-12 bg-brand-red rounded-full mt-1"></span>
        <div>
          <h4 className="font-semibold text-gray-900 dark:text-white text-sm line-clamp-2 group-hover:text-brand-red transition-colors leading-snug">{article.title}</h4>
          <span className="text-xs text-gray-400">{formatDate(article.published_at)}</span>
        </div>
      </div>
    );
  }

  // Default: vertical glassmorphism card
  return (
    <div
      className="group cursor-pointer rounded-2xl overflow-hidden
        bg-white/60 dark:bg-white/5 backdrop-blur-md
        border border-white/40 dark:border-white/10
        hover:bg-white/80 dark:hover:bg-white/10
        hover:border-brand-red/30 dark:hover:border-brand-red/40
        hover:shadow-xl hover:shadow-brand-red/10
        hover:-translate-y-1
        transition-all duration-300"
      onClick={goToArticle}
    >
      <div className="relative overflow-hidden">
        <img
          loading="lazy"
          width={400}
          height={192}
          src={article.image_url || 'https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=400'}
          alt={article.title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        {article.is_breaking && (
          <span className="absolute top-2 left-2 px-2 py-0.5 bg-brand-red text-white text-xs font-bold rounded backdrop-blur-md">
            ब्रेकिंग
          </span>
        )}
        {article.categories && (
          <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/70 text-white text-xs font-medium rounded backdrop-blur-md">
            {article.categories.name}
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-bold text-gray-900 dark:text-white text-base leading-snug line-clamp-2 group-hover:text-brand-red transition-colors mb-2">
          {article.title}
        </h3>
        {article.excerpt && (
          <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2 mb-3">{article.excerpt}</p>
        )}
        <div className="flex items-center gap-3 text-xs text-gray-400">
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDate(article.published_at)}</span>
          <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{article.views} Views</span>
        </div>
      </div>
    </div>
  );
}
