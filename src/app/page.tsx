"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

/** Exact GlassDeck landing page from the provided HTML — not a design template. */
export default function Home() {
  const { data: session, status } = useSession();
  const loggedIn = status === "authenticated" && !!session;

  useEffect(() => {
    const W = document.getElementById("world");
    const fly = document.querySelector(".fly") as HTMLElement | null;
    if (!W || !fly) return;

    const titles = [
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
    const cols: [string, string][] = [
      ["#17150f", "#f1ede4"],
      ["#ff5a2c", "#17150f"],
      ["#fff", "#17150f"],
      ["#3d46e0", "#fff"],
      ["#c9d86a", "#17150f"],
      ["#d8cbb5", "#17150f"],
    ];
    const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const N = 28;
    const GAP = 170;
    const LEN = N * GAP;

    W.innerHTML = "";
    const P = [...Array(N)].map((_, k) => {
      const d = document.createElement("div");
      const c = cols[k % cols.length];
      d.className = "p";
      d.style.cssText = `--c:${c[0]};--f:${c[1]}`;
      d.innerHTML = `<b>${titles[k % titles.length]}</b><i></i>`;
      W.append(d);
      return d;
    });

    let on = true;
    let raf = 0;

    function draw(ms: number) {
      const cam = scrollY * 1.4 + (still ? 0 : ms * 0.03);
      const x = Math.max(230, innerWidth * 0.42);
      P.forEach((d, k) => {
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
    addEventListener("scroll", onScroll, { passive: true });

    const S = [
      "Your next talk starts here.",
      "One idea per slide.",
      "Tap to move on.",
      "Thank you. Questions?",
    ];
    let i = 0;
    const sc = document.getElementById("screen") as HTMLButtonElement | null;
    const tEl = document.getElementById("t");
    const onClick = () => {
      if (!sc || !tEl) return;
      i = (i + 1) % S.length;
      tEl.textContent = S[i];
      const c = cols[[5, 1, 3, 0][i]];
      sc.style.background = c[0];
      sc.style.color = c[1];
    };
    sc?.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      sc?.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <>
      <style jsx global>{`
        :root {
          --paper: #f1ede4;
          --ink: #17150f;
          --mut: #6d675a;
          --night: #110f1a;
          --acc: #ff5a2c;
        }
        * {
          box-sizing: border-box;
          margin: 0;
        }
        html {
          scroll-behavior: smooth;
        }
        body {
          background: var(--paper) !important;
          color: var(--ink) !important;
          font: 17px/1.5 "Helvetica Neue", Inter, system-ui, sans-serif;
        }
        a {
          color: inherit;
          text-decoration: none;
        }
        nav {
          position: fixed;
          top: 12px;
          left: 16px;
          right: 16px;
          z-index: 9;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .logo {
          font-size: 1.35rem;
          font-weight: 600;
          letter-spacing: -0.04em;
          background: var(--paper);
          padding: 5px 12px;
          border-radius: 8px;
        }
        .pills {
          display: flex;
          gap: 6px;
        }
        .pill {
          background: #fffc;
          backdrop-filter: blur(8px);
          padding: 8px 13px;
          border-radius: 8px;
          font-size: 0.78rem;
          font-weight: 600;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          transition: transform 0.16s, background 0.16s;
        }
        .pill:active {
          transform: scale(0.96);
        }
        .dark {
          background: var(--ink);
          color: #fff;
        }
        .fly {
          height: 320vh;
        }
        .view {
          position: sticky;
          top: 0;
          height: 100vh;
          height: 100svh;
          overflow: hidden;
          perspective: 700px;
        }
        #world {
          position: absolute;
          left: 50%;
          top: 44%;
          transform-style: preserve-3d;
        }
        .p {
          position: absolute;
          width: 300px;
          height: 190px;
          margin: -95px -150px;
          border-radius: 8px;
          padding: 20px;
          background: var(--c);
          color: var(--f);
          box-shadow: 0 20px 50px #2a1c0a33;
        }
        .p b {
          display: block;
          font-size: 30px;
          line-height: 1.05;
          letter-spacing: -0.03em;
        }
        .p i {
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
        h1 {
          position: absolute;
          left: 20px;
          bottom: 56px;
          font-size: clamp(2.7rem, 7.5vw, 6.4rem);
          font-weight: 500;
          line-height: 0.98;
          letter-spacing: -0.055em;
          text-shadow: 0 0 30px var(--paper), 0 0 60px var(--paper);
        }
        .sub {
          position: absolute;
          left: 22px;
          bottom: 18px;
          font-size: 0.9rem;
          color: var(--mut);
        }
        .night {
          background: var(--night);
          color: #fff;
          padding: 96px 20px;
          text-align: center;
        }
        h2 {
          font-size: clamp(2.1rem, 5vw, 4rem);
          font-weight: 500;
          line-height: 1.02;
          letter-spacing: -0.045em;
        }
        .screen {
          max-width: 900px;
          margin: 40px auto 16px;
          aspect-ratio: 16/10;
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
        .screen:active {
          transform: scale(0.99);
        }
        .screen strong {
          font-size: clamp(2rem, 7vw, 5rem);
          font-weight: 500;
          letter-spacing: -0.05em;
          line-height: 1;
        }
        .list {
          max-width: 1100px;
          margin: auto;
          padding: 96px 20px;
        }
        .row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          align-items: baseline;
          border-top: 1px solid #17150f33;
          padding: 28px 0;
        }
        .row p {
          color: var(--mut);
        }
        .end {
          background: var(--acc);
          padding: 96px 20px 28px;
        }
        .end .pill {
          display: inline-block;
          margin-top: 28px;
          padding: 14px 22px;
        }
        footer {
          display: flex;
          justify-content: space-between;
          margin-top: 80px;
          font-size: 0.85rem;
        }
        @media (max-width: 600px) {
          .row {
            grid-template-columns: 1fr;
            gap: 6px;
          }
          .wide {
            display: none;
          }
          h1 {
            bottom: 76px;
          }
          .sub {
            right: 20px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .fly {
            height: 100vh;
          }
          html {
            scroll-behavior: auto;
          }
        }
      `}</style>

      <nav>
        <Link className="logo" href="/">
          GlassDeck°
        </Link>
        <div className="pills">
          <a className="pill wide" href="#try">
            Preview
          </a>
          {loggedIn ? (
            <Link className="pill dark" href="/app">
              Open app
            </Link>
          ) : (
            <>
              <Link className="pill" href="/login">
                Sign in
              </Link>
              <Link className="pill dark" href="/register">
                Join beta
              </Link>
            </>
          )}
        </div>
      </nav>

      <main>
        <div className="fly">
          <div className="view">
            <div id="world" aria-hidden="true" />
            <h1>
              Slides that live
              <br />
              in your browser.
            </h1>
            <p className="sub">GlassDeck public beta. By students, for students.</p>
          </div>
        </div>

        <section className="night" id="try">
          <h2>Click to present.</h2>
          <button className="screen" id="screen" type="button">
            <strong id="t">Your next talk starts here.</strong>
          </button>
          <p>A small preview on this page, not the editor itself.</p>
        </section>

        <section className="list">
          <div className="row">
            <h2>Edit</h2>
            <p>Build your slides right in the browser.</p>
          </div>
          <div className="row">
            <h2>Present</h2>
            <p>Show your deck from the same place you made it.</p>
          </div>
          <div className="row">
            <h2>Save</h2>
            <p>Keep your work and come back to it.</p>
          </div>
          <div className="row">
            <h2>Download .gd</h2>
            <p>Take your deck with you as a GlassDeck file.</p>
          </div>
        </section>

        <section className="end">
          <h2>
            It’s a beta.
            <br />
            Help us shape it.
          </h2>
          <p>Expect bugs, missing features and fast updates.</p>
          <Link className="pill dark" href={loggedIn ? "/app" : "/register"}>
            {loggedIn ? "Open app" : "Start free in beta"}
          </Link>
          <footer>
            <span>© 2026 GlassDeck · Beta · By students, for students</span>
            <Link href="/legal">Legal</Link>
          </footer>
        </section>
      </main>
    </>
  );
}
