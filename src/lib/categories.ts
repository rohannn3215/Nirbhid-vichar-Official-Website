import type { Category } from '../types/database';
import { supabase } from './supabase';

/**
 * Canonical category name mappings requested:
 * Mukhprusth -> Home
 * Mukhya Batmya -> Top Headlines
 * Rajkaaran -> Politics
 * Education -> Education
 * Sampadakiya -> Sampadakiya
 * Gunhegaari -> Crime
 * Saptahik -> Weekly
 * Vyavsaay -> Removed
 */
export const CATEGORY_DISPLAY_NAMES: Record<string, string> = {
  // Marathi names
  'मुख्यपृष्ठ': 'Home',
  'मुख्य बातम्या': 'Top Headlines',
  'राजकारण': 'Politics',
  'शिक्षण': 'Education',
  'क्रीडा': 'Sports',
  'खेळ': 'Sports',
  'संपादकीय': 'Sampadakiya',
  'गुन्हेगारी': 'Crime',
  'साप्ताहिक': 'Weekly',

  // Slugs
  'mukhyaprastha': 'Home',
  'home': 'Home',
  'mukhy-batamya': 'Top Headlines',
  'top-headlines': 'Top Headlines',
  'rajkaran': 'Politics',
  'politics': 'Politics',
  'education': 'Education',
  'sports': 'Sports',
  'krida': 'Sports',
  'sampadkiya': 'Sampadakiya',
  'sampadakiya': 'Sampadakiya',
  'gunhegari': 'Crime',
  'crime': 'Crime',
  'saptahik': 'Weekly',
  'weekly': 'Weekly',
};

/**
 * Returns the English display name for a category name or slug.
 */
export function getCategoryDisplayName(nameOrSlug?: string | null): string {
  if (!nameOrSlug) return '';
  const trimmed = nameOrSlug.trim();
  const lower = trimmed.toLowerCase();

  if (CATEGORY_DISPLAY_NAMES[trimmed] !== undefined) {
    return CATEGORY_DISPLAY_NAMES[trimmed];
  }
  if (CATEGORY_DISPLAY_NAMES[lower] !== undefined) {
    return CATEGORY_DISPLAY_NAMES[lower];
  }
  return trimmed;
}

/**
 * Order priority for navigation and display
 */
const CANONICAL_ORDER: Record<string, number> = {
  'mukhyaprastha': 0,
  'home': 0,
  'mukhy-batamya': 1,
  'top-headlines': 1,
  'rajkaran': 2,
  'politics': 2,
  'education': 3,
  'sports': 4,
  'krida': 4,
  'sampadkiya': 5,
  'sampadakiya': 5,
  'gunhegari': 6,
  'crime': 6,
  'saptahik': 7,
  'weekly': 7,
};

/**
 * Normalizes categories fetched from Supabase:
 * - Translates names to English (Home, Top Headlines, Politics, Education, Sports, etc.)
 * - Removes 'vyavsay' / 'व्यवसाय'
 * - Injects 'Education' and 'Sports' if not present in the list
 * - Sorts by canonical display order
 */
export function normalizeCategories(categories: Category[]): Category[] {
  // 1. Filter out vyavsay / व्यवसाय
  const filtered = (categories || []).filter(c => {
    const slug = (c.slug || '').toLowerCase();
    const name = (c.name || '').trim();
    return slug !== 'vyavsay' && slug !== 'business' && name !== 'व्यवसाय';
  });

  // 2. Map existing categories to English display names
  const updated: Category[] = filtered.map(c => {
    const englishName = getCategoryDisplayName(c.slug) || getCategoryDisplayName(c.name) || c.name;
    return {
      ...c,
      name: englishName,
      display_order: CANONICAL_ORDER[c.slug] ?? c.display_order ?? 99,
    };
  });

  // 3. Ensure 'Education' category is included
  const hasEducation = updated.some(c => c.slug === 'education' || c.name.toLowerCase() === 'education');
  if (!hasEducation) {
    updated.push({
      id: 'cat-education-id',
      name: 'Education',
      slug: 'education',
      display_order: 3,
      created_at: new Date().toISOString(),
    });
  }

  // 4. Ensure 'Sports' category is included
  const hasSports = updated.some(c => c.slug === 'sports' || c.name.toLowerCase() === 'sports' || c.slug === 'krida');
  if (!hasSports) {
    updated.push({
      id: 'cat-sports-id',
      name: 'Sports',
      slug: 'sports',
      display_order: 4,
      created_at: new Date().toISOString(),
    });
  }

  // 5. Sort according to display_order
  updated.sort((a, b) => {
    const orderA = CANONICAL_ORDER[a.slug] ?? a.display_order ?? 99;
    const orderB = CANONICAL_ORDER[b.slug] ?? b.display_order ?? 99;
    return orderA - orderB;
  });

  return updated;
}

/**
 * Syncs canonical categories directly to Supabase when an authorized admin session is active.
 * - Deletes 'vyavsay'
 * - Inserts 'Education' if missing
 * - Inserts 'Sports' if missing
 * - Updates existing Marathi names to English in the database
 */
export async function syncCategoriesToSupabase(): Promise<void> {
  try {
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData?.session) return; // Only run if authenticated admin

    const { data: existingCats } = await supabase.from('categories').select('*');
    if (!existingCats) return;

    // 1. Remove vyavsay if present in DB
    const vyavsay = existingCats.find(c => c.slug === 'vyavsay' || c.name === 'व्यवसाय');
    if (vyavsay) {
      await supabase.from('categories').delete().eq('id', vyavsay.id);
    }

    // 2. Insert Education if missing in DB
    const education = existingCats.find(c => c.slug === 'education');
    if (!education) {
      await supabase.from('categories').insert({
        name: 'Education',
        slug: 'education',
        display_order: 3,
      });
    }

    // 3. Insert Sports if missing in DB
    const sports = existingCats.find(c => c.slug === 'sports' || c.slug === 'krida');
    if (!sports) {
      await supabase.from('categories').insert({
        name: 'Sports',
        slug: 'sports',
        display_order: 4,
      });
    }

    // 4. Update existing category names and display orders in DB to English
    const updates: { slug: string; name: string; display_order: number }[] = [
      { slug: 'mukhyaprastha', name: 'Home', display_order: 0 },
      { slug: 'mukhy-batamya', name: 'Top Headlines', display_order: 1 },
      { slug: 'rajkaran', name: 'Politics', display_order: 2 },
      { slug: 'education', name: 'Education', display_order: 3 },
      { slug: 'sports', name: 'Sports', display_order: 4 },
      { slug: 'sampadkiya', name: 'Sampadakiya', display_order: 5 },
      { slug: 'gunhegari', name: 'Crime', display_order: 6 },
      { slug: 'saptahik', name: 'Weekly', display_order: 7 },
    ];

    for (const u of updates) {
      const match = existingCats.find(c => c.slug === u.slug);
      if (match && (match.name !== u.name || match.display_order !== u.display_order)) {
        await supabase.from('categories').update({ name: u.name, display_order: u.display_order }).eq('id', match.id);
      }
    }
  } catch (err) {
    console.warn('Category sync to Supabase skipped or failed:', err);
  }
}
