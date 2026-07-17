import { useEffect } from 'react';

export function useDocumentMetadata(title: string, description?: string, canonicalPath?: string) {
  useEffect(() => {
    const baseTitle = 'निर्भीड विचार - मराठी बातम्या | Maharashtra News';
    const siteName = 'निर्भीड विचार';
    const resolvedTitle = title ? `${title} | ${siteName}` : baseTitle;

    // 1. Update Document Title
    document.title = resolvedTitle;

    // 2. Update Meta Description
    const resolvedDescription = description || 'निर्भीड विचार - महाराष्ट्रातील अग्रगण्य मराठी बातम्या वेबसाइट. ताज्या बातम्या, राजकारण, क्रीडा, मनोरंजन, खान्देश आणि बरेच काही.';
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', resolvedDescription);

    // 3. Update Open Graph Title & Description
    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', resolvedTitle);
    
    let ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', resolvedDescription);

    // 4. Update Canonical Link
    const rootUrl = 'https://nirbhidvichar.com';
    const path = canonicalPath || '';
    const canonicalUrl = `${rootUrl}${path.startsWith('/') ? path : '/' + path}`;

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    // 5. Update Open Graph URL
    let ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', canonicalUrl);
  }, [title, description, canonicalPath]);
}
