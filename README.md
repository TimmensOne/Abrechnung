# Reisekostenabrechnung (RKA) – Bundeskader Orientierungslauf

Statische Webseite ohne Server. Alles läuft im Browser der Athleten, Stammdaten und Belege werden nirgendwohin hochgeladen.

## Dateien

| Datei | Zweck |
|---|---|
| `index.html` | Die Abrechnung für Athleten (Stammdaten, Reise, Belege, Vorschau, PDF-Druck) |
| `coach.html` | Für Trainer: Reisedaten eintragen, Link oder Reise-Datei erzeugen |
| `regeln.js` | Regeln zur Beleg-Erkennung und Kontakt-Mail für den Melde-Button |
| `robots.txt` | Bittet Suchmaschinen, die Seite nicht aufzunehmen |

Alle Dateien liegen im selben Ordner.

## Veröffentlichen (GitHub Pages, eigene Subdomain)

1. Neues Repo auf GitHub anlegen (z. B. `abrechnung`) und diese Dateien in den Hauptordner pushen.
2. Settings → Pages → Branch `main`, Ordner `/ (root)`.
3. Die Datei `CNAME` enthält die Subdomain (`abrechnung.timenz.de`). Beim Domain-Anbieter einen **CNAME-Eintrag** `abrechnung` → `timmensone.github.io` anlegen.
4. In den Pages-Einstellungen „Enforce HTTPS“ aktivieren, sobald das Zertifikat bereit ist.

Hinweis: In ein öffentliches Repo gehören nur diese Dateien, keine echten Abrechnungen, Belege, IBANs oder Unterschriften.

## Ablauf

1. Trainer öffnet `coach.html`, trägt die Reise ein und schickt den **Link** (oder die Datei) an die Athleten.
2. Athlet tippt auf den Link bzw. lädt die Datei unter „Reise“, füllt einmalig die Stammdaten aus und lädt die Belege hoch.
3. Athlet speichert die Vorschau über „Als PDF speichern / drucken“, unterschreibt und reicht sie mit den Belegen ein.

## Neue Beleg-Art ergänzen (`regeln.js`)

Jedes Beleg-Format ist ein Eintrag in der Liste `REGELN`. Die Regeln werden von oben nach unten geprüft, die erste passende gewinnt. Spezielle Regeln gehören **vor** die Auffangregeln am Ende.

```js
{ name: 'Lufthansa Ticket',            // erscheint als Hinweis in der Belegzeile
  typ: 'Flug',                         // Flug | Fernverkehr (Bahn/Bus) | Mietauto | Taxi / ÖPNV | Sonstiges
  erkennen: /Passenger\s*\/\s*Itinerary Receipt/i,   // woran man den Beleg erkennt
  betrag:   /Payment details[\s\S]*?EUR\s*([\d.,]+)/i, // Klammer () um die Zahl
  datum:    /(\d{2}[A-Z]{3}\d{2})\s*\n\s*Date of issue/i } // Klammer () um das Datum
```

- `erkennen` darf eine Liste sein, dann müssen alle Muster passen.
- `betrag: 'auto'` und `datum: 'auto'` nutzen die allgemeine Suche (Summe, Gesamtbetrag, Total …). Zusammen mit `unsicher: true` wird die Zeile orange markiert („bitte prüfen“).
- `skip: true` überspringt Seiten, die keine Rechnung sind.

### Ablauf bei einem nicht erkannten Beleg

1. Athlet klickt in der Belegzeile auf „Melden“, prüft den Text und schickt ihn an den Ansprechpartner (IBAN und E-Mail sind automatisch ausgeblendet).
2. Aus dem Text ergibt sich: Welches Schlüsselwort erkennt den Anbieter? Wo steht der Gesamtbetrag? Wo steht das Datum?
3. Neue Regel in `regeln.js` einfügen, hochladen, fertig. Danach klappt dieser Anbieter für alle.

## Kontakt-Mail für den Melde-Button

In `regeln.js` oben:

```js
export const KONTAKT = { mail: 'name@beispiel.de' };
```

Ist das Feld leer, wird der Meldetext nur kopiert.

## Grenzen

- Automatisch gelesen werden nur digitale PDFs. Fotos und Scans muss man von Hand eintragen (Texterkennung ist noch nicht eingebaut).
- Eigener PKW, Übernachtung (B) und Sonstiges (D) sind im Formular enthalten, aber noch nicht befüllbar.
- Der PDF-Leser wird beim ersten PDF von einem CDN (jsDelivr) geladen, dafür braucht die Seite Internet.
- Das Tagegeld ist fest auf 2 × 14 € (An- und Abreisetag) eingestellt.
