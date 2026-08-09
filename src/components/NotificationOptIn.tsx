import { useState, useEffect } from 'react';
import { Bell, X, Check } from 'lucide-react';
import { isPushSupported, requestPushPermission } from '../lib/pushNotifications';

export function NotificationOptIn() {
  const [show, setShow] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isPushSupported()) return;

    const dismissed = localStorage.getItem('nv_push_dismissed');
    const enabled = localStorage.getItem('nv_push_enabled');

    if (Notification.permission === 'granted') {
      setSubscribed(true);
      return;
    }

    if (!dismissed && Notification.permission !== 'denied' && !enabled) {
      const timer = setTimeout(() => setShow(true), 3500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleEnable = async () => {
    setLoading(true);
    const granted = await requestPushPermission();
    setLoading(false);

    if (granted) {
      setSubscribed(true);
      setShow(false);
      localStorage.setItem('nv_push_enabled', 'true');
    } else {
      setShow(false);
      localStorage.setItem('nv_push_dismissed', 'true');
    }
  };

  const handleDismiss = () => {
    setShow(false);
    localStorage.setItem('nv_push_dismissed', 'true');
  };

  if (!show || subscribed) return null;

  return (
    <div className="fixed bottom-5 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-40 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-brand-red/30 shadow-2xl rounded-2xl p-4 transition-all duration-300 animate-slide-up">
      <div className="flex items-start gap-3">
        <div className="p-2.5 bg-brand-red/10 text-brand-red rounded-xl shrink-0">
          <Bell className="w-5 h-5 animate-bounce" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-gray-900 dark:text-white text-sm leading-tight">
            ताज्या बातम्यांचे नोटिफिकेशन सुरू करा! 🔔
          </h4>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">
            महत्त्वाच्या घडामोडी आणि ताज्या बातम्यांचे अपडेट्स तुमच्या फोनवर मिळवा.
          </p>
          <div className="flex items-center gap-2 mt-3">
            <button
              type="button"
              onClick={handleEnable}
              disabled={loading}
              className="px-3 py-1.5 bg-brand-red hover:bg-brand-red-dark text-white text-xs font-bold rounded-lg transition-all shadow-sm active:scale-95 flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              {loading ? 'प्रक्रिया सुरू आहे...' : 'नक्की सुरू करा'}
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="px-3 py-1.5 bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 text-gray-700 dark:text-gray-300 text-xs font-medium rounded-lg transition-colors cursor-pointer"
            >
              नंतर पहा
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded-lg transition-colors"
          aria-label="बंद करा"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
