import { supabase } from './supabase';

const DEFAULT_APP_ID = 'd29f8f2b-8a8b-4c5e-990a-112233445566';

export const ONESIGNAL_APP_ID = (import.meta.env.VITE_ONESIGNAL_APP_ID as string) || DEFAULT_APP_ID;
export const ONESIGNAL_REST_API_KEY = (import.meta.env.VITE_ONESIGNAL_REST_API_KEY as string) || '';

declare global {
  interface Window {
    OneSignalDeferred?: any[];
    OneSignal?: any;
  }
}

/**
 * Check if the current browser supports Web Push Notifications
 */
export function isPushSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator;
}

/**
 * Initialize OneSignal Web SDK
 */
export function initOneSignal(): void {
  if (!isPushSupported()) return;

  window.OneSignalDeferred = window.OneSignalDeferred || [];
  window.OneSignalDeferred.push(async (OneSignal: any) => {
    try {
      await OneSignal.init({
        appId: ONESIGNAL_APP_ID,
        safari_web_id: "web.onesignal.auto.112233445566",
        notifyButton: {
          enable: false, // We use custom localized Marathi opt-in UI
        },
        allowLocalhostAsSecureOrigin: true,
      });
    } catch (e) {
      console.warn('OneSignal initialization error:', e);
    }
  });

  // Inject OneSignal script if not already present
  if (!document.getElementById('onesignal-sdk')) {
    const script = document.createElement('script');
    script.id = 'onesignal-sdk';
    script.src = 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';
    script.defer = true;
    document.head.appendChild(script);
  }
}

/**
 * Request notification permission from the user
 */
export async function requestPushPermission(): Promise<boolean> {
  if (!isPushSupported()) return false;

  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      if (window.OneSignal) {
        await window.OneSignal.User.PushSubscription.optIn();
      }
      return true;
    }
    return false;
  } catch (e) {
    console.error('Error requesting push permission:', e);
    return false;
  }
}

export interface PushNotificationPayload {
  title: string;
  excerpt?: string;
  image_url?: string;
  articleId: string;
}

/**
 * Send a Web Push Notification for an article to all subscribed users.
 * Uses OneSignal REST API (or Edge Function if available).
 */
export async function sendPushNotification(payload: PushNotificationPayload): Promise<{ success: boolean; error?: string }> {
  if (!payload.articleId || !payload.title) {
    return { success: false, error: 'शीर्षक आणि बातमी ID आवश्यक आहे (Title and Article ID are required)' };
  }

  const siteUrl = window.location.origin;
  const targetUrl = `${siteUrl}/#/article/${payload.articleId}`;

  // Clean HTML from excerpt
  const cleanExcerpt = (payload.excerpt || payload.title).replace(/<[^>]*>/g, '').trim();

  // Try sending via Supabase Edge Function first if configured
  try {
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData?.session?.access_token;

    if (token) {
      const { data, error } = await supabase.functions.invoke('send-push-notification', {
        body: {
          articleId: payload.articleId,
          title: payload.title,
          excerpt: cleanExcerpt,
          imageUrl: payload.image_url,
          targetUrl,
        },
      });

      if (!error && data?.success) {
        return { success: true };
      }
    }
  } catch (e) {
    // Fallback to direct OneSignal REST API if API Key is set in client environment
  }

  // Fallback to direct API call if REST Key is available in environment
  if (ONESIGNAL_REST_API_KEY) {
    try {
      const response = await fetch('https://onesignal.com/api/v1/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Authorization': `Basic ${ONESIGNAL_REST_API_KEY}`,
        },
        body: JSON.stringify({
          app_id: ONESIGNAL_APP_ID,
          headings: { en: payload.title, mr: payload.title },
          contents: { en: cleanExcerpt, mr: cleanExcerpt },
          url: targetUrl,
          chrome_web_image: payload.image_url || `${siteUrl}/images/logo.png`,
          big_picture: payload.image_url || undefined,
          chrome_web_icon: `${siteUrl}/images/logo.png`,
          included_segments: ['Subscribed Users', 'All'],
        }),
      });

      if (response.ok) {
        return { success: true };
      } else {
        const errJson = await response.json().catch(() => ({}));
        return { success: false, error: errJson.errors?.[0] || 'नोटिफिकेशन पाठवता आले नाही' };
      }
    } catch (e: any) {
      return { success: false, error: e.message || 'नेटवर्क त्रुटी' };
    }
  }

  return {
    success: false,
    error: 'OneSignal REST API Key कॉन्फिगर केलेले नाही. कृपया Supabase Edge Function किंवा VITE_ONESIGNAL_REST_API_KEY सेट करा.',
  };
}
