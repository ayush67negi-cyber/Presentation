import { Suspense } from "react";
import { ExhibitionExperience } from "@/components/exhibition/exhibition-experience";
import { localExhibitionContent } from "@/lib/exhibition-data";

export default function HomePage() {
  return (
    <Suspense fallback={<div className="boot-screen">Ausstellung wird vorbereitet …</div>}>
      <ExhibitionExperience initialContent={localExhibitionContent} />
    </Suspense>
  );
}
