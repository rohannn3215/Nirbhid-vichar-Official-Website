export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          display_order: number;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['categories']['Row'], 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Database['public']['Tables']['categories']['Insert']>;
      };
      articles: {
        Row: {
          id: string;
          title: string;
          excerpt: string | null;
          content: string | null;
          image_url: string | null;
          category_id: string | null;
          category_ids: string[] | null;
          is_featured: boolean;
          is_breaking: boolean;
          published_at: string;
          views: number;
          author: string | null;
          tags: string[] | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['articles']['Row'], 'id' | 'created_at' | 'updated_at' | 'views'> & { id?: string; created_at?: string; updated_at?: string; views?: number };
        Update: Partial<Database['public']['Tables']['articles']['Insert']>;
      };
      breaking_news: {
        Row: {
          id: string;
          text: string;
          is_active: boolean;
          display_order: number;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['breaking_news']['Row'], 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Database['public']['Tables']['breaking_news']['Insert']>;
      };
      news_pdfs: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          file_url: string;
          cover_image_url: string | null;
          page_images: string[] | null;
          published_date: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['news_pdfs']['Row'], 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Database['public']['Tables']['news_pdfs']['Insert']>;
      };
      short_news: {
        Row: {
          id: string;
          headline: string;
          summary: string;
          image_url: string | null;
          source: string | null;
          is_active: boolean;
          display_order: number;
          views: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['short_news']['Row'], 'id' | 'created_at' | 'updated_at' | 'views'> & { id?: string; created_at?: string; updated_at?: string; views?: number };
        Update: Partial<Database['public']['Tables']['short_news']['Insert']>;
      };
      poster_news: {
        Row: {
          id: string;
          image_url: string;
          headline: string;
          summary: string | null;
          is_active: boolean;
          display_order: number;
          views: number;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['poster_news']['Row'], 'id' | 'created_at' | 'views'> & { id?: string; created_at?: string; views?: number };
        Update: Partial<Database['public']['Tables']['poster_news']['Insert']>;
      };
      featured_partners: {
        Row: {
          id: string;
          business_name: string;
          category: string;
          logo: string;
          poster: string;
          tagline: string | null;
          description: string | null;
          website: string | null;
          phone: string | null;
          whatsapp: string | null;
          maps: string | null;
          priority: number;
          start_date: string | null;
          end_date: string | null;
          is_active: boolean;
          click_count: number;
          view_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['featured_partners']['Row'], 'id' | 'created_at' | 'updated_at' | 'click_count' | 'view_count'> & { id?: string; created_at?: string; updated_at?: string; click_count?: number; view_count?: number };
        Update: Partial<Database['public']['Tables']['featured_partners']['Insert']>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}

export type Category = Database['public']['Tables']['categories']['Row'];
export type Article = Database['public']['Tables']['articles']['Row'];
export type BreakingNewsItem = Database['public']['Tables']['breaking_news']['Row'];
export type NewsPdf = Database['public']['Tables']['news_pdfs']['Row'];

export type ArticleWithCategory = Article & { categories: Category | null };
export type PosterNewsItem = Database['public']['Tables']['poster_news']['Row'];
export type FeaturedPartner = Database['public']['Tables']['featured_partners']['Row'];
