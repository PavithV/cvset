# Handoff

Stand: 2026-12-05, letzter Commit auf `main`: `54d1106` („Point the landing page footer to this fork“).

## Projekt in Kürze

Fork von [saadq/resumake.io](https://github.com/saadq/resumake.io): Next.js-App (React, TypeScript, styled-components, react-hook-form, jotai), die aus einem Formular bzw. einer JSON-Resume-Datei ein LaTeX-Dokument erzeugt und daraus über einen LaTeX-Compile-Server ein PDF baut. 12 Templates.

Die App heißt jetzt **CVset**: Logo, Seitentitel, README, ZIP-README und `package.json`. Das Logo verwendet die Schrift Outfit (Medium) als SVG-Pfade, im gleichen Stil wie vorher. Unverändert bleiben bewusst der Hinweis „based on resumake.io by Saad Quadri“ und der Render-Dienst `resumake-latex`, damit dessen URL gleich bleibt. Das GitHub-Repo heißt jetzt `PavithV/cvset`.

- Templates 10–12 (`template10.ts` … `template12.ts`) sind LaTeX-Nachbauten der JSON-Resume-Themes Pro, Harvard Classic und Jake Technical (MIT). Sie teilen sich das Layout in `src/lib/templates/singleColumn.ts`; jede Datei liefert nur Schriften, Größen, Farben und Abstände (Werte aus dem Print-CSS der Themes). xelatex, A4, Schriften in `public/templates/template1X/fonts/` (Upload je Build ca. 0,6–1,1 MB). Vorschaubilder 10–12 mit demselben Beispiel-Lebenslauf wie 1–9 (Dwight K. Schrute III), Seite 1, auf 1700×2200 gepolstert.
- `src/lib/templates/template1.ts` … `template9.ts`: erzeugen den LaTeX-Code, `index.ts` wählt Template + Compiler (`pdflatex`/`xelatex`) und die mitzuschickenden Dateien aus `public/templates/templateN/`.
- `src/lib/sanitize.ts`: `normalizeResume` (Defaults, Migration `work[].company` → `name`), `parseResume` (Import), `sanitize` (escaped `& % $ # _ { } ~ ^ \` in allen Nutzertexten, entfernt leere Einträge). Wird in `getTemplateData` aufgerufen, gilt also für alle Templates.
- `src/lib/latex.ts`: schickt `.tex` + Ressourcen (Base64) an `${COMPILER_URL}/builds/sync`, weckt den Server beim Laden (`wakeCompiler`, aufgerufen in `src/pages/_app.tsx`).
- `src/lib/templates/templates.test.ts` und `src/lib/sectionOrder.test.ts`: `npm test` (node:test + tsx), 55 Tests.
- **Handy-Layout** (unter 900 px, `src/theme/media.ts`): Der Editor zeigt eine Spalte. `MobileTabs.tsx` schaltet zwischen „Edit“ und „Preview“ um (`data-view` auf `<main>` in `generator.tsx` blendet `aside`/`form` bzw. `output` aus), und MAKE schaltet auf die Vorschau. Die Abschnittsliste der Sidebar ist dort einklappbar. Eingabefelder haben 16 px Schrift (sonst zoomt iOS) und Tap-Flächen von 44 px. Getestet mit Playwright auf 320, 375, 390, 412 px, im Querformat, auf dem iPad Mini und auf Desktop: kein horizontaler Überlauf, PDF passt in die Breite.
- **SEO** (Audit vom 2026-12-09): JSON-LD-`@graph` auf `/` (WebSite, Person, WebApplication), CollectionPage, BreadcrumbList und ItemList auf `/templates`, Canonical auf `/generator` (bleibt noindex), AVIF in `next.config.js`, `public/llms.txt`, Abschnitte „How it works“ und „Where your data goes“ auf der Startseite. Seit dem 2026-12-26 steht „CV“ neben „resume“ in Titeln, Überschriften und Texten, weil die meisten Suchanfragen in der Search Console „cv template latex“ und ähnlich lauten (Position im Schnitt 55,7, keine Klicks). `/templates` beschreibt jedes Template (`src/lib/templates/descriptions.ts`, ein neues Template braucht dort einen Eintrag). Bei inhaltlichen Änderungen `lastmod` in `public/sitemap.xml` anpassen. Offene Punkte aus dem Audit: eine Seite pro Template (erst, wenn Suchen nach Template-Namen zunehmen), ein ATS-Test, Einträge auf GitHub und in Verzeichnissen, Search Console.
- **Reihenfolge der Abschnitte**: ↑/↓ in der Sidebar (`Sidebar.tsx`, Logik in `src/lib/sectionOrder.ts`) ändern `values.sections`, dem `renderSections` folgt. Das Profil (Kopf) bleibt oben, unbekannte Einträge aus Importen bleiben an ihrer Stelle. Dafür hält jetzt `src/pages/generator.tsx` das `useForm` und den `FormProvider` um Sidebar und Formular; `Form/index.tsx` nutzt `useFormContext`. Pfeile am Rand sind `aria-disabled` statt `disabled`, damit der Tastatur-Fokus beim Verschieben auf dem Pfeil bleibt.
- **Builds:** Es läuft immer nur ein Build (`isBuilding`-Ref in `Form/index.tsx`). MAKE ist währenddessen `aria-disabled`; das ist nur die Optik, weitere Klicks und Enter werden ignoriert. Dauert ein Build länger als 8 s, zeigt die Vorschau „Starting the PDF server…“. 429, 503 und 400 haben eigene Meldungen (`CompileError` in `src/lib/latex.ts`). Achtung beim Testen mit Playwright: `aria-disabled` gilt dort als nicht klickbar, schnelle Mehrfachklicks brauchen `{ force: true }`.
- **Leere Listen:** `sanitize` setzt leere `highlights`/`keywords` auf `undefined`. Ein leeres `itemize` überspringt LaTeX nicht einfach: In T2 und T7 verschwand dadurch der ganze Job aus dem PDF. Templates prüfen Listen mit `?.length`.
- `compiler/`: eigener LaTeX-Compile-Server (Node ohne Dependencies + Dockerfile mit Debian-TeX-Live). Gleiche API wie latex-on-http (latex.ytotech.com).
- `AUDIT.md`: früheres Audit, alles erledigt außer Punkt 13.

## Deployment

- **Frontend: Vercel**, deployt automatisch von `main`.
  - Env-Variable `NEXT_PUBLIC_LATEX_COMPILER_URL` = URL des Render-Dienstes (`https://resumake-latex.onrender.com`). Wird beim Build eingebacken → nach Änderung neu deployen. Ohne Variable fällt die App auf `https://latex.ytotech.com` zurück (Fair-Use-Quota, bannt bei zu vielen Builds bis zu 24 h).
- **Compiler: Render**, Free-Plan, per Blueprint `render.yaml` (`rootDir: compiler`, Docker, `healthCheckPath: /health`, `PORT=10000`). Baut nur neu bei Änderungen in `compiler/`.
  - `ALLOWED_ORIGINS`: erlaubte Origins für CORS, kommagetrennt; `/` am Ende und Groß/Klein egal, `*` für ein Host-Label (`https://*.vercel.app`). Abgelehnte Origins stehen im Render-Log als `Blocked request from origin …`.
  - Free-Instanz schläft nach 15 min, Aufwachen ~1 min. 0,1 CPU: ein Build dauert 4–17 s (Template 2 am längsten).
  - Server: ein Build gleichzeitig (Queue max. 10), 20 Builds/min pro IP (`RATE_LIMIT_PER_MINUTE`), `-no-shell-escape`, `openin_any=p`/`openout_any=p`, Pfad-Prüfung für Ressourcen, Timeout `COMPILE_TIMEOUT_MS` (90 s).
- Nutzer hat beides eingerichtet, der Workflow (Felder ausfüllen → Make → JSON exportieren → importieren) wurde end-to-end getestet und funktioniert.

## Arbeitsweise mit dem Nutzer

- Antwortet auf Deutsch.
- Möchte Änderungen **direkt auf `main` gepusht** haben (falls das nicht geht: Pull Request). Bisher: auf `claude/nifty-davinci-no8w6v` committen und fast-forward nach `main` pushen.
- Vor dem Push: `npm run format:check`, `npm run lint` (3 Warnungen sind alt: 2× `no-console`, 1× `<img>`), `npm test`, `npx tsc --noEmit -p .`, `npm run build` – entspricht der CI (`.github/workflows/ci.yaml`).

## In der letzten Session erledigt

1. `e5d073f` Escaping aller LaTeX-Sonderzeichen, `company` → `name`, Template 1: kein „- Datum“ ohne Startdatum, Skills umbrechen.
2. `97c2521` Eigener Compile-Server (`compiler/`, `render.yaml`), `NEXT_PUBLIC_LATEX_COMPILER_URL`, Weck-Ping, README-Abschnitt „Self-hosting the LaTeX compiler“.
3. `f1f28b0` `ALLOWED_ORIGINS` tolerant (Slash/Case/Wildcard) + Logging (Ursache war ein CORS-Fehler auf Render).
4. `b8ec951` Template-Fixes für längere Inhalte:
   - T2: Skills mit `\skilltypestyle`/`\skillsetstyle` in `tabularx` (mit `\leavevmode`, sonst beginnt die Zelle wegen `\color` eine Zeile tiefer); Projekt-URL in die Beschreibungszeile.
   - T3: Job auf zwei Zeilen wie Bildung.
   - T5: läuft jetzt mit **pdflatex** (unter xelatex wurden mit T1-Type1-Schriften `ß`→`SS` und `„ “` fehlten); Skills in `tabularx`.
   - T6: `\par` am Ende von `\award` in `minimal-resume.sty` (Auszeichnungen liefen ineinander).
   - T7: `\hspace{0pt}` vor Skill-Namen, damit lange Wörter trennbar sind.
   - T9: Skills-Namensspalte passt sich dem längsten Namen an, Datumsbox 9em, URL/Awarder dürfen in die nächste Zeile.
5. `54d1106` Startseiten-Footer: „© 2026 Pavith Vickneswararajah · based on resumake.io by Saad Quadri“, Source/Issues → `PavithV/resumake.io`.

## Offene Punkte / Ideen

- T4 und T8 brechen lange Positionen/Daten um (Layout der Templates, bewusst nicht geändert; Nutzer: „passt soweit“, Anpassung wäre eine Design-Änderung).
- Footer am Handy (390 px) etwas gedrängt, passt aber.
- `~` in URLs: Anzeige korrekt, im Linkziel steht `~{}` (`\textasciitilde{}` in `\href`).
- AUDIT Punkt 13 (Schriften bei jedem Build hochladen) – mit dem eigenen Server könnte man die Template-Dateien und Schriften ins Docker-Image legen und nicht mehr mitschicken (dann aber kompatibel mit ytotech-Fallback halten).
- Rate-Limit des Servers nutzt `X-Forwarded-For` (erster Eintrag) – hinter Render okay, sonst fälschbar.

## Testen

**LaTeX-Server lokal (Docker):**

```bash
dockerd > /tmp/dockerd.log 2>&1 &   # in der Cloud-Session ist der Daemon nicht gestartet
docker build -t cvset-latex compiler
docker run -d --rm --name latex -p 8080:8080 --cpus 0.1 --memory 512m cvset-latex   # Render-Free-Limits
curl localhost:8080/health
```

**Alle Templates mit einer JSON kompilieren** (Skript z. B. im Scratchpad ablegen, mit `npx tsx skript.ts cv.json outdir http://localhost:8080/builds/sync` aus dem Repo-Root starten; Achtung: mehr als 20 Builds/min → 429):

```ts
import fs from 'fs'
import getTemplateData, { TEMPLATE_IDS } from './src/lib/templates'
const [cvPath, outDir, url] = process.argv.slice(2)
const cv = JSON.parse(fs.readFileSync(cvPath, 'utf8'))
;(async () => {
  for (const id of TEMPLATE_IDS) {
    const { texDoc, opts } = getTemplateData({ ...cv, selectedTemplate: id })
    const files = [
      ...(opts.inputs || []).map((u) => [u, u.slice(u.lastIndexOf('/') + 1)]),
      ...(opts.fonts || []).map((u) => [u, `fonts/${u.slice(u.lastIndexOf('/') + 1)}`])
    ]
    const resources = files.map(([u, p]) => ({ path: p, file: fs.readFileSync('public' + u).toString('base64') }))
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ compiler: opts.cmd, resources: [{ main: true, content: texDoc }, ...resources] }) })
    fs.writeFileSync(`${outDir}/t${id}.${res.ok ? 'pdf' : 'err.json'}`, Buffer.from(await res.arrayBuffer()))
    console.log(`template ${id}: ${res.status}`)
  }
})()
```

Danach `pdftoppm -r 70 -png tN.pdf pN` und die Bilder ansehen.

**App im Browser (Playwright):** `NEXT_PUBLIC_LATEX_COMPILER_URL=http://localhost:8080 npm run build && npm start`, dann `playwright-core` mit `executablePath: '/opt/pw-browsers/chromium'` (nicht `playwright install`). Nach dem Test `pkill -f next-router-worker; pkill -f "next start"` – sonst blockiert ein alter Server Port 3000 und liefert den alten Build aus (Seite erscheint ungestylt).

## Stolperfallen

- Einige Dateien in `public/templates/` haben **CRLF**-Zeilenenden (z. B. `template6/minimal-resume.sty`). Beim Bearbeiten erhalten, sonst wird die ganze Datei als geändert angezeigt.
- Prettier prüft nur `src/` (`compiler/server.js` trotzdem mit `npx prettier --write compiler/server.js` formatieren).
- `templates.test.ts` ist aus `tsconfig` ausgenommen (die alten `@types/node` 16 kennen `node:test` nicht).
- **Abhängigkeiten** (2026-12-31, alle 99 Dependabot-Meldungen behoben): Next 15 statt 16, damit React 18 und `next lint` bleiben. `overrides` hebt das `postcss` an, das Next fest mitbringt. `pdfjs-dist` steht mit exakter Version in `package.json` und muss zu `react-pdf` passen (`npm ls pdfjs-dist` darf nur eine Version zeigen). `next.config.js` leitet auf den Legacy-Build von pdf.js um (Polyfills für ältere Browser), der Worker in `Preview.tsx` kommt aus demselben Build und nicht mehr von cdnjs. TypeScript bleibt unter 5.2, solange `@typescript-eslint` 5 im Einsatz ist.
- Lokal installiertes TeX Live (Ubuntu) ≠ Docker-Image (Debian Bookworm, TeX Live 2022). Für verlässliche Ergebnisse über den Container kompilieren.
- Im Docker-Image fehlte anfangs `cm-super` → pdflatex-Templates bekamen Bitmap-Schriften. Ist jetzt drin.
