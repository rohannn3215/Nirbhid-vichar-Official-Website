import React from 'react';
import { getArticleUrl } from './router';

export function WhatsAppIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.012 2c-5.506 0-9.989 4.478-9.99 9.984 0 1.762.459 3.48 1.333 5.001L2 22l5.129-1.341a9.972 9.972 0 004.881 1.28h.004c5.507 0 9.99-4.478 9.991-9.985 0-2.668-1.038-5.176-2.923-7.06A9.919 9.919 0 0012.012 2zM12.016 20.31h-.003a8.31 8.31 0 01-4.237-1.164l-.304-.18-3.146.822.839-3.064-.198-.315A8.305 8.305 0 013.688 11.98c0-4.587 3.737-8.318 8.327-8.318 2.222 0 4.31.866 5.879 2.439a8.27 8.27 0 012.43 5.88c0 4.588-3.738 8.329-8.308 8.329zm4.564-6.233c-.25-.125-1.479-.728-1.708-.811-.229-.083-.396-.125-.563.125-.166.25-.646.811-.792.978-.146.166-.292.187-.542.062-.25-.125-1.056-.388-2.012-1.238-.744-.662-1.246-1.48-1.392-1.73-.146-.25-.015-.385.11-.509.112-.112.25-.292.375-.438.125-.146.166-.25.25-.416.083-.166.042-.312-.021-.437-.062-.125-.563-1.354-.771-1.854-.203-.487-.41-.421-.563-.429-.146-.007-.312-.007-.478-.007s-.437.062-.666.312c-.229.25-.875.854-.875 2.083s.895 2.417 1.02 2.583c.125.166 1.761 2.689 4.267 3.771.596.257 1.061.411 1.424.526.598.19 1.142.163 1.572.099.479-.071 1.479-.604 1.687-1.188.208-.583.208-1.083.146-1.188-.063-.105-.229-.167-.479-.292z"/>
    </svg>
  );
}

export function shareArticleToWhatsApp(article: { id: string; title: string; excerpt?: string | null }) {
  const articleUrl = getArticleUrl(article.id);
  const cleanExcerpt = article.excerpt ? article.excerpt.replace(/<[^>]*>/g, '').trim() : '';
  const message = `*${article.title}*\n\n${cleanExcerpt ? cleanExcerpt + '\n\n' : ''}संपूर्ण बातमी वाचण्यासाठी खालील लिंकवर क्लिक करा:\n${articleUrl}`;
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank');
}

export function shareShortNewsToWhatsApp(item: { id: string; headline: string; summary?: string | null }) {
  const origin = typeof window !== 'undefined' && window.location.origin ? window.location.origin : 'https://nirbhidvichar.com';
  const itemUrl = `${origin}/#/short-news?id=sn-${item.id}`;
  const cleanSummary = item.summary ? item.summary.replace(/<[^>]*>/g, '').trim() : '';
  const message = `*${item.headline}*\n\n${cleanSummary ? cleanSummary + '\n\n' : ''}वाचण्यासाठी खालील लिंकवर क्लिक करा:\n${itemUrl}`;
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank');
}

export function sharePosterNewsToWhatsApp(poster: { id: string; headline: string }) {
  const origin = typeof window !== 'undefined' && window.location.origin ? window.location.origin : 'https://nirbhidvichar.com';
  const itemUrl = `${origin}/#/poster-news?id=${poster.id}`;
  const message = `*${poster.headline}*\n\nपाहण्यासाठी खालील लिंकवर क्लिक करा:\n${itemUrl}`;
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank');
}
