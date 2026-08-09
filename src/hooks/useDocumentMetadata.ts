import { useEffect } from 'react';
import { updateMetaTag, updateLinkTag, getCanonicalUrl, formatTitle, DEFAULT_IMAGE, BASE_URL } from '../lib/seo';

export interface MetadataOptions {
  title?: string;
  description?: string;
  canonicalPath?: string;
  imageUrl?: string;
  pageType?: 'article' | 'category' | 'home' | 'default';
  author?: string;
  publishedAt?: string;
  updatedAt?: string;
  keywords?: string[];
  noindex?: boolean;
}

export function useDocumentMetadata(
  titleOrOptions: string | MetadataOptions,
  description?: string,
  canonicalPath?: string,
  imageUrl?: string
) {
  useEffect(() => {
    let opts: MetadataOptions = {};

    if (typeof titleOrOptions === 'string') {
      opts = {
        title: titleOrOptions,
        description,
        canonicalPath,
        imageUrl,
      };
    } else {
      opts = titleOrOptions;
    }

    const resolvedTitle = formatTitle(opts.title, opts.pageType);
    const resolvedDesc = opts.description || 'निर्भीड विचार - महाराष्ट्रातील अग्रगण्य मराठी बातम्या वेबसाइट. ताज्या बातम्या, राजकारण, क्रीडा, मनोरंजन, खान्देश आणि बरेच काही.';
    
    let resolvedImage = opts.imageUrl || DEFAULT_IMAGE;
    if (resolvedImage && !resolvedImage.startsWith('http')) {
      resolvedImage = `${BASE_URL}${resolvedImage.startsWith('/') ? '' : '/'}${resolvedImage}`;
    }
    const canonicalUrl = getCanonicalUrl(opts.canonicalPath);

    // 1. Title
    document.title = resolvedTitle;

    // 2. Primary Meta Tags
    updateMetaTag('description', resolvedDesc);
    updateMetaTag('author', opts.author || 'महेंद्रसिंह राजपूत');
    updateMetaTag('language', 'Marathi');
    updateMetaTag('robots', opts.noindex ? 'noindex, nofollow' : 'index, follow');
    if (opts.keywords && opts.keywords.length > 0) {
      updateMetaTag('keywords', opts.keywords.join(', '));
    }

    // 3. Open Graph
    updateMetaTag('og:title', resolvedTitle, true);
    updateMetaTag('og:description', resolvedDesc, true);
    updateMetaTag('og:image', resolvedImage, true);
    updateMetaTag('og:url', canonicalUrl, true);
    updateMetaTag('og:type', opts.pageType === 'article' ? 'article' : 'website', true);
    updateMetaTag('og:site_name', 'निर्भीड विचार', true);
    updateMetaTag('og:locale', 'mr_IN', true);

    // 4. Twitter Cards
    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:site', '@nirbhidvichar');
    updateMetaTag('twitter:title', resolvedTitle);
    updateMetaTag('twitter:description', resolvedDesc);
    updateMetaTag('twitter:image', resolvedImage);

    // 5. Article specifics for Google News
    if (opts.publishedAt) {
      updateMetaTag('article:published_time', opts.publishedAt, true);
    }
    if (opts.updatedAt) {
      updateMetaTag('article:modified_time', opts.updatedAt, true);
    }
    if (opts.author) {
      updateMetaTag('article:author', opts.author, true);
    }

    // 6. Canonical link
    updateLinkTag('canonical', canonicalUrl);
  }, [titleOrOptions, description, canonicalPath, imageUrl]);
}
