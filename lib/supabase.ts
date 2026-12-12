import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isExhibitionContent, localExhibitionContent } from "@/lib/exhibition-data";
import type { ExhibitionContent } from "@/lib/types";

let browserClient: SupabaseClient | null | undefined;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (browserClient !== undefined) return browserClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  browserClient = url && key
    ? createClient(url, key, {
        global: {
          fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(3500) }),
        },
      })
    : null;
  return browserClient;
}

export type ExhibitionLoadResult = {
  content: ExhibitionContent;
  source: "supabase" | "local";
  message?: string;
};

export async function loadExhibitionContent(): Promise<ExhibitionLoadResult> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return {
      content: localExhibitionContent,
      source: "local",
      message: "Lokale, quellenidentische Ausstellungsdaten",
    };
  }

  try {
    const [chambersResult, hotspotsResult, bibliographyResult] = await Promise.all([
      supabase.from("exhibition_chambers").select("*").order("order_index"),
      supabase.from("chamber_hotspots").select("*").order("id"),
      supabase.from("bibliography_entries").select("*").order("id"),
    ]);

    const error =
      chambersResult.error || hotspotsResult.error || bibliographyResult.error;
    if (error) throw error;

    const content = {
      chambers: chambersResult.data ?? [],
      hotspots: hotspotsResult.data ?? [],
      bibliography: (bibliographyResult.data ?? []).map((entry, index) => ({
        ...entry,
        order_index: index,
      })),
    };

    if (!isExhibitionContent(content)) {
      throw new Error("Die Datenbankantwort ist unvollständig.");
    }

    return { content, source: "supabase" };
  } catch (error) {
    console.warn("Supabase fallback activated:", error);
    return {
      content: localExhibitionContent,
      source: "local",
      message: "Verbindung nicht verfügbar · lokale Quellenkopie aktiv",
    };
  }
}
