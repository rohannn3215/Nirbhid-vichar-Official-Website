/**
 * SEO & Metadata Utility Module for NirbhidVichar.com
 */

export interface SEOConfig {
  title?: string;
  description?: string;
  canonicalPath?: string;
  imageUrl?: string;
  type?: 'website' | 'article';
  author?: string;
  publishedAt?: string;
  updatedAt?: string;
  categoryName?: string;
  keywords?: string[];
  noindex?: boolean;
}

export const DEFAULT_TITLE = 'Latest Marathi News | Nirbhid Vichar';
export const DEFAULT_DESCRIPTION = 'निर्भीड विचार - महाराष्ट्रातील अग्रगण्य मराठी बातम्या वेबसाइट. ताज्या बातम्या, राजकारण, क्रीडा, मनोरंजन, खान्देश आणि बरेच काही.';
export const DEFAULT_IMAGE = 'https://nirbhidvichar.com/images/logo.png';
export const SITE_NAME = 'निर्भीड विचार';
export const BASE_URL = 'https://nirbhidvichar.com';

/**
 * Format page title according to SEO specs
 */
export function formatTitle(title?: string, pageType?: 'article' | 'category' | 'home' | 'default'): string {
  if (!title || pageType === 'home') return DEFAULT_TITLE;
  if (pageType === 'article') return `${title} | Nirbhid Vichar`;
  if (pageType === 'category') return `${title} News | Nirbhid Vichar`;
  return `${title} | Nirbhid Vichar`;
}

/**
 * Generate full canonical URL
 */
export function getCanonicalUrl(path?: string): string {
  if (!path) return `${BASE_URL}/`;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${BASE_URL}${cleanPath}`;
}

/**
 * Inject or update head meta tag
 */
export function updateMetaTag(nameOrProperty: string, content: string, isProperty = false): void {
  const attribute = isProperty ? 'property' : 'name';
  let element = document.querySelector(`meta[${attribute}="${nameOrProperty}"]`);
  
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, nameOrProperty);
    document.head.appendChild(element);
  }
  
  element.setAttribute('content', content);
}

/**
 * Inject or update link tag in head
 */
export function updateLinkTag(rel: string, href: string, type?: string): void {
  let element = document.querySelector(`link[rel="${rel}"]`);
  
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', rel);
    document.head.appendChild(element);
  }
  
  element.setAttribute('href', href);
  if (type) element.setAttribute('type', type);
}

/**
 * Inject JSON-LD Schema into DOM
 */
export function injectJsonLd(id: string, schemaObj: object): void {
  let script = document.getElementById(id) as HTMLScriptElement | null;
  
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  
  script.textContent = JSON.stringify(schemaObj, null, 2);
}

/**
 * Generate Organization & WebSite JSON-LD for Homepage
 */
export function generateHomeSchema() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'NewsMediaOrganization',
      '@id': `${BASE_URL}/#organization`,
      name: 'निर्भीड विचार',
      alternateName: ['Nirbhid Vichar', 'Nirbhid Vichar News'],
      url: BASE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${BASE_URL}/images/logo.png`,
        width: 512,
        height: 512,
      },
      sameAs: [
        'https://www.facebook.com/nirbhidvichar',
        'https://twitter.com/nirbhidvichar',
      ],
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Shirpur',
        addressRegion: 'Maharashtra',
        addressCountry: 'India',
      },
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+91-9673706200',
        contactType: 'editorial',
        availableLanguage: ['Marathi', 'English'],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${BASE_URL}/#website`,
      url: BASE_URL,
      name: 'निर्भीड विचार',
      description: DEFAULT_DESCRIPTION,
      publisher: { '@id': `${BASE_URL}/#organization` },
      inLanguage: 'mr-IN',
    },
  ];
}

/**
 * Generate NewsArticle JSON-LD Schema for Google News & Search
 */
export function generateNewsArticleSchema(article: {
  id: string;
  title: string;
  excerpt?: string | null;
  content?: string | null;
  imageUrl?: string | null;
  publishedAt: string;
  updatedAt?: string;
  author?: string | null;
  categoryName?: string;
}) {
  const articleUrl = getCanonicalUrl(`#/article/${article.id}`);
  const image = article.imageUrl || `${BASE_URL}/images/logo.png`;
  
  // Clean description text
  const cleanDescription = article.excerpt || 
    (article.content ? article.content.replace(/<[^>]*>/g, '').slice(0, 200).trim() : article.title);

  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    headline: article.title,
    description: cleanDescription,
    image: [image],
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    author: {
      '@type': 'Person',
      name: article.author || 'महेंद्रसिंह राजपूत',
      jobTitle: 'Chief Editor',
      worksFor: {
        '@type': 'Organization',
        name: SITE_NAME,
      },
    },
    publisher: {
      '@type': 'NewsMediaOrganization',
      name: SITE_NAME,
      url: BASE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${BASE_URL}/images/logo.png`,
        width: 512,
        height: 512,
      },
    },
    articleSection: article.categoryName || 'बातम्या',
    inLanguage: 'mr-IN',
  };
}

/**
 * Generate BreadcrumbList JSON-LD Schema
 */
export function generateBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${BASE_URL}${item.url.startsWith('/') ? item.url : '/' + item.url}`,
    })),
  };
}
