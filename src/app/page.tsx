"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

const TITLES = [
  "Biology",
  "Our solar system",
  "Q&A",
  "Chapter 3",
  "History",
  "The plan",
  "Thank you",
  "Physics",
  "Any questions?",
  "Results",
];

const COLS: [string, string][] = [
  ["#17150f", "#f1ede4"],
  ["#ff5a2c", "#17150f"],
  ["#fff", "#17150f"],
  ["#3d46e0", "#fff"],
  ["#c9d86a", "#17150f"],
  ["#d8cbb5", "#17150f"],
];

const PREVIEW = [
  "Your next talk starts here.",
  "One idea per slide.",
  "Tap to move on.",
  "Thank you. Questions?",
];

export default function Home() {
  const { data: session, status } = useSession();
  const loggedIn = status === "authenticated" && !!session;
  const startHref = loggedIn ? "/app" : "/register";

  const worldRef = useRef<HTMLDivElement>(null);
  const flyRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<HTMLDivElement[]>([]);
  const [previewI, setPreviewI] = useState(0);
  const [screenStyle, setScreenStyle] = useState<{ background: string; color: string }>({
    background: "#f1ede4",
    color: "#17150f",
  });

  useEffect(() => {
    const still =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const N = 28;
    const GAP = 170;
    const LEN = N * GAP;
    let on = true;
    let raf = 0;

    function draw(ms: number) {
      const fly = flyRef.current;
      const cards = cardRefs.current;
      if (!cards.length) return;

      const cam = window.scrollY * 1.4 + (still ? 0 : ms * 0.03);
      const x = Math.max(230, window.innerWidth * 0.42);

      cards.forEach((d, k) => {
        if (!d) return;
        const z = ((k * GAP + cam) % LEN) - LEN + 450;
        const side = k % 2 ? 1 : -1;
        const y = [-150, 70, -20, 150][k % 4];
        d.style.transform = `translate3d(${side * x}px,${y}px,${z}px) rotateY(${-side * 68}deg)`;
        d.style.opacity = String(Math.min(1, (z + LEN - 450) / 1400));
      });

      if (!still && fly && fly.getBoundingClientRect().bottom > 0) {
        raf = requestAnimationFrame(draw);
      } else {
        on = false;
      }
    }

    raf = requestAnimationFrame(draw);

    const onScroll = () => {
      if (!on && !still) {
        on = true;
        raf = requestAnimationFrame(draw);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  function nextPreview() {
    const i = (previewI + 1) % PREVIEW.length;
    setPreviewI(i);
    const c = COLS[[5, 1, 3, 0][i]];
    setScreenStyle({ background: c[0], color: c[1] });
  }

  return (
    <>
      <style jsx global>{`
        .lp-root {
          --paper: #f1ede4;
          --ink: #17150f;
          --mut: #6d675a;
          --night: #110f1a;
          --acc: #ff5a2c;
          background: var(--paper);
          color: var(--ink);
          font: 17px/1.5 "Helvetica Neue", Inter, system-ui, sans-serif;
          min-height: 100vh;
        }
        .lp-root * {
          box-sizing: border-box;
        }
        .lp-root a {
          color: inherit;
          text-decoration: none;
        }
        .lp-nav {
          position: fixed;
          top: 12px;
          left: 16px;
          right: 16px;
          z-index: 9;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .lp-logo {
          font-size: 1.35rem;
          font-weight: 600;
          letter-spacing: -0.04em;
          background: var(--paper);
          padding: 5px 12px;
          border-radius: 8px;
        }
        .lp-pills {
          display: flex;
          gap: 6px;
        }
        .lp-pill {
          background: rgba(255, 255, 252, 0.8);
          backdrop-filter: blur(8px);
          padding: 8px 13px;
          border-radius: 8px;
          font-size: 0.78rem;
          font-weight: 600;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          transition: transform 0.16s, background 0.16s;
          border: none;
          cursor: pointer;
          color: var(--ink);
          font-family: inherit;
        }
        .lp-pill:active {
          transform: scale(0.96);
        }
        .lp-pill.dark {
          background: var(--ink);
          color: #fff;
        }
        .lp-fly {
          height: 320vh;
        }
        .lp-view {
          position: sticky;
          top: 0;
          height: 100vh;
          height: 100svh;
          overflow: hidden;
          perspective: 700px;
        }
        #lp-world {
          position: absolute;
          left: 50%;
          top: 44%;
          transform-style: preserve-3d;
        }
        .lp-card {
          position: absolute;
          width: 300px;
          height: 190px;
          margin: -95px -150px;
          border-radius: 8px;
          padding: 20px;
          box-shadow: 0 20px 50px #2a1c0a33;
        }
        .lp-card b {
          display: block;
          font-size: 30px;
          line-height: 1.05;
          letter-spacing: -0.03em;
        }
        .lp-card i {
          position: absolute;
          left: 20px;
          right: 20px;
          bottom: 20px;
          height: 44px;
          background: repeating-linear-gradient(
            90deg,
            currentColor 0 22px,
            transparent 22px 34px
          );
          opacity: 0.3;
        }
        .lp-h1 {
          position: absolute;
          left: 20px;
          bottom: 56px;
          font-size: clamp(2.7rem, 7.5vw, 6.4rem);
          font-weight: 500;
          line-height: 0.98;
          letter-spacing: -0.055em;
          text-shadow: 0 0 30px var(--paper), 0 0 60px var(--paper);
        }
        .lp-sub {
          position: absolute;
          left: 22px;
          bottom: 18px;
          font-size: 0.9rem;
          color: var(--mut);
        }
        .lp-night {
          background: var(--night);
          color: #fff;
          padding: 96px 20px;
          text-align: center;
        }
        .lp-h2 {
          font-size: clamp(2.1rem, 5vw, 4rem);
          font-weight: 500;
          line-height: 1.02;
          letter-spacing: -0.045em;
        }
        .lp-screen {
          max-width: 900px;
          margin: 40px auto 16px;
          aspect-ratio: 16 / 10;
          border-radius: 14px;
          background: var(--paper);
          color: var(--ink);
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          text-align: left;
          padding: 6%;
          box-shadow: 0 30px 120px #7656ff66;
          cursor: pointer;
          border: 0;
          width: 100%;
          font: inherit;
          transition: transform 0.16s, background 0.3s, color 0.3s;
        }
        .lp-screen:active {
          transform: scale(0.99);
        }
        .lp-screen strong {
          font-size: clamp(2rem, 7vw, 5rem);
          font-weight: 500;
          letter-spacing: -0.05em;
          line-height: 1;
        }
        .lp-list {
          max-width: 1100px;
          margin: auto;
          padding: 96px 20px;
        }
        .lp-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          align-items: baseline;
          border-top: 1px solid #17150f33;
          padding: 28px 0;
        }
        .lp-row p {
          color: var(--mut);
        }
        .lp-end {
          background: var(--acc);
          padding: 96px 20px 28px;
          color: var(--ink);
        }
        .lp-end .lp-pill {
          display: inline-block;
          margin-top: 28px;
          padding: 14px 22px;
        }
        .lp-footer {
          display: flex;
          justify-content: space-between;
          margin-top: 80px;
          font-size: 0.85rem;
          flex-wrap: wrap;
          gap: 12px;
        }
        @media (max-width: 600px) {
          .lp-row {
            grid-template-columns: 1fr;
            gap: 6px;
          }
          .lp-wide {
            display: none;
          }
          .lp-h1 {
            bottom: 76px;
          }
          .lp-sub {
            right: 20px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .lp-fly {
            height: 100vh;
          }
        }
      `}</style>

      <div className="lp-root">
        <nav className="lp-nav">
          <Link className="lp-logo" href="/">
            GlassDeck°
          </Link>
          <div className="lp-pills">
            <a className="lp-pill lp-wide" href="#try">
              Preview
            </a>
            {loggedIn ? (
              <Link className="lp-pill dark" href="/app">
                Open app
              </Link>
            ) : (
              <>
                <Link className="lp-pill" href="/login">
                  Sign in
                </Link>
                <Link className="lp-pill dark" href="/register">
                  Join beta
                </Link>
              </>
            )}
          </div>
        </nav>

        <main>
          <div className="lp-fly" ref={flyRef}>
            <div className="lp-view">
              <div id="lp-world" ref={worldRef} aria-hidden="true">
                {Array.from({ length: 28 }).map((_, k) => {
                  const c = COLS[k % COLS.length];
                  return (
                    <div
                      key={k}
                      className="lp-card"
                      ref={(el) => {
                        if (el) cardRefs.current[k] = el;
                      }}
                      style={{ background: c[0], color: c[1] }}
                    >
                      <b>{TITLES[k % TITLES.length]}</b>
                      <i />
                    </div>
                  );
                })}
              </div>
              <h1 className="lp-h1">
                Slides that live
                <br />
                in your browser.
              </h1>
              <p className="lp-sub">GlassDeck public beta. By students, for students.</p>
            </div>
          </div>

          <section className="lp-night" id="try">
            <h2 className="lp-h2">Click to present.</h2>
            <button
              className="lp-screen"
              type="button"
              onClick={nextPreview}
              style={screenStyle}
            >
              <strong>{PREVIEW[previewI]}</strong>
            </button>
            <p style={{ opacity: 0.75, marginTop: 8 }}>
              A small preview on this page, not the editor itself.
            </p>
          </section>

          <section className="lp-list">
            <div className="lp-row">
              <h2 className="lp-h2">Edit</h2>
              <p>Build your slides right in the browser.</p>
            </div>
            <div className="lp-row">
              <h2 className="lp-h2">Present</h2>
              <p>Show your deck from the same place you made it.</p>
            </div>
            <div className="lp-row">
              <h2 className="lp-h2">Save</h2>
              <p>Keep your work and come back to it.</p>
            </div>
            <div className="lp-row">
              <h2 className="lp-h2">Download .gd</h2>
              <p>Take your deck with you as a GlassDeck file.</p>
            </div>
          </section>

          <section className="lp-end">
            <h2 className="lp-h2">
              It’s a beta.
              <br />
              Help us shape it.
            </h2>
            <p>Expect bugs, missing features and fast updates.</p>
            <Link className="lp-pill dark" href={startHref}>
              {loggedIn ? "Open editor" : "Start free in beta"}
            </Link>
            <footer className="lp-footer">
              <span>© 2026 GlassDeck · Beta · By students, for students</span>
              <Link href="/legal">Legal</Link>
            </footer>
          </section>
        </main>
      </div>
    </>
  );
}
