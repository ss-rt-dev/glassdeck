"use client";

import { useEffect, useRef, useState } from "react";
import { LOCALES, Locale, t } from "@/lib/i18n";

export default function LanguageSwitcher({
  locale,
  onChange,
}: {
  locale: Locale;
  onChange: (l: Locale) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const current = LOCALES.find((l) => l.code === locale) || LOCALES[0];

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title={t(locale, "language")}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "5px 10px",
          borderRadius: 6,
          border: "1px solid #555",
          background: "transparent",
          color: "#ddd",
          cursor: "pointer",
          fontSize: 12,
          whiteSpace: "nowrap",
        }}
      >
        <span aria-hidden>🌐</span>
        <span>{current.native}</span>
        <span style={{ opacity: 0.6 }}>▾</span>
      </button>
      {open && (
        <div
          style={{
            position: "absolute",
            right: 0,
            top: "calc(100% + 6px)",
            width: 220,
            maxHeight: 320,
            overflowY: "auto",
            background: "#2d2d2d",
            border: "1px solid #444",
            borderRadius: 8,
            boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
            zIndex: 100,
            padding: 6,
          }}
        >
          {LOCALES.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => {
                onChange(l.code);
                setOpen(false);
              }}
              style={{
                width: "100%",
                textAlign: "left",
                padding: "8px 10px",
                border: "none",
                borderRadius: 6,
                cursor: "pointer",
                fontSize: 13,
                background: l.code === locale ? "#0078d4" : "transparent",
                color: l.code === locale ? "#fff" : "#ddd",
                display: "flex",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <span>{l.native}</span>
              <span style={{ opacity: 0.55, fontSize: 11 }}>{l.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
