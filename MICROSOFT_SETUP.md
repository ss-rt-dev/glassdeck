# Microsoft-Login & OneDrive für GlassDeck

## Was du brauchst

1. Azure-Portal-Zugang (https://portal.azure.com)
2. Die App auf Vercel deployed

## Schritte

### 1. App registrieren

1. Portal → **Microsoft Entra ID** → **App registrations** → **New registration**
2. Name: `GlassDeck`
3. Accounts: **Accounts in any organizational directory and personal Microsoft accounts**
4. Redirect URI → Platform **Web**:
   - `https://DEINE-DOMAIN.vercel.app/api/auth/callback/azure-ad`
   - optional lokal: `http://localhost:3000/api/auth/callback/azure-ad`

### 2. Geheimnis

**Certificates & secrets** → **New client secret** → Value **sofort kopieren** (nur einmal sichtbar).

### 3. Berechtigungen (Graph)

**API permissions** → **Add a permission** → **Microsoft Graph** → **Delegated**:

- `openid`
- `profile`
- `email`
- `offline_access`
- `User.Read`
- `Files.ReadWrite`

Danach **Grant admin consent**, falls deine Organisation das verlangt.

### 4. IDs notieren

Unter **Overview**:

- Application (client) ID
- Directory (tenant) ID (oder `common` für private + Firmenkonten)

### 5. Vercel Umgebungsvariablen

Project → **Settings** → **Environment Variables**:

```
NEXTAUTH_URL=https://DEINE-DOMAIN.vercel.app
NEXTAUTH_SECRET=<langer zufälliger String>
AZURE_AD_CLIENT_ID=<client id>
AZURE_AD_CLIENT_SECRET=<secret value>
AZURE_AD_TENANT_ID=common
```

**Redeploy** auslösen.

### 6. Testen

1. Login-Seite → **Mit Microsoft anmelden**
2. Konto wählen, ggf. Dateizugriff erlauben
3. Im Editor: **Ansicht → OneDrive speichern** (legt Ordner `GlassDeck` an und speichert `.gd`)

## Dateiformat `.gd` / `.gdf`

GlassDeck-eigenes JSON-Format:

```json
{
  "format": "glassdeck",
  "version": 1,
  "extension": "gd",
  "exportedAt": "...",
  "presentation": { "id": "...", "title": "...", "slides": [ ... ] }
}
```

Download unter **Ansicht → Als .gd herunterladen** bzw. **.gdf**.

## Ohne Azure

Demo-Login funktioniert weiter (`demo@glassdeck.app` / `demo1234`). OneDrive braucht zwingend Microsoft-Login mit den obigen Variablen.
