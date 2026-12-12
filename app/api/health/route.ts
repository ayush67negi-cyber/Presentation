import { NextResponse } from "next/server";
import { localExhibitionContent } from "@/lib/exhibition-data";

export function GET() {
  return NextResponse.json({
    status: "ok",
    exhibition: "aenne-burda-3d-exhibition",
    chambers: localExhibitionContent.chambers.length,
    hotspots: localExhibitionContent.hotspots.length,
    references: localExhibitionContent.bibliography.length,
    supabaseConfigured: Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    ),
  });
}
