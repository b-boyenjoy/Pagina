# Pagina - Bokreflektioner

En Progressive Web App (PWA) för att spara tankar och reflektioner från böcker du läser.

## Funktioner

- **Hantera böcker** - Lägg till, redigera och ta bort böcker
- **Statushantering** - Markera böcker som "Läser nu", "Pausad" eller "Avslutad"
- **Kapitelstruktur** - Organisera reflektioner per kapitel
- **Reflektioner** - Skriv dina tankar med valfritt sidonummer
- **Stjärnmärkning** - Markera viktiga reflektioner
- **Sökfunktion** - Sök i böcker, kapitel och reflektioner
- **Offline-stöd** - Fungerar utan internetanslutning
- **Mobiloptimerad** - Designad för touch-enheter

## Teknisk stack

- **React 18** med Vite
- **React Router** för navigation
- **Tailwind CSS** för styling
- **Lucide React** för ikoner
- **LocalStorage** för datalagring
- **PWA** med service worker

## Kom igång

### Installation

```bash
# Installera beroenden
npm install
```

### Utveckling

```bash
# Starta utvecklingsserver
npm run dev
```

Öppna [http://localhost:5173](http://localhost:5173) i din webbläsare.

### Bygga för produktion

```bash
# Bygg appen
npm run build

# Förhandsgranska bygget
npm run preview
```

## Deployment på Netlify

1. Skapa ett konto på [Netlify](https://netlify.com)
2. Anslut ditt GitHub/GitLab repository
3. Netlify upptäcker automatiskt inställningarna från `netlify.toml`
4. Klicka "Deploy site"

### Manuell deployment

```bash
# Installera Netlify CLI
npm install -g netlify-cli

# Logga in
netlify login

# Deploya
npm run build
netlify deploy --prod --dir=dist
```

## PWA-ikoner

Appen innehåller SVG-ikoner i mappen `/public`. För full PWA-kompatibilitet, konvertera dessa till PNG-format:

- `pwa-192x192.png` (192x192 px)
- `pwa-512x512.png` (512x512 px)
- `apple-touch-icon.png` (180x180 px)

Du kan använda verktyg som:
- [Squoosh](https://squoosh.app/)
- [CloudConvert](https://cloudconvert.com/svg-to-png)

## Datastruktur

All data sparas lokalt i webbläsarens localStorage med följande struktur:

```json
{
  "books": [
    {
      "id": "uuid",
      "title": "Bokens titel",
      "status": "läser | avslutad | pausad",
      "createdAt": "ISO timestamp",
      "chapters": [
        {
          "id": "uuid",
          "title": "Kapitelnamn",
          "reflections": [
            {
              "id": "uuid",
              "content": "Reflektionstext",
              "pageNumber": "42 (valfritt)",
              "isStarred": true/false,
              "createdAt": "ISO timestamp"
            }
          ]
        }
      ]
    }
  ]
}
```

## Licens

MIT
