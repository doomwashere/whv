import { SiteContent } from '../types/content';
import { DEFAULT_CONTENT } from '../data/defaultContent';

const STORAGE_OVERRIDE_KEY = 'whv_site_content_override';

function syncDedicatedProjectPhotos(data: SiteContent): SiteContent {
  const defaultMap = new Map(DEFAULT_CONTENT.projects.map((p) => [p.id, p]));
  return {
    ...data,
    contact: {
      ...data.contact,
      googleMapsUrl: DEFAULT_CONTENT.contact.googleMapsUrl,
    },
    projects: data.projects.map((proj) => {
      const def = defaultMap.get(proj.id);
      if (
        def &&
        def.image.startsWith('/projects/') &&
        (!proj.image || proj.image.includes('images.unsplash.com'))
      ) {
        return { ...proj, name: def.name, image: def.image };
      }
      return proj;
    }),
  };
}

export function isSupabaseConfigured(): boolean {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  return Boolean(url && key && url.trim().length > 10 && key.trim().length > 10);
}

/**
 * Loads live content dynamically with prioritized fallbacks:
 * 1. Supabase Cloud Database (if configured in .env)
 * 2. Static /data/site-content.json (allows zero-rebuild updates on server)
 * 3. LocalStorage override (for previewing edits in browser)
 * 4. DEFAULT_CONTENT (resilient baseline in bundle)
 */
export async function loadLiveContent(): Promise<{ content: SiteContent; source: string }> {
  // 1. Try Supabase if configured
  if (isSupabaseConfigured()) {
    try {
      const url = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
      const key = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const headers: Record<string, string> = {
        apikey: key,
        Authorization: `Bearer ${key}`,
      };

      const res = await fetch(`${url}/rest/v1/site_content?id=eq.main&select=data`, {
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (res.ok) {
        const rows = await res.json();
        if (rows && rows.length > 0 && rows[0].data) {
          const cloudContent = rows[0].data as SiteContent;
          if (cloudContent.projects && cloudContent.projects.length > 0) {
            return { content: syncDedicatedProjectPhotos(cloudContent), source: 'supabase' };
          }
        }
      }
    } catch {
      // Supabase fetch failed or timed out — fall through to next method
    }
  }

  // 2. Try LocalStorage override (if admin saved changes in the live dashboard)
  try {
    const local = localStorage.getItem(STORAGE_OVERRIDE_KEY);
    if (local) {
      const parsed = JSON.parse(local) as SiteContent;
      if (parsed && parsed.projects && parsed.projects.length > 0) {
        return { content: syncDedicatedProjectPhotos(parsed), source: 'local-storage' };
      }
    }
  } catch {
    // Ignore storage parse errors
  }

  // 3. Try fetching /data/site-content.json from server
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    const res = await fetch(`/data/site-content.json?t=${Date.now()}`, {
      cache: 'no-cache',
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (res.ok) {
      const json = await res.json();
      if (json && json.projects && Array.isArray(json.projects)) {
        return { content: syncDedicatedProjectPhotos(json as SiteContent), source: 'server-json' };
      }
    }
  } catch {
    // Network or parse issue — fall through
  }

  // 4. Fallback to hardcoded default bundle
  return { content: DEFAULT_CONTENT, source: 'default-bundle' };
}

/**
 * Saves content live:
 * - If Supabase is connected, updates the cloud row so all visitors see it instantly.
 * - Always caches in localStorage for instant local preview.
 */
export async function saveLiveContent(
  content: SiteContent
): Promise<{ success: boolean; destination: 'supabase' | 'local'; message: string }> {
  const stampedContent: SiteContent = {
    ...content,
    lastUpdated: new Date().toISOString(),
  };

  // Always save to localStorage
  try {
    localStorage.setItem(STORAGE_OVERRIDE_KEY, JSON.stringify(stampedContent));
  } catch {
    // Ignore storage quota errors
  }

  // If Supabase is connected, update the live cloud row
  if (isSupabaseConfigured()) {
    try {
      const url = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
      const key = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

      const headers: Record<string, string> = {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      };

      const res = await fetch(`${url}/rest/v1/site_content?id=eq.main`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          data: stampedContent,
          updated_at: new Date().toISOString(),
        }),
      });

      if (res.ok) {
        return {
          success: true,
          destination: 'supabase',
          message: 'Saved to Supabase cloud! Your live website is now updated worldwide.',
        };
      }
    } catch (err: unknown) {
      return {
        success: false,
        destination: 'local',
        message: `Saved locally, but Supabase update failed: ${err instanceof Error ? err.message : 'Network error'}`,
      };
    }
  }

  return {
    success: true,
    destination: 'local',
    message: 'Saved locally in browser preview. Export site-content.json to apply to your hosting.',
  };
}

/**
 * Helper to export the JSON file for static deployment upload.
 */
export function exportContentAsJson(content: SiteContent): void {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(content, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', 'site-content.json');
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

/**
 * Resets local overrides to original defaults.
 */
export function resetContentToDefault(): void {
  try {
    localStorage.removeItem(STORAGE_OVERRIDE_KEY);
  } catch {
    //
  }
}
