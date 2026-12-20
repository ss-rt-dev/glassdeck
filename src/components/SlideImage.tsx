"use client";

import { useCallback, useRef, useState } from "react";
import type { Slide } from "@/lib/types";

type Mode = "idle" | "move" | "resize";

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export function imageBox(slide: Slide) {
  return {
    x: slide.imageX ?? 55,
    y: slide.imageY ?? 42,
    w: slide.imageW ?? 38,
    h: slide.imageH ?? 38,
  };
}

export default function SlideImage({
  slide,
  editable,
  onChange,
}: {
  slide: Slide;
  editable: boolean;
  onChange?: (patch: Partial<Slide>) => void;
}) {
  if (!slide.image) return null;

  const box = imageBox(slide);
  const shellRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(false);
  const drag = useRef<{
    mode: Mode;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);

  const commit = useCallback(
    (x: number, y: number, w: number, h: number) => {
      onChange?.({
        imageX: clamp(x, 0, 100 - w),
        imageY: clamp(y, 0, 100 - h),
        imageW: clamp(w, 8, 100),
        imageH: clamp(h, 8, 100),
      });
    },
    [onChange]
  );

  function onPointerDown(e: React.PointerEvent, mode: Mode) {
    if (!editable) return;
    e.preventDefault();
    e.stopPropagation();
    setSelected(true);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    drag.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      origX: box.x,
      origY: box.y,
      origW: box.w,
      origH: box.h,
    };
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!editable || !drag.current || !shellRef.current) return;
    const parent = shellRef.current.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const dx = ((e.clientX - drag.current.startX) / rect.width) * 100;
    const dy = ((e.clientY - drag.current.startY) / rect.height) * 100;
    const d = drag.current;

    if (d.mode === "move") {
      commit(d.origX + dx, d.origY + dy, d.origW, d.origH);
    } else if (d.mode === "resize") {
      commit(d.origX, d.origY, d.origW + dx, d.origH + dy);
    }
  }

  function onPointerUp() {
    drag.current = null;
  }

  return (
    <div
      ref={shellRef}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClick={(e) => {
        if (editable) {
          e.stopPropagation();
          setSelected(true);
        }
      }}
      style={{
        position: "absolute",
        left: `${box.x}%`,
        top: `${box.y}%`,
        width: `${box.w}%`,
        height: `${box.h}%`,
        boxSizing: "border-box",
        border: editable && selected ? "1.5px solid #3b82f6" : "1.5px solid transparent",
        cursor: editable ? "move" : "default",
        touchAction: "none",
        zIndex: 5,
      }}
      onPointerDown={(e) => onPointerDown(e, "move")}
    >
      <img
        src={slide.image}
        alt=""
        draggable={false}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          pointerEvents: "none",
          userSelect: "none",
          display: "block",
        }}
      />
      {editable && selected && (
        <div
          onPointerDown={(e) => onPointerDown(e, "resize")}
          style={{
            position: "absolute",
            right: -6,
            bottom: -6,
            width: 14,
            height: 14,
            borderRadius: 3,
            background: "#3b82f6",
            border: "2px solid #fff",
            cursor: "nwse-resize",
            boxShadow: "0 1px 4px rgba(0,0,0,.35)",
          }}
        />
      )}
    </div>
  );
}
