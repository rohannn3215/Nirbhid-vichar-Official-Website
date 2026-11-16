import { useState, useEffect, useRef } from 'react';
import { Search, Bell, X, Sun, Moon, Phone, ChevronRight, Clock } from 'lucide-react';
import { navigate } from '../lib/router';
import { useTheme } from '../context/ThemeContext';
import type { Category } from '../types/database';
import { normalizeCategories } from '../lib/categories';
import { supabase } from '../lib/supabase';

const DAYS_MR = ['रविवार', 'सोमवार', 'मंगळवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
const MONTHS_MR = ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून', 'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'];
function formatMarathiDate(d: Date) {
  return `${DAYS_MR[d.getDay()]}, ${d.getDate()} ${MONTHS_MR[d.getMonth()]}, ${d.getFullYear()}`;
}

interface NotificationArticle {
  id: string;
  title: string;
  published_at: string;
  is_breaking: boolean;
}

interface HeaderProps { currentSlug?: string; }

export function Header({ currentSlug }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const [categories, setCategories] = useState<Category[]>([]);
  const [today, setToday] = useState(formatMarathiDate(new Date()));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationArticle[]>([]);
  const [notifLoading, setNotifLoading] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => setToday(formatMarathiDate(new Date())), 60000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    supabase.from('categories').select('*').order('display_order').then(({ data }) => {
      if (data) setCategories(normalizeCategories(data));
    });
  }, []);

  // Close mobile menu on route change / resize
  useEffect(() => {
    if (mobileOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  // Load notifications when panel opens
  useEffect(() => {
    if (!notifOpen) return;
    setNotifLoading(true);
    supabase
      .from('articles')
      .select('id, title, published_at, is_breaking')
      .order('published_at', { ascending: false })
      .limit(8)
      .then(({ data }) => {
        if (data) setNotifications(data as NotificationArticle[]);
        setNotifLoading(false);
      });
  }, [notifOpen]);
  // Close notif on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function timeAgo(iso: string) {
    const diff = (Date.now() - new Date(iso).getTime()) / 1000;
    if (diff < 3600) return `${Math.floor(diff / 60)} मिनिटांपूर्वी`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} तासांपूर्वी`;
    return `${Math.floor(diff / 86400)} दिवसांपूर्वी`;
  }

  const navItems = [
    ...categories.map(c => ({
      label: c.name,
      slug: c.slug,
      action: () => (c.slug === 'mukhyaprastha' || c.slug === 'home') ? navigate('#/') : navigate(`#/category/${c.slug}`)
    })),
    { label: 'E-Paper', slug: 'epaper', action: () => navigate('#/epaper') },
    { label: 'Short News', slug: 'short-news', action: () => navigate('#/short-news') },
    { label: 'Poster News', slug: 'poster-news', action: () => navigate('#/poster-news') },
  ];

  return (
    <>
      <header>
        {/* ── Utility bar ── */}
        <div className="bg-white dark:bg-black border-b border-gray-100 dark:border-gray-900 py-2 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 text-xs">
            <span className="font-medium block text-gray-600 dark:text-gray-400">{today}</span>

            <div className="flex items-center gap-1 ml-auto">
              {/* Search */}
              <div className="relative hidden sm:flex items-center">
                {searchOpen ? (
                  <div className="flex items-center">
                    <input autoFocus type="text" placeholder="बातम्या शोधा..."
                      className="bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 rounded-l-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand-red w-56"
                      onBlur={() => setSearchOpen(false)} />
                    <button className="bg-brand-red text-white px-3 py-1.5 rounded-r-lg">
                      <Search className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button onClick={() => setSearchOpen(true)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <Search className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                  </button>
                )}
              </div>

              <a href="tel:9673706200" className="hidden lg:flex items-center gap-1.5 px-2 py-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors">
                <Phone className="w-3.5 h-3.5" /><span>9673706200</span>
              </a>

              {/* Notification bell */}
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => setNotifOpen(v => !v)}
                  className={`relative p-2 rounded-full transition-colors ${notifOpen ? 'bg-brand-red/10 text-brand-red' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400'}`}
                >
                  <Bell className="w-4 h-4" />
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-brand-red rounded-full animate-pulse"></span>
                </button>

                {/* Notification dropdown */}
                {notifOpen && (
                  <div className="notif-panel absolute right-0 top-full mt-2 w-80 sm:w-96 z-[200] rounded-2xl overflow-hidden shadow-2xl border border-white/30 dark:border-white/10"
                    style={{
                      background: theme === 'dark'
                        ? 'rgba(10,10,10,0.92)'
                        : 'rgba(255,255,255,0.92)',
                      backdropFilter: 'blur(24px)',
                      WebkitBackdropFilter: 'blur(24px)',
                    }}>
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-white/10">
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4 text-brand-red" />
                        <span className="font-black text-gray-900 dark:text-white text-sm">ताज्या सूचना</span>
                      </div>
                      <span className="bg-brand-red text-white text-xs font-bold px-2 py-0.5 rounded-full">नवीन</span>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifLoading ? (
                        <div className="flex items-center justify-center py-8">
                          <div className="w-6 h-6 border-2 border-brand-red/30 border-t-brand-red rounded-full animate-spin"></div>
                        </div>
                      ) : notifications.length === 0 ? (
                        <p className="text-center text-gray-400 py-8 text-sm">कोणत्याही सूचना नाहीत</p>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            onClick={() => { setNotifOpen(false); navigate(`#/article/${n.id}`); }}
                            className="w-full flex items-start gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors text-left border-b border-gray-50 dark:border-white/5 last:border-0"
                          >
                            <div className="flex-shrink-0 mt-0.5">
                              {n.is_breaking ? (
                                <span className="flex h-2 w-2 relative mt-1">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-red opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-red"></span>
                                </span>
                              ) : (
                                <span className="w-2 h-2 rounded-full bg-blue-400 mt-1 block"></span>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-gray-900 dark:text-white text-xs font-semibold line-clamp-2 leading-snug">{n.title}</p>
                              <p className="text-gray-400 text-xs mt-1 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {timeAgo(n.published_at)}
                                {n.is_breaking && <span className="ml-1 text-brand-red font-bold">• ब्रेकिंग</span>}
                              </p>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-gray-300 dark:text-gray-600 flex-shrink-0 mt-0.5" />
                          </button>
                        ))
                      )}
                    </div>
                    <div className="px-4 py-3 border-t border-gray-100 dark:border-white/10 text-center">
                      <button
                        onClick={() => { setNotifOpen(false); navigate('#/'); }}
                        className="text-brand-red text-xs font-bold hover:underline"
                      >
                        सर्व बातम्या पहा →
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                {theme === 'dark' ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-gray-500" />}
              </button>



              {/* Hamburger — mobile only */}
              <button
                className="md:hidden relative w-9 h-9 flex flex-col items-center justify-center gap-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                onClick={() => setMobileOpen(v => !v)}
                aria-label="Menu"
              >
                <span className={`block h-0.5 bg-gray-700 dark:bg-gray-300 rounded-full transition-all duration-300 ${mobileOpen ? 'w-5 rotate-45 translate-y-2' : 'w-5'}`} />
                <span className={`block h-0.5 bg-gray-700 dark:bg-gray-300 rounded-full transition-all duration-300 ${mobileOpen ? 'w-0 opacity-0' : 'w-4'}`} />
                <span className={`block h-0.5 bg-gray-700 dark:bg-gray-300 rounded-full transition-all duration-300 ${mobileOpen ? 'w-5 -rotate-45 -translate-y-2' : 'w-5'}`} />
              </button>
            </div>
          </div>
        </div>

        {/* ── Banner ── */}
        {/* Mobile banner */}
        <div
          className="w-full cursor-pointer overflow-hidden bg-black md:hidden"
          onClick={() => navigate('#/')}
        >
          <img
            src="/images/website banner.png"
            alt="निर्भीड विचार न्यूज"
            className="w-full object-cover object-center"
            style={{ maxHeight: 240 }}
          />
        </div>

        {/* Desktop banner */}
        <div
          className="w-full cursor-pointer overflow-hidden bg-black hidden md:block"
          onClick={() => navigate('#/')}
        >
          <img
            src="/images/Desktop banner.png"
            alt="निर्भीड विचार न्यूज"
            className="w-full h-auto block object-contain"
          />
        </div>

        {/* ── Sticky nav bar ── */}
        <div className="sticky top-0 z-50 bg-white/90 dark:bg-black/90 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="max-w-7xl mx-auto px-4">
            <nav className="hidden md:flex items-center gap-0.5 overflow-x-auto no-scrollbar">
              {navItems.map((item) => {
                const isHome = item.slug === 'mukhyaprastha' || item.slug === 'home';
                const isActive = (isHome && !currentSlug) || item.slug === currentSlug;
                return (
                  <button key={item.slug}
                    onClick={item.action}
                    className={`relative px-4 py-3 text-sm font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'text-brand-red'
                        : 'text-gray-700 dark:text-gray-300 hover:text-brand-red dark:hover:text-brand-red'
                    }`}>
                    {item.label}
                    {isActive && (
                      <span className="absolute bottom-1 left-2 right-2 h-0.5 bg-brand-red rounded-full" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* ── Full-screen mobile drawer ── */}
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm transition-opacity duration-300 md:hidden ${mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setMobileOpen(false)}
      />

      {/* Drawer panel */}
      <div
        className={`fixed top-0 right-0 h-full z-[100] w-72 flex flex-col transition-transform duration-300 ease-in-out md:hidden ${mobileOpen ? 'translate-x-0' : 'translate-x-full'}`}
        style={{
          background: theme === 'dark' ? 'rgba(8,8,8,0.96)' : 'rgba(255,255,255,0.97)',
          backdropFilter: 'blur(32px)',
          WebkitBackdropFilter: 'blur(32px)',
          borderLeft: theme === 'dark' ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(0,0,0,0.08)',
          boxShadow: '-24px 0 64px rgba(0,0,0,0.4)',
        }}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-gray-100 dark:border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-brand-red rounded-full animate-pulse"></span>
            <span className="font-black text-gray-900 dark:text-white text-base">निर्भीड विचार</span>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/20 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mobile search */}
        <div className="px-4 pt-4 pb-2 flex-shrink-0">
          <div className="flex items-center gap-2 bg-gray-100 dark:bg-white/5 rounded-xl px-3 py-2.5 border border-gray-200 dark:border-white/10">
            <Search className="w-4 h-4 text-gray-400" />
            <input type="text" placeholder="बातम्या शोधा..."
              className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none" />
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto px-3 py-2">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider px-3 mb-2">Categories / विभाग</p>
          {navItems.map((item, i) => {
            const isHome = item.slug === 'mukhyaprastha' || item.slug === 'home';
            const isActive = (isHome && !currentSlug) || item.slug === currentSlug;
            return (
              <button
                key={item.slug}
                onClick={() => { setMobileOpen(false); item.action(); }}
                className={`w-full flex items-center justify-between px-3 py-3 rounded-xl mb-1 text-sm font-semibold transition-all drawer-item-enter ${
                  isActive
                    ? 'bg-brand-red/10 text-brand-red border border-brand-red/20'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5'
                }`}
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <span>{item.label}</span>
                <ChevronRight className={`w-4 h-4 ${isActive ? 'text-brand-red' : 'text-gray-300 dark:text-gray-600'}`} />
              </button>
            );
          })}
        </nav>

        {/* Drawer footer */}
        <div className="px-4 py-4 border-t border-gray-100 dark:border-white/10 flex-shrink-0 space-y-3">
          <div className="flex items-center gap-3">
            <button onClick={toggleTheme}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors text-sm font-semibold">
              {theme === 'dark' ? <><Sun className="w-4 h-4 text-yellow-400" /> लाईट मोड</> : <><Moon className="w-4 h-4" /> डार्क मोड</>}
            </button>
            <a href="tel:9673706200"
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 text-sm font-semibold">
              <Phone className="w-4 h-4" /> कॉल करा
            </a>
          </div>
          <p className="text-center text-xs text-gray-400">{today}</p>
        </div>
      </div>
    </>
  );
}
