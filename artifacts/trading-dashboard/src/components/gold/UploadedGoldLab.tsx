import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";

/**
 * Run the supplied standalone HTML in its own document. Its chart library,
 * styles, storage and streaming lifecycle remain isolated from React widgets.
 * Unmounting this frame also tears down its WebSockets and animation loops.
 */
export function UploadedGoldLab({ theme }: { theme: "dark" | "light" }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [focused, setFocused] = useState(false);
  const initialSrc = useRef(`${import.meta.env.BASE_URL}gold-lab/index.html?v=00dec5b9b384&theme=${theme}`);
  const sendTheme = () => frame.current?.contentWindow?.postMessage(
    { type: "trading-dashboard-theme", theme }, window.location.origin,
  );
  useEffect(() => { sendTheme(); }, [theme]);
  useEffect(() => {
    if (!focused) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFocused(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focused]);

  return (
    <section className={`gold-lab-frame${focused ? " gold-lab-frame--focused" : ""}`} aria-label="Gold Lab">
      <div className="gold-mobile-controls" dir="rtl">
        <span>Gold Lab</span>
        <button type="button" onClick={() => setFocused(value => !value)} aria-pressed={focused}>
          {focused ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          {focused ? "العودة للمنصة" : "توسيع مساحة الشارت"}
        </button>
      </div>
      <iframe
      ref={frame}
      title="Gold Lab"
      data-testid="gold-lab-uploaded"
      src={initialSrc.current}
      onLoad={sendTheme}
      referrerPolicy="no-referrer"
      style={{ flex: "1 1 0", width: "100%", minHeight: 0, border: 0, display: "block", background: "hsl(var(--bg))" }}
      />
    </section>
  );
}
