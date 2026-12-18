"use client";

/* Temporary bootstrap - full editor loads from lib/EditorApp */
import dynamic from "next/dynamic";

const EditorApp = dynamic(() => import("@/lib/EditorApp"), {
  ssr: false,
  loading: () => (
    <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", background: "#1e1e1e" }}>
      <p style={{ color: "#888" }}>Laden…</p>
    </div>
  ),
});

export default function AppPage() {
  return <EditorApp />;
}
