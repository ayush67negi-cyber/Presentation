"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { ChamberHotspot, ExhibitionContent } from "@/lib/types";
import { loadExhibitionContent } from "@/lib/supabase";
import { CHAPTER_SCROLL_VH } from "@/lib/narrative";
import { Preloader } from "@/components/ui/preloader";
import { Hud } from "@/components/ui/hud";
import { ChapterPanel } from "@/components/ui/chapter-panel";
import { ComparisonDrawer } from "@/components/ui/comparison-drawer";
import { HotspotDrawer } from "@/components/ui/hotspot-drawer";
import { BibliographyDrawer } from "@/components/ui/bibliography-drawer";
import { PresenterNotes } from "@/components/ui/presenter-notes";
import { MethodologyDrawer } from "@/components/ui/methodology-drawer";
import { EditorialFallback } from "@/components/ui/editorial-fallback";

const SpatialCanvas = dynamic(
  () => import("@/components/canvas/exhibition-canvas").then((module) => module.ExhibitionCanvas),
  { ssr: false, loading: () => <div className="canvas-shell" /> },
);

type DrawerState =
  | { type: "comparison" }
  | { type: "hotspot"; hotspot: ChamberHotspot }
  | { type: "bibliography" }
  | { type: "methodology" }
  | null;

type CaptureView = "preloader" | "loading" | "hud" | "comparison" | "bibliography" | "notes" | null;

function canUseWebGL() {
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) || canvas.getContext("webgl");
    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function clampChamber(value: string | null, fallback: number) {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) ? Math.min(5, Math.max(0, parsed)) : fallback;
}

export function ExhibitionExperience({ initialContent }: { initialContent: ExhibitionContent }) {
  const searchParams = useSearchParams();
  const captureParam = searchParams.get("capture") as CaptureView;
  const captureMode = Boolean(captureParam);
  const forceFallback = searchParams.get("fallback") === "1";
  const defaultChamber = captureParam === "bibliography" ? 5 : captureParam === "comparison" ? 2 : captureParam === "notes" ? 3 : 1;
  const deepChamber = clampChamber(searchParams.get("chamber"), defaultChamber);
  const deepLinked = Boolean((captureParam && !["preloader", "loading"].includes(captureParam)) || searchParams.has("chamber"));

  const [content, setContent] = useState(initialContent);
  const [supabaseLive, setSupabaseLive] = useState(false);
  const [dataReady, setDataReady] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [webgl, setWebgl] = useState<"checking" | "available" | "unavailable">(forceFallback ? "unavailable" : "checking");
  const [fallbackReason, setFallbackReason] = useState<string | undefined>(forceFallback ? "Editorial Edition auf Anfrage · vollständige Text- und Quellenansicht ohne WebGL." : undefined);
  const [loadProgress, setLoadProgress] = useState(0);
  const [entered, setEntered] = useState(false);
  const [preloaderMounted, setPreloaderMounted] = useState(true);
  const initialChamber = deepLinked ? deepChamber : 0;
  const [activeIndex, setActiveIndex] = useState(initialChamber);
  const [journeyProgress, setJourneyProgress] = useState(initialChamber / 5);
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const [startedAt, setStartedAt] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  const progressRef = useRef(initialChamber);
  const trackRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const programmaticTarget = useRef<number | null>(null);
  const autoEntered = useRef(false);

  const assetsReady = dataReady && (sceneReady || webgl === "unavailable");
  const loadingPreview = captureParam === "loading";
  const ready = !loadingPreview && assetsReady && loadProgress >= 99;
  const goldenHour = ready || entered;
  const activeChamber = content.chambers[activeIndex];
  const activeHotspots = content.hotspots.filter((hotspot) => hotspot.chamber_id === activeChamber.id);

  useEffect(() => {
    let alive = true;
    loadExhibitionContent().then((result) => {
      if (!alive) return;
      setContent(result.content);
      setSupabaseLive(result.source === "supabase");
      setDataReady(true);
      document.documentElement.dataset.contentSource = result.source;
    });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (forceFallback) return;
    const timer = window.setTimeout(() => {
      if (canUseWebGL()) setWebgl("available");
      else {
        setFallbackReason("WebGL ist auf diesem Gerät nicht verfügbar. Die Editorial Edition enthält dieselben sechs Kapitel und alle 32 Quellen.");
        setWebgl("unavailable");
      }
    }, 40);
    return () => window.clearTimeout(timer);
  }, [forceFallback]);

  useEffect(() => {
    if (loadingPreview) return;
    const timer = window.setInterval(() => {
      setLoadProgress((current) => {
        const target = assetsReady ? 100 : dataReady ? 82 : webgl === "available" ? 42 : 18;
        if (current >= target) return current;
        const increment = assetsReady ? Math.max(1, (100 - current) * 0.12) : Math.max(0.18, (target - current) * 0.055);
        const next = Math.min(target, current + increment);
        return assetsReady ? Math.round(next) : Math.floor(next);
      });
    }, 42);
    return () => window.clearInterval(timer);
  }, [assetsReady, dataReady, webgl, loadingPreview]);

  useEffect(() => {
    if (webgl !== "available" || sceneReady) return;
    const safety = window.setTimeout(() => {
      console.warn("Shader readiness safety timeout reached; revealing the already-mounted scene.");
      setSceneReady(true);
    }, 14000);
    return () => window.clearTimeout(safety);
  }, [webgl, sceneReady]);

  useEffect(() => {
    const locked = !entered && webgl !== "unavailable";
    document.body.classList.toggle("is-locked", locked);
    return () => document.body.classList.remove("is-locked");
  }, [entered, webgl]);

  const handleSceneReady = useCallback(() => setSceneReady(true), []);
  const handleCanvasFailure = useCallback(() => {
    setFallbackReason("Der 3D-Kontext wurde unterbrochen. Sie wurden automatisch in die vollständige Editorial Edition umgeleitet.");
    setWebgl("unavailable");
    setEntered(true);
    setPreloaderMounted(false);
  }, []);

  const navigate = useCallback((index: number, immediate = false) => {
    const bounded = Math.min(5, Math.max(0, index));
    const top = bounded * CHAPTER_SCROLL_VH * window.innerHeight;
    setActiveIndex(bounded);
    if (immediate || captureMode || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      progressRef.current = bounded;
      setJourneyProgress(bounded / 5);
      window.scrollTo(0, top);
      return;
    }
    programmaticTarget.current = bounded;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(top, {
        duration: 1.15,
        easing: (t: number) => 1 - Math.pow(1 - t, 3),
        onComplete: () => { programmaticTarget.current = null; },
      });
    } else window.scrollTo({ top, behavior: "smooth" });
    window.setTimeout(() => { programmaticTarget.current = null; }, 1500);
  }, [captureMode]);

  const enter = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    setEntered(true);
    setStartedAt(Date.now());
    requestAnimationFrame(() => document.querySelector<HTMLElement>(".hud-brand")?.focus({ preventScroll: true }));
    window.setTimeout(() => setPreloaderMounted(false), captureMode ? 0 : 1350);
  }, [captureMode]);

  useEffect(() => {
    if (webgl === "unavailable" || !deepLinked || autoEntered.current || !ready) return;
    const frame = requestAnimationFrame(() => {
      autoEntered.current = true;
      setEntered(true);
      setStartedAt(Date.now());
      setPreloaderMounted(false);
      progressRef.current = deepChamber;
      setActiveIndex(deepChamber);
      setJourneyProgress(deepChamber / 5);
      window.scrollTo(0, deepChamber * CHAPTER_SCROLL_VH * window.innerHeight);
      if (captureParam === "comparison") setDrawer({ type: "comparison" });
      if (captureParam === "bibliography") setDrawer({ type: "bibliography" });
        if (captureParam === "notes") setNotesOpen(true);
      if (!captureMode) {
        window.setTimeout(() => {
          window.scrollTo(0, deepChamber * CHAPTER_SCROLL_VH * window.innerHeight);
          ScrollTrigger.update();
        }, 140);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [deepLinked, ready, webgl, deepChamber, captureParam, captureMode]);

  useEffect(() => {
    if (!captureMode) return;
    const captureReady = captureParam === "loading" || (captureParam === "preloader" ? ready : entered && (sceneReady || webgl === "unavailable"));
    if (captureReady) {
      const timer = window.setTimeout(() => { document.documentElement.dataset.captureReady = "true"; }, 250);
      return () => window.clearTimeout(timer);
    }
  }, [captureMode, captureParam, ready, entered, sceneReady, webgl]);

  useEffect(() => {
    if (!entered || captureMode || webgl !== "available" || !trackRef.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: !reduced && !captureMode,
      syncTouch: false,
      autoRaf: false,
      wheelMultiplier: 0.88,
      touchMultiplier: 1.05,
    });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const playhead = { value: progressRef.current };
    const context = gsap.context(() => {
      gsap.to(playhead, {
        value: 5,
        ease: "none",
        scrollTrigger: {
          trigger: trackRef.current,
          start: "top top",
          end: () => `+=${window.innerHeight * CHAPTER_SCROLL_VH * 5}`,
          scrub: reduced || captureMode ? true : 0.5,
          invalidateOnRefresh: true,
          onUpdate: () => {
            const value = Math.min(5, Math.max(0, playhead.value));
            progressRef.current = value;
            setJourneyProgress(value / 5);
            const next = Math.min(5, Math.max(0, Math.floor(value + 0.5)));
            if (programmaticTarget.current === null) setActiveIndex(next);
          },
        },
      });
    }, trackRef);
    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => {
      window.clearTimeout(refresh);
      context.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [entered, webgl, captureMode]);

  useEffect(() => {
    if (!lenisRef.current) return;
    if (drawer) lenisRef.current.stop();
    else if (entered) lenisRef.current.start();
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [drawer, entered]);

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.key === "Escape") {
        if (drawer) setDrawer(null);
        else if (notesOpen) setNotesOpen(false);
        return;
      }
      if (target.matches("input, textarea, select, [contenteditable='true']")) return;
      if (drawer || !entered || webgl !== "available") return;
      if (event.key === "ArrowRight") { event.preventDefault(); navigate(activeIndex + 1); }
      else if (event.key === "ArrowLeft") { event.preventDefault(); navigate(activeIndex - 1); }
      else if (event.key.toLowerCase() === "n") setNotesOpen((open) => !open);
      else if (event.key.toLowerCase() === "f") setDrawer({ type: "comparison" });
      else if (event.key.toLowerCase() === "b") setDrawer({ type: "bibliography" });
      else if (event.key === "Home") navigate(0);
      else if (event.key === "End") navigate(5);
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [activeIndex, drawer, entered, navigate, notesOpen, webgl]);

  useEffect(() => {
    const change = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { /* Fullscreen can be disallowed inside an embedded preview. */ }
  };

  if (webgl === "unavailable") return <EditorialFallback content={content} reason={fallbackReason} />;

  return (
    <main className={captureMode ? "capture-mode" : ""} aria-label="Aenne Burda 3D-Ausstellung">
      <a className="skip-link" href="#active-chamber">Zum aktiven Kapitel springen</a>
      {webgl === "available" && (
        <SpatialCanvas
          chambers={content.chambers}
          hotspots={content.hotspots}
          activeIndex={activeIndex}
          progressRef={progressRef}
          entered={entered}
          goldenHour={goldenHour}
          captureMode={captureMode}
          onReady={handleSceneReady}
          onHotspot={(hotspot) => setDrawer({ type: "hotspot", hotspot })}
          onFailure={handleCanvasFailure}
        />
      )}
      <div className="scene-vignette" />
      {entered && <div className="print-grain" />}
      {preloaderMounted && webgl !== "checking" && (
        <Preloader
          progress={loadingPreview ? 68 : loadProgress}
          ready={ready}
          entered={entered}
          supabaseLive={supabaseLive}
          onEnter={enter}
        />
      )}
      <Hud
        chambers={content.chambers}
        activeIndex={activeIndex}
        progress={journeyProgress}
        visible={entered}
        notesOpen={notesOpen}
        fullscreen={fullscreen}
        supabaseLive={supabaseLive}
        onNavigate={navigate}
        onHome={() => navigate(0)}
        onNotes={() => setNotesOpen((open) => !open)}
        onBibliography={() => setDrawer({ type: "bibliography" })}
        onFullscreen={toggleFullscreen}
      />
      {entered && (
        <ChapterPanel
          chamber={activeChamber}
          hotspots={activeHotspots}
          onHotspot={(hotspot) => setDrawer({ type: "hotspot", hotspot })}
          onCompare={() => setDrawer({ type: "comparison" })}
          onBibliography={() => setDrawer({ type: "bibliography" })}
          onMethodology={() => setDrawer({ type: "methodology" })}
        />
      )}
      <div ref={trackRef} className="scroll-track" aria-hidden={!entered}>
        {content.chambers.map((chamber) => <section className="scroll-chapter" key={chamber.id}><span>{chamber.title}</span></section>)}
      </div>
      {notesOpen && entered && <PresenterNotes activeIndex={activeIndex} startedAt={startedAt} onClose={() => setNotesOpen(false)} />}
      {drawer?.type === "comparison" && <ComparisonDrawer chamber={activeChamber} hotspots={activeHotspots} onClose={() => setDrawer(null)} />}
      {drawer?.type === "hotspot" && <HotspotDrawer hotspot={drawer.hotspot} chamberLabel={activeChamber.era_label} onClose={() => setDrawer(null)} />}
      {drawer?.type === "bibliography" && <BibliographyDrawer entries={content.bibliography} onClose={() => setDrawer(null)} />}
      {drawer?.type === "methodology" && <MethodologyDrawer onClose={() => setDrawer(null)} />}
      <div className="sr-only" aria-live="polite">Kammer {activeIndex} von 5: {activeChamber.title}</div>
    </main>
  );
}
