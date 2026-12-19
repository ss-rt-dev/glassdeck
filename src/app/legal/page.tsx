import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Legal – GlassDeck",
  description: "Impressum, privacy policy and terms for GlassDeck.",
};

export default function LegalPage() {
  return (
    <div
      style={{
        position: "relative",
        zIndex: 1,
        minHeight: "100vh",
        overflow: "auto",
        background: "#050810",
        color: "#eef3ff",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      }}
    >
      <div style={{ maxWidth: 820, margin: "0 auto", padding: "28px 20px 64px" }}>
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 32,
          }}
        >
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              color: "#eef3ff",
              textDecoration: "none",
              fontWeight: 650,
              fontSize: 15,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 36 36" fill="none" aria-hidden>
              <rect x="2" y="2" width="14" height="14" rx="3" fill="#60a5fa" />
              <rect x="20" y="2" width="14" height="14" rx="3" fill="#3b82f6" />
              <rect x="2" y="20" width="14" height="14" rx="3" fill="#2563eb" />
              <rect x="20" y="20" width="14" height="14" rx="3" fill="#1d4ed8" />
            </svg>
            GlassDeck
          </Link>
          <Link href="/" style={{ color: "#93a4c3", textDecoration: "none", fontSize: 13 }}>
            ← Home
          </Link>
        </header>

        <p
          style={{
            fontSize: 11,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#60a5fa",
            fontWeight: 600,
            marginBottom: 10,
          }}
        >
          Legal
        </p>
        <h1
          style={{
            fontSize: "clamp(1.8rem, 4vw, 2.4rem)",
            fontWeight: 650,
            letterSpacing: "-0.03em",
            marginBottom: 12,
          }}
        >
          Legal documentation
        </h1>
        <p style={{ color: "#9aacc8", lineHeight: 1.65, marginBottom: 28, maxWidth: 560 }}>
          These policies and terms govern the use of GlassDeck. Please take a moment to read them.
        </p>

        <nav
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            marginBottom: 36,
          }}
        >
          {[
            ["#impressum", "Impressum"],
            ["#privacy", "Privacy"],
            ["#terms", "Terms"],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              style={{
                padding: "8px 14px",
                borderRadius: 999,
                border: "1px solid rgba(96,165,250,0.22)",
                color: "#dbe7ff",
                textDecoration: "none",
                fontSize: 13,
                background: "rgba(255,255,255,0.04)",
              }}
            >
              {label}
            </a>
          ))}
        </nav>

        {/* IMPRESSUM */}
        <section id="impressum" style={{ marginBottom: 48 }}>
          <h2 style={h2}>Impressum</h2>
          <p style={muted}>Last updated: 13 December 2026</p>

          <h3 style={h3}>Service provider</h3>
          <Info
            rows={[
              ["Provider", "Justin Scheer · NetBerg Host"],
              ["Status", "Private project / natural person\nNo registered business, no commercial register entry"],
              ["Address", "Op der Haaptstroos 31\n9198 Ell\nLuxembourg"],
              ["Email", "netberghost@gmail.com"],
              ["Phone", "+352 621 399 411"],
              ["Discord", "discord.gg/pQcPuvV7RV"],
              ["Website", "www.netberg-host.de"],
            ]}
          />
          <p style={{ ...body, marginTop: 12 }}>
            No VAT ID is available. The provider is established in Luxembourg.
          </p>

          <h3 style={h3}>DSA contact point</h3>
          <p style={body}>
            Central contact point for authorities and users under Art. 11 and Art. 12 of Regulation
            (EU) 2022/2065 (Digital Services Act – DSA):
          </p>
          <Info
            rows={[
              ["Email", "netberghost@gmail.com"],
              ["Discord", "Support / Tickets (discord.gg/pQcPuvV7RV)"],
              ["Languages", "German, English"],
            ]}
          />
          <p style={{ ...body, marginTop: 12 }}>
            Reports about unlawful content, authority requests and other DSA-related notices can be
            sent to this contact point.
          </p>

          <h3 style={h3}>Responsible for content</h3>
          <Info
            rows={[
              ["Name", "Justin Scheer"],
              ["Address", "Op der Haaptstroos 31\n9198 Ell\nLuxembourg"],
            ]}
          />

          <h3 style={h3}>Consumer dispute resolution</h3>
          <p style={body}>
            The European Commission provides a platform for online dispute resolution (ODR):{" "}
            <a href="https://ec.europa.eu/consumers/odr/" style={link} target="_blank" rel="noreferrer">
              https://ec.europa.eu/consumers/odr/
            </a>
          </p>
          <p style={{ ...body, marginTop: 10 }}>
            We are neither obliged nor willing to participate in dispute resolution proceedings before
            a consumer arbitration board.
          </p>

          <h3 style={h3}>Disclaimer</h3>
          <p style={body}>
            <strong style={{ color: "#eef3ff" }}>Content:</strong> As provider we are responsible for
            our own content on these pages under general law. For information stored or transmitted by
            users (e.g. presentations), statutory rules apply. When we become aware of concrete
            legal violations, we remove or restrict access to such content where technically and
            legally possible and reasonable.
          </p>
          <p style={{ ...body, marginTop: 10 }}>
            <strong style={{ color: "#eef3ff" }}>Links:</strong> These pages may contain links to
            third-party websites. We have no influence on their content. Responsibility always lies
            with the respective provider.
          </p>
          <p style={{ ...body, marginTop: 10 }}>
            <strong style={{ color: "#eef3ff" }}>Copyright:</strong> Content and works created by the
            provider are protected by copyright. Reproduction, adaptation and distribution beyond
            statutory limits require the written consent of the provider.
          </p>
        </section>

        {/* PRIVACY */}
        <section id="privacy" style={{ marginBottom: 48 }}>
          <h2 style={h2}>Privacy</h2>
          <p style={muted}>Last updated: 13 December 2026</p>

          <h3 style={h3}>1. Controller</h3>
          <Info
            rows={[
              ["Name", "Justin Scheer · NetBerg Host"],
              ["Status", "Private project / natural person"],
              ["Address", "Op der Haaptstroos 31, 9198 Ell, Luxembourg"],
              ["Email", "netberghost@gmail.com"],
              ["Phone", "+352 621 399 411"],
            ]}
          />

          <h3 style={h3}>2. Data we process</h3>
          <ul style={list}>
            <li>
              <strong>Account data:</strong> email, name, password hash (if credentials login is used)
            </li>
            <li>
              <strong>Presentations:</strong> titles, slide content, notes, themes and related file
              data stored in your account
            </li>
            <li>
              <strong>Technical logs:</strong> login times, IP address, basic request data as needed
              for security and operation
            </li>
            <li>
              <strong>Preferences:</strong> session and UI preferences stored locally in the browser
              (e.g. language)
            </li>
          </ul>

          <h3 style={h3}>3. Purposes and legal bases</h3>
          <p style={body}>
            Processing is carried out to provide GlassDeck (accounts, editor, cloud storage,
            presentation features), to keep the service secure, and to communicate with you.
          </p>
          <p style={{ ...body, marginTop: 10 }}>
            Legal bases are in particular Art. 6(1)(b) GDPR (contract / pre-contractual steps) and
            Art. 6(1)(f) GDPR (legitimate interest in secure operation).
          </p>

          <h3 style={h3}>4. Processors / services</h3>
          <ul style={list}>
            <li>
              <strong>Vercel Inc.</strong> – hosting and delivery of the website. Legal basis: Art.
              6(1)(f) GDPR.
            </li>
            <li>
              <strong>Supabase</strong> – authentication and database for accounts and presentations,
              where used.
            </li>
            <li>
              <strong>Google Fonts</strong> – Inter typeface; Google may process the IP address when
              fonts are loaded. Legal basis: Art. 6(1)(f) GDPR.
            </li>
          </ul>
          <p style={{ ...body, marginTop: 10 }}>
            No advertising trackers or analytics for marketing purposes are used.
          </p>

          <h3 style={h3}>5. Storage period</h3>
          <p style={body}>
            Account and presentation data are stored while your account is active. Support messages
            and logs are kept only as long as needed for support and security. Statutory retention
            duties remain unaffected.
          </p>

          <h3 style={h3}>6. Your rights</h3>
          <p style={body}>
            Under applicable law you may have rights of access, rectification, erasure, restriction,
            data portability and objection. You may lodge a complaint with a supervisory authority
            (in Luxembourg, among others, the CNPD).
          </p>
          <p style={{ ...body, marginTop: 10 }}>
            Requests:{" "}
            <a href="mailto:netberghost@gmail.com" style={link}>
              netberghost@gmail.com
            </a>
            {" "}or via Discord support.
          </p>
        </section>

        {/* TERMS */}
        <section id="terms" style={{ marginBottom: 24 }}>
          <h2 style={h2}>Terms of use</h2>
          <p style={muted}>Last updated: 13 December 2026</p>

          <h3 style={h3}>1. Scope</h3>
          <p style={body}>
            These terms apply to the use of GlassDeck (provider: Justin Scheer, NetBerg Host – private
            project / natural person, Op der Haaptstroos 31, 9198 Ell, Luxembourg, email:{" "}
            netberghost@gmail.com). By registering or using the service you accept these terms.
          </p>

          <h3 style={h3}>2. Service</h3>
          <p style={body}>
            GlassDeck provides, subject to availability, a web-based tool to create and present
            slides, including optional cloud storage. There is no claim to uninterrupted availability,
            specific features, or permanent continuation of the offer. The service may be changed or
            discontinued at any time.
          </p>

          <h3 style={h3}>3. User duties</h3>
          <p style={body}>
            You are responsible for your credentials and for the content of your presentations.
            Passwords must be kept secret. Unlawful, harassing, or infrastructure-abusive use is
            prohibited.
          </p>

          <h3 style={h3}>4. Prohibited use</h3>
          <p style={body}>
            Prohibited in particular: unlawful content, malware, attacks on third parties, spam,
            and circumvention of security mechanisms. In case of violations, accounts and content may
            be blocked or deleted.
          </p>

          <h3 style={h3}>5. Liability</h3>
          <p style={body}>
            Where the service is provided free of charge, liability is limited — to the extent
            permitted by law — to intent and gross negligence. We accept no liability for data loss,
            outages, or damage caused by user content, unless mandatory law provides otherwise.
          </p>

          <h3 style={h3}>6. Dispute resolution</h3>
          <p style={body}>
            The EU Commission provides an online dispute resolution platform:{" "}
            <a href="https://ec.europa.eu/consumers/odr/" style={link} target="_blank" rel="noreferrer">
              https://ec.europa.eu/consumers/odr/
            </a>
            . We are neither obliged nor willing to participate in dispute resolution before a
            consumer arbitration board.
          </p>
        </section>

        <p style={{ ...muted, marginTop: 32 }}>
          Based on the legal information published at{" "}
          <a href="https://www.netberg-host.de/legal" style={link} target="_blank" rel="noreferrer">
            netberg-host.de/legal
          </a>
          , adapted for GlassDeck.
        </p>
      </div>
    </div>
  );
}

function Info({ rows }: { rows: [string, string][] }) {
  return (
    <div
      style={{
        borderRadius: 14,
        border: "1px solid rgba(96,165,250,0.14)",
        background: "rgba(10, 16, 32, 0.85)",
        overflow: "hidden",
        marginTop: 10,
      }}
    >
      {rows.map(([k, v]) => (
        <div
          key={k}
          style={{
            display: "grid",
            gridTemplateColumns: "140px 1fr",
            gap: 12,
            padding: "12px 14px",
            borderTop: "1px solid rgba(96,165,250,0.08)",
            fontSize: 13.5,
            lineHeight: 1.5,
          }}
        >
          <div style={{ color: "#6b7f9e", fontWeight: 600 }}>{k}</div>
          <div style={{ color: "#e0ecff", whiteSpace: "pre-line" }}>
            {k === "Email" ? (
              <a href={`mailto:${v}`} style={link}>
                {v}
              </a>
            ) : k === "Phone" ? (
              <a href={`tel:${v.replace(/\s/g, "")}`} style={link}>
                {v}
              </a>
            ) : k === "Discord" ? (
              <a href="https://discord.gg/pQcPuvV7RV" style={link} target="_blank" rel="noreferrer">
                {v}
              </a>
            ) : k === "Website" ? (
              <a href="https://www.netberg-host.de/" style={link} target="_blank" rel="noreferrer">
                {v}
              </a>
            ) : (
              v
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

const h2: React.CSSProperties = {
  fontSize: "1.45rem",
  fontWeight: 650,
  letterSpacing: "-0.02em",
  marginBottom: 6,
  color: "#f4f7ff",
};

const h3: React.CSSProperties = {
  fontSize: "1.05rem",
  fontWeight: 650,
  marginTop: 22,
  marginBottom: 8,
  color: "#e0ecff",
};

const muted: React.CSSProperties = {
  fontSize: 13,
  color: "#6b7f9e",
  marginBottom: 14,
};

const body: React.CSSProperties = {
  fontSize: 14.5,
  lineHeight: 1.65,
  color: "#9aacc8",
};

const list: React.CSSProperties = {
  ...body,
  paddingLeft: 18,
  display: "grid",
  gap: 8,
};

const link: React.CSSProperties = {
  color: "#60a5fa",
  textDecoration: "none",
};
