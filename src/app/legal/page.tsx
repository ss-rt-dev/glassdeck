"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type Tab = "impressum" | "datenschutz" | "agb";

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "impressum", label: "Impressum", icon: "📄" },
  { id: "datenschutz", label: "Datenschutz", icon: "🛡" },
  { id: "agb", label: "AGB", icon: "📋" },
];

const SIDEBARS: Record<Tab, { id: string; label: string }[]> = {
  impressum: [
    { id: "anbieter", label: "Angaben zum Diensteanbieter" },
    { id: "dsa", label: "Zentrale Kontaktstelle (DSA)" },
    { id: "inhalt", label: "Verantwortlich für den Inhalt" },
    { id: "streit", label: "Verbraucherstreitbeilegung" },
    { id: "haftung", label: "Haftungsausschluss" },
  ],
  datenschutz: [
    { id: "verantwortlicher", label: "1. Verantwortlicher" },
    { id: "daten", label: "2. Welche Daten wir verarbeiten" },
    { id: "zwecke", label: "3. Zwecke und Rechtsgrundlagen" },
    { id: "dienste", label: "4. Eingebundene Dienste" },
    { id: "speicher", label: "5. Speicherdauer" },
    { id: "rechte", label: "6. Deine Rechte" },
  ],
  agb: [
    { id: "geltung", label: "1. Geltungsbereich" },
    { id: "leistung", label: "2. Leistung" },
    { id: "pflichten", label: "3. Pflichten der Nutzer" },
    { id: "verbot", label: "4. Verbotene Nutzung" },
    { id: "agb-haftung", label: "5. Haftung" },
    { id: "agb-streit", label: "6. Streitbeilegung" },
  ],
};

export default function LegalPage() {
  const [tab, setTab] = useState<Tab>("impressum");
  const [section, setSection] = useState(SIDEBARS.impressum[0].id);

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
      <header className="legal-top">
        <Link href="/" className="legal-brand">
          <svg width="18" height="18" viewBox="0 0 36 36" fill="none" aria-hidden>
            <rect x="2" y="2" width="14" height="14" rx="3" fill="#f5f0e6" />
            <rect x="20" y="2" width="14" height="14" rx="3" fill="#cfc6b4" />
            <rect x="2" y="20" width="14" height="14" rx="3" fill="#a89f8c" />
            <rect x="20" y="20" width="14" height="14" rx="3" fill="#8a8273" />
          </svg>
          GlassDeck
        </Link>
        <div className="legal-top-actions">
          <Link href="/" className="btn-ghost">
            Startseite
          </Link>
          <Link href="/app" className="btn-solid">
            Editor →
          </Link>
        </div>
      </header>

      <main className="legal-main">
        <p className="legal-kicker">— Rechtliches</p>
        <h1 className="legal-title">
          Rechtliche
          <br />
          Dokumentation
        </h1>
        <p className="legal-intro">
          Unsere Richtlinien und Bedingungen regeln die Nutzung unserer Dienste. Bitte nimm dir einen
          Moment Zeit, um diese wichtigen Dokumente zu lesen.
        </p>

        <div className="legal-shell">
          <div className="legal-tabs">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`legal-tab${tab === t.id ? " active" : ""}`}
                onClick={() => switchTab(t.id)}
              >
                <span aria-hidden>{t.icon}</span> {t.label}
              </button>
            ))}
          </div>

          <div className="legal-body">
            <aside className="legal-side">
              <div className="side-label">Übersicht</div>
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
              {tab === "impressum" && <Impressum />}
              {tab === "datenschutz" && <Datenschutz />}
              {tab === "agb" && <Agb />}
            </article>
          </div>
        </div>

        <p className="legal-note">
          Angaben zum Anbieter entsprechen{" "}
          <a href="https://www.netberg-host.de/legal" target="_blank" rel="noreferrer">
            netberg-host.de/legal
          </a>
          . Datenschutz und AGB sind auf GlassDeck bezogen.
        </p>
      </main>

      <style>{`
        .legal-page {
          min-height: 100vh;
          background: #0a0908;
          color: #f2ebe0;
          font-family: Inter, system-ui, -apple-system, sans-serif;
          position: relative;
          z-index: 1;
          overflow: auto;
        }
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
          color: #f2ebe0;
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
          border: 1px solid rgba(242,235,224,0.14);
          color: #e8e0d2;
          background: transparent;
        }
        .btn-solid {
          background: #f2ebe0;
          color: #12100e;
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
          color: #9a9080;
          margin-bottom: 16px;
        }
        .legal-title {
          font-size: clamp(2.4rem, 6vw, 3.6rem);
          line-height: 1.05;
          font-weight: 650;
          letter-spacing: -0.03em;
          margin-bottom: 16px;
          color: #f7f1e6;
        }
        .legal-intro {
          max-width: 420px;
          color: #b7aea0;
          line-height: 1.6;
          font-size: 15px;
          margin-bottom: 28px;
        }
        .legal-shell {
          border-radius: 18px;
          border: 1px solid rgba(242,235,224,0.08);
          background: rgba(18,16,14,0.9);
          overflow: hidden;
        }
        .legal-tabs {
          display: flex;
          gap: 4px;
          padding: 10px 12px 0;
          border-bottom: 1px solid rgba(242,235,224,0.08);
          overflow-x: auto;
        }
        .legal-tab {
          appearance: none;
          border: none;
          background: transparent;
          color: #9a9080;
          font: inherit;
          font-size: 13.5px;
          padding: 12px 14px;
          cursor: pointer;
          border-bottom: 2px solid transparent;
          white-space: nowrap;
        }
        .legal-tab.active {
          color: #f2ebe0;
          border-bottom-color: #f2ebe0;
        }
        .legal-body {
          display: grid;
          grid-template-columns: 220px 1fr;
          min-height: 420px;
        }
        .legal-side {
          padding: 16px 12px;
          border-right: 1px solid rgba(242,235,224,0.07);
        }
        .side-label {
          font-size: 11px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #7d7468;
          padding: 6px 10px 10px;
        }
        .side-item {
          width: 100%;
          text-align: left;
          appearance: none;
          border: none;
          background: transparent;
          color: #a89f8c;
          font: inherit;
          font-size: 13px;
          padding: 10px 12px;
          border-radius: 10px;
          cursor: pointer;
          line-height: 1.35;
        }
        .side-item.active {
          background: rgba(242,235,224,0.08);
          color: #f2ebe0;
        }
        .side-item:hover { color: #f2ebe0; }
        .legal-content {
          padding: 22px 22px 32px;
        }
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
          color: #f7f1e6;
        }
        .updated {
          font-size: 12px;
          color: #7d7468;
        }
        .legal-content h3 {
          font-size: 1.05rem;
          font-weight: 650;
          margin: 26px 0 10px;
          color: #f2ebe0;
          scroll-margin-top: 20px;
        }
        .legal-content p, .legal-content li {
          font-size: 14.5px;
          line-height: 1.65;
          color: #b7aea0;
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
          border: 1px solid rgba(242,235,224,0.08);
          background: rgba(12,11,10,0.7);
          overflow: hidden;
        }
        .card-title {
          padding: 12px 14px;
          font-size: 11px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #9a9080;
          border-bottom: 1px solid rgba(242,235,224,0.07);
        }
        .row {
          display: grid;
          grid-template-columns: 140px 1fr;
          gap: 12px;
          padding: 12px 14px;
          border-top: 1px solid rgba(242,235,224,0.05);
          font-size: 13.5px;
          line-height: 1.5;
        }
        .row:first-of-type { border-top: none; }
        .row .k { color: #7d7468; font-weight: 600; }
        .row .v { color: #e8e0d2; white-space: pre-line; }
        .row a { color: #e8e0d2; }
        .legal-note {
          margin-top: 22px;
          font-size: 12px;
          color: #7d7468;
        }
        .legal-note a { color: #b7aea0; }
        @media (max-width: 800px) {
          .legal-body { grid-template-columns: 1fr; }
          .legal-side { border-right: none; border-bottom: 1px solid rgba(242,235,224,0.07); }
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

function Impressum() {
  return (
    <>
      <div className="content-head">
        <h2>Impressum</h2>
        <span className="updated">⏱ Zuletzt aktualisiert: 13. Dezember 2026</span>
      </div>

      <h3 id="anbieter">Angaben zum Diensteanbieter</h3>
      <Card
        title="Kontaktkanäle / Channels"
        rows={[
          ["Anbieter", "Justin Scheer · NetBerg Host"],
          [
            "Status",
            "Privatprojekt / natürliche Person\nkein angemeldetes Gewerbe, kein Handelsregistereintrag",
          ],
          ["Adresse", "Op der Haaptstroos 31\n9198 Ell\nLuxemburg"],
          ["E-Mail", <a key="m" href="mailto:netberghost@gmail.com">netberghost@gmail.com</a>],
          ["Telefon", <a key="t" href="tel:+352621399411">+352 621 399 411</a>],
          [
            "Discord",
            <a key="d" href="https://discord.gg/pQcPuvV7RV" target="_blank" rel="noreferrer">
              discord.gg/pQcPuvV7RV
            </a>,
          ],
          [
            "Website",
            <a key="w" href="https://www.netberg-host.de/" target="_blank" rel="noreferrer">
              www.netberg-host.de
            </a>,
          ],
        ]}
      />
      <p style={{ marginTop: 12 }}>
        Es liegt keine Umsatzsteuer-ID vor. Sitz des Anbieters ist Luxemburg.
      </p>

      <h3 id="dsa">Zentrale Kontaktstelle nach dem Digital Services Act (DSA)</h3>
      <p>
        Zentrale Kontaktstelle für Behörden und Nutzer gemäß Art. 11 und Art. 12 der Verordnung (EU)
        2022/2065 (Digital Services Act – DSA):
      </p>
      <Card
        title="Kontaktkanäle / Channels"
        rows={[
          ["E-Mail", <a key="m2" href="mailto:netberghost@gmail.com">netberghost@gmail.com</a>],
          [
            "Discord",
            <a key="d2" href="https://discord.gg/pQcPuvV7RV" target="_blank" rel="noreferrer">
              Support / Tickets
            </a>,
          ],
          ["Sprachen", "Deutsch, Englisch"],
        ]}
      />
      <p style={{ marginTop: 12 }}>
        Anfragen zu rechtswidrigen Inhalten, behördliche Anfragen und sonstige DSA-bezogene
        Mitteilungen können an diese Kontaktstelle gerichtet werden.
      </p>

      <h3 id="inhalt">Verantwortlich für den Inhalt</h3>
      <Card
        title="Postanschrift / Postal"
        rows={[
          ["Name", "Justin Scheer"],
          ["Adresse", "Op der Haaptstroos 31\n9198 Ell\nLuxemburg"],
        ]}
      />

      <h3 id="streit">Verbraucherstreitbeilegung</h3>
      <p>
        Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS/ODR) bereit:{" "}
        <a href="https://ec.europa.eu/consumers/odr/" target="_blank" rel="noreferrer">
          https://ec.europa.eu/consumers/odr/
        </a>
      </p>
      <p style={{ marginTop: 10 }}>
        Wir sind nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer
        Verbraucherschlichtungsstelle teilzunehmen.
      </p>

      <h3 id="haftung">Haftungsausschluss</h3>
      <p>
        <strong style={{ color: "#f2ebe0" }}>Haftung für Inhalte:</strong> Als Anbieter sind wir für
        eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Für fremde
        Informationen, die Nutzer speichern oder übermitteln (z. B. Präsentationen), gelten die
        gesetzlichen Regelungen. Sobald uns konkrete Rechtsverletzungen bekannt werden, entfernen wir
        entsprechende Inhalte bzw. sperren den Zugang, soweit technisch und rechtlich möglich und
        zumutbar.
      </p>
      <p style={{ marginTop: 10 }}>
        <strong style={{ color: "#f2ebe0" }}>Haftung für Links:</strong> Unsere Seiten können Links zu
        externen Websites Dritter enthalten. Auf deren Inhalte haben wir keinen Einfluss. Für die
        Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter verantwortlich.
      </p>
      <p style={{ marginTop: 10 }}>
        <strong style={{ color: "#f2ebe0" }}>Urheberrecht:</strong> Die vom Anbieter erstellten Inhalte
        und Werke unterliegen dem Urheberrecht. Vervielfältigung, Bearbeitung und Verbreitung
        außerhalb der gesetzlichen Schranken bedürfen der schriftlichen Zustimmung des Anbieters.
      </p>
    </>
  );
}

function Datenschutz() {
  return (
    <>
      <div className="content-head">
        <h2>Datenschutz</h2>
        <span className="updated">⏱ Zuletzt aktualisiert: 13. Dezember 2026</span>
      </div>

      <h3 id="verantwortlicher">1. Verantwortlicher</h3>
      <Card
        title="Verantwortliche Stelle"
        rows={[
          ["Name", "Justin Scheer · NetBerg Host"],
          ["Status", "Privatprojekt / natürliche Person"],
          ["Adresse", "Op der Haaptstroos 31, 9198 Ell, Luxemburg"],
          ["E-Mail", <a key="m" href="mailto:netberghost@gmail.com">netberghost@gmail.com</a>],
          ["Telefon", <a key="t" href="tel:+352621399411">+352 621 399 411</a>],
        ]}
      />

      <h3 id="daten">2. Welche Daten wir verarbeiten</h3>
      <ul>
        <li>
          <strong>Kontodaten:</strong> E-Mail, Name, Passwort-Hash
        </li>
        <li>
          <strong>Präsentationen:</strong> Titel, Folieninhalte, Notizen, Themes und zugehörige Daten
          im Konto
        </li>
        <li>
          <strong>Technische Logs:</strong> Login-Zeitpunkte, IP-Adresse, grundlegende Anfragedaten
          zur Sicherheit und zum Betrieb
        </li>
        <li>
          <strong>Präferenzen:</strong> Session- und UI-Daten lokal im Browser (z. B. Sprache)
        </li>
      </ul>

      <h3 id="zwecke">3. Zwecke und Rechtsgrundlagen</h3>
      <p>
        Die Verarbeitung erfolgt zur Bereitstellung von GlassDeck (Konto, Editor, Cloud-Speicherung,
        Präsentationsfunktionen), zur Sicherheit des Systems und zur Kommunikation mit dir.
      </p>
      <p style={{ marginTop: 10 }}>
        Rechtsgrundlagen sind insbesondere Art. 6 Abs. 1 lit. b DSGVO (Vertrag / vorvertragliche
        Maßnahmen) und Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an sicherem Betrieb).
      </p>

      <h3 id="dienste">4. Eingebundene Dienste / Auftragsverarbeiter</h3>
      <ul>
        <li>
          <strong>Vercel Inc.</strong> – Hosting und Auslieferung der Website. Rechtsgrundlage: Art.
          6 Abs. 1 lit. f DSGVO.
        </li>
        <li>
          <strong>Supabase</strong> – Authentifizierung und Datenbank für Konten und Präsentationen,
          soweit eingesetzt.
        </li>
        <li>
          <strong>Google Fonts</strong> – Schrift Inter; beim Aufruf kann Google die IP verarbeiten.
          Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO.
        </li>
      </ul>
      <p style={{ marginTop: 10 }}>
        Es werden keine Tracking- oder Analyse-Dienste zu Werbezwecken eingesetzt.
      </p>

      <h3 id="speicher">5. Speicherdauer</h3>
      <p>
        Kontodaten und Präsentationsdaten werden gespeichert, solange dein Account aktiv ist.
        Support-Anfragen und Logs werden nur so lange aufbewahrt, wie es für Support und Sicherheit
        erforderlich ist. Gesetzliche Aufbewahrungspflichten bleiben unberührt.
      </p>

      <h3 id="rechte">6. Deine Rechte</h3>
      <p>
        Du hast unter den gesetzlichen Voraussetzungen Rechte auf Auskunft, Berichtigung, Löschung,
        Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Beschwerden kannst du
        bei einer Aufsichtsbehörde einreichen (in Luxemburg u. a. die CNPD).
      </p>
      <p style={{ marginTop: 10 }}>
        Anfragen an{" "}
        <a href="mailto:netberghost@gmail.com">netberghost@gmail.com</a> oder per Ticket auf Discord.
      </p>
    </>
  );
}

function Agb() {
  return (
    <>
      <div className="content-head">
        <h2>AGB</h2>
        <span className="updated">⏱ Zuletzt aktualisiert: 13. Dezember 2026</span>
      </div>

      <h3 id="geltung">1. Geltungsbereich</h3>
      <p>
        Diese AGB gelten für die Nutzung von GlassDeck (Anbieter: Justin Scheer, NetBerg Host –
        Privatprojekt / natürliche Person, Op der Haaptstroos 31, 9198 Ell, Luxemburg, E-Mail:{" "}
        <a href="mailto:netberghost@gmail.com">netberghost@gmail.com</a>). Mit der Registrierung bzw.
        Nutzung akzeptierst du diese Bedingungen.
      </p>

      <h3 id="leistung">2. Leistung</h3>
      <p>
        GlassDeck stellt nach Verfügbarkeit ein webbasiertes Werkzeug zum Erstellen und Präsentieren
        von Folien bereit, einschließlich optionaler Cloud-Speicherung. Es besteht kein Anspruch auf
        ununterbrochene Verfügbarkeit, bestimmte Funktionen oder dauerhaften Bestand des Angebots.
        Das Angebot kann jederzeit geändert oder eingestellt werden.
      </p>

      <h3 id="pflichten">3. Pflichten der Nutzer</h3>
      <p>
        Du bist für deine Zugangsdaten und die Inhalte deiner Präsentationen selbst verantwortlich.
        Passwörter sind geheim zu halten. Rechtswidrige, belästigende oder die Infrastruktur
        übermäßig belastende Nutzung ist untersagt.
      </p>

      <h3 id="verbot">4. Verbotene Nutzung</h3>
      <p>
        Untersagt sind insbesondere rechtswidrige Inhalte, Malware, Angriffe auf Dritte, Spam sowie
        die Umgehung von Sicherheitsmechanismen. Bei Verstößen können Accounts und Inhalte gesperrt
        oder gelöscht werden.
      </p>

      <h3 id="agb-haftung">5. Haftung</h3>
      <p>
        Soweit der Dienst unentgeltlich erbracht wird, ist die Haftung – soweit gesetzlich zulässig –
        auf Vorsatz und grobe Fahrlässigkeit beschränkt. Für Datenverlust, Ausfälle oder Schäden
        durch Nutzerinhalte übernehmen wir keine Haftung, soweit nicht zwingend gesetzlich anders
        vorgeschrieben.
      </p>

      <h3 id="agb-streit">6. Streitbeilegung</h3>
      <p>
        Die EU-Kommission stellt eine Plattform zur Online-Streitbeilegung bereit:{" "}
        <a href="https://ec.europa.eu/consumers/odr/" target="_blank" rel="noreferrer">
          https://ec.europa.eu/consumers/odr/
        </a>
        . Wir sind nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer
        Verbraucherschlichtungsstelle teilzunehmen.
      </p>
    </>
  );
}
