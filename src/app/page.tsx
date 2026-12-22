"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import "./landing.css";

/** Exact GlassDeck landing page HTML — not a template. */
export default function Home() {
  const { data: session, status } = useSession();
  const loggedIn = status === "authenticated" && !!session;
  const startHref = loggedIn ? "/app" : "/register";

  useEffect(() => {
    document.documentElement.classList.add("gd-landing");

    const W = document.getElementById("world");
    const fly = document.querySelector(".gd-lp .fly") as HTMLElement | null;
    if (!W || !fly) {
      return () => document.documentElement.classList.remove("gd-landing");
    }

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
      d.style.setProperty("--c", c[0]);
      d.style.setProperty("--f", c[1]);
      d.style.background = c[0];
      d.style.color = c[1];
      d.innerHTML = `<b>${titles[k % titles.length]}</b><i></i>`;
      W.append(d);
      return d;
    });

    let on = true;
    let raf = 0;

    function draw(ms: number) {
      const cam = window.scrollY * 1.4 + (still ? 0 : ms * 0.03);
      const x = Math.max(230, window.innerWidth * 0.42);
      P.forEach((d, k) => {
        const z = ((k * GAP + cam) % LEN) - LEN + 450;
        const side = k % 2 ? 1 : -1;
        const y = [-150, 70, -20, 150][k % 4];
        d.style.transform = `translate3d(${side * x}px,${y}px,${z}px) rotateY(${-side * 68}deg)`;
        d.style.opacity = String(Math.min(1, (z + LEN - 450) / 1400));
      });
      if (!still && fly.getBoundingClientRect().bottom > 0) {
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
      window.removeEventListener("scroll", onScroll);
      sc?.removeEventListener("click", onClick);
      document.documentElement.classList.remove("gd-landing");
    };
  }, []);

  return (
    <div className="gd-lp">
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
            <h1 className="hero-title">
              Slides that live
              <br />
              in your browser.
            </h1>
            <p className="hero-sub">GlassDeck public beta. By students, for students.</p>
          </div>
        </div>

        <section className="night" id="try">
          <h2>Click to present.</h2>
          <button className="screen" id="screen" type="button">
            <strong id="t">Your next talk starts here.</strong>
          </button>
          <p style={{ opacity: 0.75, marginTop: 8 }}>
            A small preview on this page, not the editor itself.
          </p>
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
          <Link className="pill dark" href={startHref}>
            {loggedIn ? "Open app" : "Start free in beta"}
          </Link>
          <footer>
            <span>© 2026 GlassDeck · Beta · By students, for students</span>
            <Link href="/legal">Legal</Link>
          </footer>
        </section>
      </main>
    </div>
  );
}
