"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { PRESENTER_NOTES } from "@/lib/narrative";

export function PresenterNotes({ activeIndex, startedAt, onClose }: { activeIndex: number; startedAt: number; onClose: () => void }) {
  const [elapsed, setElapsed] = useState(0);
  const note = PRESENTER_NOTES[activeIndex];
  useEffect(() => {
    const update = () => setElapsed(Math.max(0, Math.floor((Date.now() - startedAt) / 1000)));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [startedAt]);
  const time = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;

  return (
    <aside className="presenter-panel" aria-label="Presenter Notes" data-capture-view="presenter-notes">
      <div className="presenter-top"><span>Presenter Notes · {String(activeIndex).padStart(2, "0")}/05</span><span className="flex items-center gap-3"><span className="presenter-timer">{time}</span><button type="button" className="border-0 bg-transparent p-0 cursor-pointer" onClick={onClose} aria-label="Presenter Notes schließen"><X size={14} /></button></span></div>
      <p className="presenter-cue">{note.cue}</p>
      <ul className="presenter-list">{note.talkingPoints.map((point) => <li key={point}>{point}</li>)}</ul>
      <p className="presenter-caution"><strong>Quellenhygiene:</strong> {note.caution}</p>
      <div className="presenter-footer"><span>← / → Kammerwechsel</span><span>N schließt dieses Panel · F Vergleich</span></div>
    </aside>
  );
}
