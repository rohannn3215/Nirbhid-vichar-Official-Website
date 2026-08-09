import { useEffect } from 'react';
import { useRoute } from '../hooks/useRoute';
import { useAuth } from '../context/AuthContext';
import { navigate } from '../lib/router';

// Layouts
import { PublicLayout } from '../layouts/PublicLayout';
import { AdminLayout } from '../layouts/AdminLayout';

// Public pages
import { Home } from '../pages/Home';
import { CategoryPage } from '../pages/CategoryPage';
import { ArticlePage } from '../pages/ArticlePage';
import { EpaperPage } from '../pages/EpaperPage';
import { ShortNewsPage } from '../pages/ShortNewsPage';
import { PosterNewsPage } from '../pages/PosterNewsPage';
import { PartnersPage } from '../pages/PartnersPage';
import { AboutUsPage, ContactUsPage, PrivacyPolicyPage, TermsConditionsPage, DisclaimerPage, CookiePolicyPage } from '../pages/StaticPages';

// Auth
import { AdminLogin } from '../pages/AdminLogin';

// Admin pages
import { Dashboard } from '../pages/admin/Dashboard';
import { ArticleList } from '../pages/admin/ArticleList';
import { ArticleEditor } from '../pages/admin/ArticleEditor';
import { PDFManager } from '../pages/admin/PDFManager';
import { CategoryManager } from '../pages/admin/CategoryManager';
import { ShortNewsManager } from '../pages/admin/ShortNewsManager';
import { PosterNewsManager } from '../pages/admin/PosterNewsManager';
import { FeaturedPartnersManager } from '../pages/admin/FeaturedPartnersManager';

const ADMIN_PAGES = [
  'admin-dashboard',
  'admin-articles',
  'admin-article-new',
  'admin-article-edit',
  'admin-short-news',
  'admin-poster-news',
  'admin-partners',
  'admin-pdfs',
  'admin-categories',
] as const;

type AdminPage = typeof ADMIN_PAGES[number];

function isAdminPage(page: string): page is AdminPage {
  return ADMIN_PAGES.includes(page as AdminPage);
}

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-brand-red/30 border-t-brand-red rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-white/60 text-sm">लोड होत आहे...</p>
      </div>
    </div>
  );
}

function AdminPages() {
  const route = useRoute();

  if (route.page === 'admin-dashboard')    return <Dashboard />;
  if (route.page === 'admin-articles')     return <ArticleList />;
  if (route.page === 'admin-article-new')  return <ArticleEditor />;
  if (route.page === 'admin-article-edit') return <ArticleEditor articleId={route.id} />;
  if (route.page === 'admin-short-news')   return <ShortNewsManager />;
  if (route.page === 'admin-poster-news')  return <PosterNewsManager />;
  if (route.page === 'admin-partners')     return <FeaturedPartnersManager />;
  if (route.page === 'admin-pdfs')         return <PDFManager />;
  if (route.page === 'admin-categories')   return <CategoryManager />;
  return <Dashboard />;
}

function PublicPages() {
  const route = useRoute();

  if (route.page === 'category')    return <CategoryPage slug={route.slug} />;
  if (route.page === 'article')     return <ArticlePage id={route.id} />;
  if (route.page === 'epaper')      return <EpaperPage />;
  if (route.page === 'short-news')  return <ShortNewsPage />;
  if (route.page === 'poster-news') return <PosterNewsPage />;
  if (route.page === 'partners')    return <PartnersPage />;
  if (route.page === 'about-us')         return <AboutUsPage />;
  if (route.page === 'contact-us')       return <ContactUsPage />;
  if (route.page === 'privacy-policy')   return <PrivacyPolicyPage />;
  if (route.page === 'terms-conditions') return <TermsConditionsPage />;
  if (route.page === 'disclaimer')       return <DisclaimerPage />;
  if (route.page === 'cookie-policy')     return <CookiePolicyPage />;
  return <Home />;
}

export function Router() {
  const route = useRoute();
  const { session, loading, isAuthorized } = useAuth();

  useEffect(() => {
    if (loading) return;
    // Redirect to login if hitting admin page without an authorized session
    if (isAdminPage(route.page) && (!session || !isAuthorized)) {
      navigate('#/admin/login');
      return;
    }
    // Redirect to dashboard if already authorized and on login page
    if (route.page === 'admin-login' && session && isAuthorized) {
      navigate('#/admin');
    }
  }, [route.page, session, isAuthorized, loading]);

  if (loading) return <LoadingScreen />;

  if (route.page === 'admin-login') {
    if (session && isAuthorized) return <LoadingScreen />;
    return <AdminLogin />;
  }

  if (isAdminPage(route.page)) {
    if (!session || !isAuthorized) return <LoadingScreen />;
    return (
      <AdminLayout route={route}>
        <AdminPages />
      </AdminLayout>
    );
  }

  if (route.page === 'short-news' || route.page === 'poster-news' || route.page === 'partners') {
    return <PublicPages />;
  }

  const activeSlug = route.page === 'category' ? route.slug : route.page === 'epaper' ? 'epaper' : undefined;
  return (
    <PublicLayout activeSlug={activeSlug}>
      <PublicPages />
    </PublicLayout>
  );
}
