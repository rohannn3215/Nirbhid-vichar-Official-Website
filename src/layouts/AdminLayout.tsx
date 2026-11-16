import { useState, useEffect } from 'react';
import {
  LayoutDashboard, FileText,
  Tag, LogOut, Menu, X, ExternalLink, ChevronRight, Sun, Moon, Zap, Image, Plus, Award
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { navigate } from '../lib/router';
import { Logo } from '../components/Logo';
import { useTheme } from '../context/ThemeContext';
import type { Route } from '../lib/router';
import { loadArticleDraft } from '../lib/articleDraft';
import { syncCategoriesToSupabase } from '../lib/categories';

function PdfIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );
}

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard',         hash: '#/admin',              pages: ['admin-dashboard'] as Route['page'][] },
  { icon: FileText,        label: 'Articles',          hash: '#/admin/articles',     pages: ['admin-articles', 'admin-article-new', 'admin-article-edit'] as Route['page'][] },
  { icon: Zap,             label: 'Short News',        hash: '#/admin/short-news',   pages: ['admin-short-news'] as Route['page'][] },
  { icon: Image,           label: 'Poster News',       hash: '#/admin/poster-news',  pages: ['admin-poster-news'] as Route['page'][] },
  { icon: Award,           label: 'Featured Partners', hash: '#/admin/partners',     pages: ['admin-partners'] as Route['page'][] },
  { icon: PdfIcon,         label: 'E-Paper PDF',       hash: '#/admin/pdfs',         pages: ['admin-pdfs'] as Route['page'][] },
  { icon: Tag,             label: 'Categories',        hash: '#/admin/categories',   pages: ['admin-categories'] as Route['page'][] },
];

const PAGE_LABELS: Partial<Record<Route['page'], string>> = {
  'admin-dashboard':    'Dashboard',
  'admin-articles':     'Articles',
  'admin-article-new':  'Upload News',
  'admin-article-edit': 'Edit News',
  'admin-short-news':   'Short News',
  'admin-poster-news':  'Poster News',
  'admin-partners':     'Featured Partners',
  'admin-pdfs':         'E-Paper PDF',
  'admin-categories':   'Categories',
};

interface AdminLayoutProps {
  children: React.ReactNode;
  route: Route;
}

export function AdminLayout({ children, route }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const [hasDraft, setHasDraft] = useState(() => !!loadArticleDraft());

  useEffect(() => {
    syncCategoriesToSupabase();
  }, []);

  useEffect(() => {
    const checkDraft = () => setHasDraft(!!loadArticleDraft());
    window.addEventListener('article_draft_updated', checkDraft);
    window.addEventListener('storage', checkDraft);
    window.addEventListener('focus', checkDraft);
    return () => {
      window.removeEventListener('article_draft_updated', checkDraft);
      window.removeEventListener('storage', checkDraft);
      window.removeEventListener('focus', checkDraft);
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('#/');
  };

  const isActive = (pages: Route['page'][]) => pages.includes(route.page);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-black flex transition-colors duration-300">
      {/* Ambient background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-red/10 dark:bg-brand-red/20 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 -right-40 w-96 h-96 bg-gray-500/10 dark:bg-gray-700/20 rounded-full blur-3xl"></div>
      </div>

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-64
          bg-white/70 dark:bg-white/5 backdrop-blur-xl
          border-r border-white/40 dark:border-white/10
          transform transition-transform duration-300
          lg:translate-x-0 lg:static lg:flex-shrink-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex flex-col h-full relative">
          {/* Brand */}
          <div className="p-5 border-b border-gray-200/50 dark:border-white/10">
            <Logo size="sm" />
            <p className="text-gray-500 dark:text-gray-400 text-xs mt-2 font-medium">Admin Panel</p>
          </div>

          {/* New article CTA */}
          <button
            onClick={() => { navigate('#/admin/articles/new'); setSidebarOpen(false); }}
            className={`mx-4 mt-4 mb-3 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-black transition-all cursor-pointer ${
              hasDraft
                ? 'bg-gradient-to-r from-amber-600 to-brand-red text-white shadow-lg shadow-amber-600/30 ring-2 ring-amber-400/40 hover:opacity-95 animate-pulse'
                : 'bg-brand-red text-white shadow-lg shadow-brand-red/30 hover:bg-brand-red-dark'
            }`}
          >
            <Plus className="w-5 h-5" />
            <span>{hasDraft ? 'Continue Draft' : 'Upload News'}</span>
          </button>

          {/* Nav */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.pages);
              return (
                <button
                  key={item.hash}
                  onClick={() => { navigate(item.hash); setSidebarOpen(false); }}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold
                    transition-all text-left
                    ${active
                      ? 'bg-brand-red text-white shadow-lg shadow-brand-red/30'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-white/60 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white'
                    }
                  `}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {active && <ChevronRight className="w-4 h-4" />}
                </button>
              );
            })}
          </nav>

          {/* Footer actions */}
          <div className="p-4 border-t border-gray-200/50 dark:border-white/10 space-y-1">
            <button
              onClick={() => navigate('#/')}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/10 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              Go to Website
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-red-500 hover:text-white hover:bg-brand-red transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Top bar */}
        <header className="
          bg-white/60 dark:bg-white/5 backdrop-blur-xl
          border-b border-white/40 dark:border-white/10
          px-4 py-3 flex items-center gap-3 sticky top-0 z-30"
        >
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X className="w-5 h-5 text-gray-700 dark:text-gray-300" /> : <Menu className="w-5 h-5 text-gray-700 dark:text-gray-300" />}
          </button>
          <h1 className="font-black text-gray-900 dark:text-white text-lg flex-1">
            {PAGE_LABELS[route.page] ?? 'Admin Panel'}
          </h1>

          {/* Go to Dashboard button */}
          {route.page !== 'admin-dashboard' && (
            <button
              onClick={() => navigate('#/admin')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-brand-red text-white hover:bg-brand-red-dark transition-all shadow-sm cursor-pointer mr-1"
              title="Go to Dashboard"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
          )}

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full bg-white/50 dark:bg-white/10 hover:bg-white/80 dark:hover:bg-white/20 transition-colors"
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-gray-600" />}
          </button>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
