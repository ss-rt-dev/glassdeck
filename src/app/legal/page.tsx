"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type Tab = "imprint" | "privacy" | "terms";

const TABS: { id: Tab; label: string }[] = [
  { id: "imprint", label: "Imprint" },
  { id: "privacy", label: "Privacy" },
  { id: "terms", label: "Terms" },
];

const SIDEBARS: Record<Tab, { id: string; label: string }[]> = {
  imprint: [
    { id: "provider", label: "Service provider" },
    { id: "dsa", label: "DSA contact point" },
    { id: "content", label: "Responsible for content" },
    { id: "dispute", label: "Consumer dispute resolution" },
    { id: "disclaimer", label: "Disclaimer" },
  ],
  privacy: [
    { id: "controller", label: "1. Controller" },
    { id: "data", label: "2. Data we process" },
    { id: "purposes", label: "3. Purposes and legal bases" },
    { id: "processors", label: "4. Processors / services" },
    { id: "retention", label: "5. Storage period" },
    { id: "rights", label: "6. Your rights" },
  ],
  terms: [
    { id: "scope", label: "1. Scope" },
    { id: "service", label: "2. Service" },
    { id: "duties", label: "3. User duties" },
    { id: "prohibited", label: "4. Prohibited use" },
    { id: "liability", label: "5. Liability" },
    { id: "odr", label: "6. Dispute resolution" },
  ],
};

function IconDoc({ active }: { active?: boolean }) {
  const c = active ? "#93c5fd" : "#6b7f9e";
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" stroke={c} strokeWidth="1.7" />
      <path d="M14 3v5h5" stroke={c} strokeWidth="1.7" />
      <path d="M9 13h6M9 17h4" stroke={c} strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
function IconShield({ active }: { active?: boolean }) {
  const c = active ? "#93c5fd" : "#6b7f9e";
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 3l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z" stroke={c} strokeWidth="1.7" />
      <path d="M9 12l2 2 4-4" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function IconList({ active }: { active?: boolean }) {
  const c = active ? "#93c5fd" : "#6b7f9e";
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M8 7h12M8 12h12M8 17h12" stroke={c} strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="4.5" cy="7" r="1.2" fill={c} />
      <circle cx="4.5" cy="12" r="1.2" fill={c} />
      <circle cx="4.5" cy="17" r="1.2" fill={c} />
    </svg>
  );
}

export default function LegalPage() {
  const [tab, setTab] = useState<Tab>("imprint");
  const [section, setSection] = useState(SIDEBARS.imprint[0].id);
  const sidebar = useMemo(() => SIDEBARS[tab], [tab]);

  function switchTab(next: Tab) {
    setTab(next);
    setSection(SIDEBARS[next][0].id);
  }

  function goSection(id: string) {
    setSection(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="legal-page">
      <div className="legal-bg" aria-hidden>
        <div className="orb a" />
        <div className="orb b" />
      </div>

      <header className="legal-top">
        <Link href="/" className="legal-brand">
          <svg width="18" height="18" viewBox="0 0 36 36" fill="none" aria-hidden>
            <rect x="2" y="2" width="14" height="14" rx="3" fill="#60a5fa" />
            <rect x="20" y="2" width="14" height="14" rx="3" fill="#3b82f6" />
            <rect x="2" y="20" width="14" height="14" rx="3" fill="#2563eb" />
            <rect x="20" y="20" width="14" height="14" rx="3" fill="#1d4ed8" />
          </svg>
          GlassDeck
        </Link>
        <div className="legal-top-actions">
          <Link href="/" className="btn-ghost">Home</Link>
          <Link href="/app" className="btn-solid">Editor →</Link>
        </div>
      </header>

      <main className="legal-main">
        <p className="legal-kicker">— Legal</p>
        <h1 className="legal-title">
          Legal
          <br />
          documentation
        </h1>
        <p className="legal-intro">
          These policies and terms govern the use of GlassDeck. Please take a moment to read them.
        </p>

        <div className="legal-shell">
          <div className="legal-tabs">
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`legal-tab${active ? " active" : ""}`}
                  onClick={() => switchTab(t.id)}
                >
                  {t.id === "imprint" && <IconDoc active={active} />}
                  {t.id === "privacy" && <IconShield active={active} />}
                  {t.id === "terms" && <IconList active={active} />}
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="legal-body">
            <aside className="legal-side">
              <div className="side-label">Overview</div>
              {sidebar.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`side-item${section === s.id ? " active" : ""}`}
                  onClick={() => goSection(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </aside>

            <article className="legal-content">
              {tab === "imprint" && <Imprint />}
              {tab === "privacy" && <Privacy />}
              {tab === "terms" && <Terms />}
            </article>
          </div>
        </div>

        <p className="legal-note">
          Provider details match{" "}
          <a href="https://www.netberg-host.de/legal" target="_blank" rel="noreferrer">
            netberg-host.de/legal
          </a>
          . Privacy and terms are adapted for GlassDeck.
        </p>
      </main>

      <style>{`
        .legal-page {
          min-height: 100vh;
          background: #050810;
          color: #eef3ff;
          font-family: Inter, system-ui, -apple-system, sans-serif;
          position: relative;
          z-index: 1;
          overflow: auto;
        }
        .legal-bg {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          background:
            radial-gradient(ellipse 70% 45% at 15% -5%, rgba(37,99,235,0.22), transparent 55%),
            radial-gradient(ellipse 50% 40% at 90% 10%, rgba(99,102,241,0.14), transparent 50%),
            linear-gradient(180deg, #050810 0%, #070b16 50%, #050810 100%);
        }
        .orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(70px);
          opacity: 0.35;
        }
        .orb.a { width: 360px; height: 360px; left: -80px; top: 120px; background: rgba(37,99,235,0.5); }
        .orb.b { width: 300px; height: 300px; right: -60px; bottom: 10%; background: rgba(56,189,248,0.25); }
        .legal-top, .legal-main { position: relative; z-index: 1; }
        .legal-top {
          max-width: 1100px;
          margin: 0 auto;
          padding: 18px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .legal-brand {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #eef3ff;
          text-decoration: none;
          font-weight: 650;
          font-size: 15px;
        }
        .legal-top-actions { display: flex; gap: 8px; flex-wrap: wrap; }
        .btn-ghost, .btn-solid {
          padding: 8px 14px;
          border-radius: 999px;
          font-size: 13px;
          text-decoration: none;
          font-weight: 500;
        }
        .btn-ghost {
          border: 1px solid rgba(96,165,250,0.22);
          color: #dbe7ff;
          background: rgba(255,255,255,0.03);
        }
        .btn-solid {
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          color: #fff;
          box-shadow: 0 8px 20px rgba(37,99,235,0.3);
        }
        .legal-main {
          max-width: 980px;
          margin: 0 auto;
          padding: 28px 20px 72px;
        }
        .legal-kicker {
          font-size: 12px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #60a5fa;
          margin-bottom: 16px;
          font-weight: 600;
        }
        .legal-title {
          font-size: clamp(2.4rem, 6vw, 3.6rem);
          line-height: 1.05;
          font-weight: 650;
          letter-spacing: -0.03em;
          margin-bottom: 16px;
          color: #f4f7ff;
        }
        .legal-intro {
          max-width: 440px;
          color: #9aacc8;
          line-height: 1.6;
          font-size: 15px;
          margin-bottom: 28px;
        }
        .legal-shell {
          border-radius: 18px;
          border: 1px solid rgba(96,165,250,0.16);
          background: rgba(10, 16, 32, 0.88);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          overflow: hidden;
          box-shadow: 0 20px 50px rgba(0,0,0,0.35);
        }
        .legal-tabs {
          display: flex;
          gap: 4px;
          padding: 10px 12px 0;
          border-bottom: 1px solid rgba(96,165,250,0.12);
          overflow-x: auto;
        }
        .legal-tab {
          appearance: none;
          border: none;
          background: transparent;
          color: #6b7f9e;
          font: inherit;
          font-size: 13.5px;
          padding: 12px 14px;
          cursor: pointer;
          border-bottom: 2px solid transparent;
          white-space: nowrap;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .legal-tab.active {
          color: #e0ecff;
          border-bottom-color: #3b82f6;
        }
        .legal-body {
          display: grid;
          grid-template-columns: 220px 1fr;
          min-height: 420px;
        }
        .legal-side {
          padding: 16px 12px;
          border-right: 1px solid rgba(96,165,250,0.1);
        }
        .side-label {
          font-size: 11px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #6b7f9e;
          padding: 6px 10px 10px;
        }
        .side-item {
          width: 100%;
          text-align: left;
          appearance: none;
          border: none;
          background: transparent;
          color: #8fa3c2;
          font: inherit;
          font-size: 13px;
          padding: 10px 12px;
          border-radius: 10px;
          cursor: pointer;
          line-height: 1.35;
        }
        .side-item.active {
          background: rgba(59,130,246,0.14);
          color: #e0ecff;
          box-shadow: inset 0 0 0 1px rgba(96,165,250,0.2);
        }
        .side-item:hover { color: #e0ecff; }
        .legal-content { padding: 22px 22px 32px; }
        .content-head {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          align-items: baseline;
          margin-bottom: 18px;
        }
        .content-head h2 {
          font-size: 1.8rem;
          font-weight: 650;
          letter-spacing: -0.02em;
          color: #f4f7ff;
        }
        .updated { font-size: 12px; color: #6b7f9e; }
        .legal-content h3 {
          font-size: 1.05rem;
          font-weight: 650;
          margin: 26px 0 10px;
          color: #e0ecff;
          scroll-margin-top: 20px;
        }
        .legal-content p, .legal-content li {
          font-size: 14.5px;
          line-height: 1.65;
          color: #9aacc8;
        }
        .legal-content ul {
          padding-left: 18px;
          display: grid;
          gap: 8px;
          margin: 8px 0;
        }
        .card {
          margin-top: 12px;
          border-radius: 14px;
          border: 1px solid rgba(96,165,250,0.14);
          background: rgba(8, 12, 24, 0.75);
          overflow: hidden;
        }
        .card-title {
          padding: 12px 14px;
          font-size: 11px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #6b7f9e;
          border-bottom: 1px solid rgba(96,165,250,0.1);
        }
        .row {
          display: grid;
          grid-template-columns: 140px 1fr;
          gap: 12px;
          padding: 12px 14px;
          border-top: 1px solid rgba(96,165,250,0.07);
          font-size: 13.5px;
          line-height: 1.5;
        }
        .row:first-of-type { border-top: none; }
        .row .k { color: #6b7f9e; font-weight: 600; }
        .row .v { color: #e0ecff; white-space: pre-line; }
        .row a { color: #93c5fd; text-decoration: none; }
        .row a:hover { text-decoration: underline; }
        .legal-note { margin-top: 22px; font-size: 12px; color: #6b7f9e; }
        .legal-note a { color: #93c5fd; }
        @media (max-width: 800px) {
          .legal-body { grid-template-columns: 1fr; }
          .legal-side { border-right: none; border-bottom: 1px solid rgba(96,165,250,0.1); }
          .row { grid-template-columns: 1fr; gap: 4px; }
        }
      `}</style>
    </div>
  );
}

function Card({ title, rows }: { title: string; rows: [string, React.ReactNode][] }) {
  return (
    <div className="card">
      <div className="card-title">{title}</div>
      {rows.map(([k, v]) => (
        <div className="row" key={k}>
          <div className="k">{k}</div>
          <div className="v">{v}</div>
        </div>
      ))}
    </div>
  );
}

function Imprint() {
  return (
    <>
      <div className="content-head">
        <h2>Imprint</h2>
        <span className="updated">Last updated: 13 December 2026</span>
      </div>

      <h3 id="provider">Service provider</h3>
      <Card
        title="Contact channels"
        rows={[
          ["Provider", "Justin Scheer · NetBerg Host"],
          ["Status", "Private project / natural person\nNo registered business, no commercial register entry"],
          ["Address", "Op der Haaptstroos 31\n9198 Ell\nLuxembourg"],
          ["Email", <a key="m" href="mailto:netberghost@gmail.com">netberghost@gmail.com</a>],
          ["Phone", <a key="t" href="tel:+352621399411">+352 621 399 411</a>],
          ["Discord", <a key="d" href="https://discord.gg/pQcPuvV7RV" target="_blank" rel="noreferrer">discord.gg/pQcPuvV7RV</a>],
          ["Website", <a key="w" href="https://www.netberg-host.de/" target="_blank" rel="noreferrer">www.netberg-host.de</a>],
        ]}
      />
      <p style={{ marginTop: 12 }}>No VAT ID is available. The provider is established in Luxembourg.</p>

      <h3 id="dsa">DSA contact point</h3>
      <p>
        Central contact point for authorities and users under Art. 11 and Art. 12 of Regulation (EU)
        2022/2065 (Digital Services Act – DSA):
      </p>
      <Card
        title="Contact channels"
        rows={[
          ["Email", <a key="m2" href="mailto:netberghost@gmail.com">netberghost@gmail.com</a>],
          ["Discord", <a key="d2" href="https://discord.gg/pQcPuvV7RV" target="_blank" rel="noreferrer">Support / Tickets</a>],
          ["Languages", "German, English"],
        ]}
      />
      <p style={{ marginTop: 12 }}>
        Reports about unlawful content, authority requests and other DSA-related notices can be sent
        to this contact point.
      </p>

      <h3 id="content">Responsible for content</h3>
      <Card
        title="Postal address"
        rows={[
          ["Name", "Justin Scheer"],
          ["Address", "Op der Haaptstroos 31\n9198 Ell\nLuxembourg"],
        ]}
      />

      <h3 id="dispute">Consumer dispute resolution</h3>
      <p>
        The European Commission provides a platform for online dispute resolution (ODR):{" "}
        <a href="https://ec.europa.eu/consumers/odr/" target="_blank" rel="noreferrer">
          https://ec.europa.eu/consumers/odr/
        </a>
      </p>
      <p style={{ marginTop: 10 }}>
        We are neither obliged nor willing to participate in dispute resolution proceedings before a
        consumer arbitration board.
      </p>

      <h3 id="disclaimer">Disclaimer</h3>
      <p>
        <strong style={{ color: "#e0ecff" }}>Content:</strong> As provider we are responsible for our
        own content on these pages under general law. For information stored or transmitted by users
        (e.g. presentations), statutory rules apply. When we become aware of concrete legal
        violations, we remove or restrict access to such content where technically and legally
        possible and reasonable.
      </p>
      <p style={{ marginTop: 10 }}>
        <strong style={{ color: "#e0ecff" }}>Links:</strong> These pages may contain links to
        third-party websites. We have no influence on their content. Responsibility always lies with
        the respective provider.
      </p>
      <p style={{ marginTop: 10 }}>
        <strong style={{ color: "#e0ecff" }}>Copyright:</strong> Content and works created by the
        provider are protected by copyright. Reproduction, adaptation and distribution beyond
        statutory limits require the written consent of the provider.
      </p>
    </>
  );
}

function Privacy() {
  return (
    <>
      <div className="content-head">
        <h2>Privacy</h2>
        <span className="updated">Last updated: 13 December 2026</span>
      </div>

      <h3 id="controller">1. Controller</h3>
      <Card
        title="Controller"
        rows={[
          ["Name", "Justin Scheer · NetBerg Host"],
          ["Status", "Private project / natural person"],
          ["Address", "Op der Haaptstroos 31, 9198 Ell, Luxembourg"],
          ["Email", <a key="m" href="mailto:netberghost@gmail.com">netberghost@gmail.com</a>],
          ["Phone", <a key="t" href="tel:+352621399411">+352 621 399 411</a>],
        ]}
      />

      <h3 id="data">2. Data we process</h3>
      <ul>
        <li><strong>Account data:</strong> email, name, password hash</li>
        <li><strong>Presentations:</strong> titles, slide content, notes, themes and related account data</li>
        <li><strong>Technical logs:</strong> login times, IP address, basic request data for security and operation</li>
        <li><strong>Preferences:</strong> session and UI data stored locally in the browser (e.g. language)</li>
      </ul>

      <h3 id="purposes">3. Purposes and legal bases</h3>
      <p>
        Processing is carried out to provide GlassDeck (accounts, editor, cloud storage, presentation
        features), to keep the service secure, and to communicate with you.
      </p>
      <p style={{ marginTop: 10 }}>
        Legal bases are in particular Art. 6(1)(b) GDPR (contract / pre-contractual steps) and Art.
        6(1)(f) GDPR (legitimate interest in secure operation).
      </p>

      <h3 id="processors">4. Processors / services</h3>
      <ul>
        <li><strong>Vercel Inc.</strong> – hosting and delivery of the website. Legal basis: Art. 6(1)(f) GDPR.</li>
        <li><strong>Supabase</strong> – authentication and database for accounts and presentations, where used.</li>
        <li><strong>Google Fonts</strong> – Inter typeface; Google may process the IP address when fonts are loaded. Legal basis: Art. 6(1)(f) GDPR.</li>
      </ul>
      <p style={{ marginTop: 10 }}>No advertising trackers or analytics for marketing purposes are used.</p>

      <h3 id="retention">5. Storage period</h3>
      <p>
        Account and presentation data are stored while your account is active. Support messages and
        logs are kept only as long as needed for support and security. Statutory retention duties
        remain unaffected.
      </p>

      <h3 id="rights">6. Your rights</h3>
      <p>
        Under applicable law you may have rights of access, rectification, erasure, restriction, data
        portability and objection. You may lodge a complaint with a supervisory authority (in
        Luxembourg, among others, the CNPD).
      </p>
      <p style={{ marginTop: 10 }}>
        Requests: <a href="mailto:netberghost@gmail.com">netberghost@gmail.com</a> or via Discord support.
      </p>
    </>
  );
}

function Terms() {
  return (
    <>
      <div className="content-head">
        <h2>Terms of use</h2>
        <span className="updated">Last updated: 13 December 2026</span>
      </div>

      <h3 id="scope">1. Scope</h3>
      <p>
        These terms apply to the use of GlassDeck (provider: Justin Scheer, NetBerg Host – private
        project / natural person, Op der Haaptstroos 31, 9198 Ell, Luxembourg, email:{" "}
        <a href="mailto:netberghost@gmail.com">netberghost@gmail.com</a>). By registering or using the
        service you accept these terms.
      </p>

      <h3 id="service">2. Service</h3>
      <p>
        GlassDeck provides, subject to availability, a web-based tool to create and present slides,
        including optional cloud storage. There is no claim to uninterrupted availability, specific
        features, or permanent continuation of the offer. The service may be changed or discontinued
        at any time.
      </p>

      <h3 id="duties">3. User duties</h3>
      <p>
        You are responsible for your credentials and for the content of your presentations. Passwords
        must be kept secret. Unlawful, harassing, or infrastructure-abusive use is prohibited.
      </p>

      <h3 id="prohibited">4. Prohibited use</h3>
      <p>
        Prohibited in particular: unlawful content, malware, attacks on third parties, spam, and
        circumvention of security mechanisms. In case of violations, accounts and content may be
        blocked or deleted.
      </p>

      <h3 id="liability">5. Liability</h3>
      <p>
        Where the service is provided free of charge, liability is limited — to the extent permitted
        by law — to intent and gross negligence. We accept no liability for data loss, outages, or
        damage caused by user content, unless mandatory law provides otherwise.
      </p>

      <h3 id="odr">6. Dispute resolution</h3>
      <p>
        The EU Commission provides an online dispute resolution platform:{" "}
        <a href="https://ec.europa.eu/consumers/odr/" target="_blank" rel="noreferrer">
          https://ec.europa.eu/consumers/odr/
        </a>
        . We are neither obliged nor willing to participate in dispute resolution before a consumer
        arbitration board.
      </p>
    </>
  );
}
