# GlassDeck – Moderne Web-Präsentationen

Schönes PowerPoint-ähnliches Tool mit **Glassmorphism**, Microsoft-Login und Mobile-Support.

Läuft perfekt auf **Vercel** und als **GitHub-Repo**.

## Features

- Microsoft-Anmeldung (Azure AD / Entra ID) + Demo-Login
- Folien erstellen, löschen, duplizieren
- Layouts (Titel, Inhalt, Abschnitt, Leer)
- Text formatieren (Fett, Kursiv, Listen, Farben, Ausrichtung)
- Bilder & Formen einfügen
- Sprecher-Notizen
- Präsentationsmodus (Vollbild, Swipe, Tastatur)
- Automatisches Speichern (localStorage)
- Export als JSON / HTML
- Vollständig responsive (Mobile-Drawer + Bottom-Nav)

## Schnellstart

```bash
# 1. Repo klonen
git clone https://github.com/ss-rt-dev/glassdeck.git
cd glassdeck

# 2. Abhängigkeiten installieren
npm install

# 3. Umgebungsvariablen
cp .env.example .env.local
# NEXTAUTH_SECRET generieren z.B. mit: openssl rand -base64 32

# 4. Entwicklungsserver starten
npm run dev
```

Öffne [http://localhost:3000](http://localhost:3000)

**Demo-Login:** `demo@glassdeck.app` / `demo1234`

## Auf Vercel deployen

1. Gehe zu [vercel.com](https://vercel.com) → **Add New Project** → dieses Repo auswählen
2. Environment Variables setzen:
   - `NEXTAUTH_URL` = `https://dein-projekt.vercel.app`
   - `NEXTAUTH_SECRET` = langer Zufallsstring
   - (optional) `AZURE_AD_CLIENT_ID`, `AZURE_AD_CLIENT_SECRET`, `AZURE_AD_TENANT_ID`
3. Deploy

Vercel erkennt Next.js automatisch.

## Echte Microsoft-Anmeldung aktivieren

1. [Azure Portal](https://portal.azure.com) → **App registrations** → **New registration**
2. Name z.B. `GlassDeck`
3. Supported account types: nach Bedarf
4. Redirect URI (Web):
   - `http://localhost:3000/api/auth/callback/azure-ad`
   - `https://dein-projekt.vercel.app/api/auth/callback/azure-ad`
5. **Certificates & secrets** → New client secret
6. Werte in `.env.local` / Vercel eintragen
7. Neu deployen

https://github.com/ss-rt-dev/glassdeck/blob/3511ebe2846656c36790952782ff682b81177b06/MICROSOFT_SETUP.md

## Lizenz

MIT
