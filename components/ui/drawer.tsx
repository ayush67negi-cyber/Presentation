"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export function Drawer({
  title,
  eyebrow,
  onClose,
  children,
  narrow = false,
  captureView,
}: {
  title: string;
  eyebrow: string;
  onClose: () => void;
  children: ReactNode;
  narrow?: boolean;
  captureView?: string;
}) {
  const panelRef = useRef<HTMLElement>(null);
  const titleId = `drawer-${eyebrow.replace(/\W/g, "-")}`;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const focusable = () => Array.from(panel?.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], input, [tabindex='0']") ?? []);
    focusable()[0]?.focus();
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    panel?.addEventListener("keydown", trap);
    return () => {
      panel?.removeEventListener("keydown", trap);
      if (previous && previous !== document.body && previous.isConnected) previous.focus();
      else if (captureView === "bibliography-view") {
        document.querySelector<HTMLElement>('[title^="Literaturverzeichnis"]')?.focus();
      }
    };
  }, [captureView]);

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <aside ref={panelRef} className={`drawer ${narrow ? "drawer-narrow" : ""}`} role="dialog" aria-modal="true" aria-labelledby={titleId} data-capture-view={captureView}>
        <div className="drawer-header">
          <div><div className="drawer-eyebrow">{eyebrow}</div><h2 id={titleId} className="drawer-title">{title}</h2></div>
          <button type="button" className="drawer-close" onClick={onClose} aria-label="Ansicht schließen"><X size={18} strokeWidth={1.5} /></button>
        </div>
        <div className="drawer-body" data-lenis-prevent>{children}</div>
      </aside>
    </>
  );
}
