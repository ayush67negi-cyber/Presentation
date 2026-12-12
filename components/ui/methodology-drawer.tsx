"use client";

import { Drawer } from "./drawer";

const SCENES = ["Teil 1 · 01:09:08–01:09:42", "Teil 1 · 01:18:48", "Teil 1 · 01:25:20", "Teil 2 · 00:15:40", "Teil 2 · 00:27:13", "Teil 2 · 00:28:06"];

export function MethodologyDrawer({ onClose }: { onClose: () => void }) {
  return (
    <Drawer title="Methodik & Grenzen" eyebrow="Kapitel 4 · Forschungsdesign" onClose={onClose} narrow>
      <div className="method-card mt-0">
        <h3>Zwei verbundene Methoden</h3>
        <p>Die Arbeit verbindet eine <strong>qualitative Filmanalyse</strong> ausgewählter Szenen mit einer <strong>historischen sowie wirtschaftlichen Kontextualisierung</strong>. Figuren, Räume, Licht und Kameraeinstellungen werden mit gesicherter wirtschafts-, rechts- und sozialhistorischer Forschung verglichen.</p>
        <div className="method-scenes">{SCENES.map((scene) => <span key={scene}>{scene}</span>)}</div>
      </div>
      <div className="method-card">
        <h3>Drei getrennte Analyseebenen</h3>
        <p><strong>1.</strong> Was zeigt der Film?<br /><strong>2.</strong> Was belegen die Quellen?<br /><strong>3.</strong> Was ist die eigene Deutung?</p>
        <p>Die dritte Ebene wird im Paper ausdrücklich als Interpretation markiert, damit andere Lesarten der Szenen offenbleiben.</p>
      </div>
      <div className="method-card">
        <h3>Klare Grenzen</h3>
        <p>Untersucht werden nur wenige Szenen; es liegt keine Publikumsforschung vor. Aussagen über die tatsächliche Wirkung des Films auf die Erinnerungskultur oder das kollektive Gedächtnis sind daher nicht möglich.</p>
        <p>Verlags-, Export- und Auflagenzahlen wären ohne Archivarbeit nicht zu prüfen. Solche Angaben sind im Paper als Berichte oder Unternehmensangaben gekennzeichnet. Die Zukunftsperspektive umfasst Verlagsarchive, zeitgenössische Leserbriefe und Werbung.</p>
      </div>
    </Drawer>
  );
}
