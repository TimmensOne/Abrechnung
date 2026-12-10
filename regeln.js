// ============================================================================
//  REGELN ZUR BELEG-ERKENNUNG
//  Jeder Eintrag beschreibt EIN Beleg-Format (Anbieter). Die Seite probiert die Regeln von
//  oben nach unten durch, die erste passende gewinnt. Spezielle Regeln stehen deshalb vor den
//  allgemeinen Auffangregeln ganz unten.
//
//  Felder:
//    name      Anzeigename, erscheint als Hinweis in der Belegzeile
//    typ       Flug | Fernverkehr (Bahn/Bus) | Mietauto | Taxi / ÖPNV | Sonstiges
//    erkennen  Muster (oder Liste von Mustern, es müssen ALLE passen), woran man den Beleg erkennt
//    betrag    Muster mit EINER Klammer um die Zahl, z. B. /Total:\s*([\d.,]+)/  –  oder 'auto'
//              ('auto' = allgemeine Suche nach "Summe", "Gesamtbetrag" ...)
//    datum     Muster (oder Liste, erstes Ergebnis zählt) mit einer Klammer um das Datum – oder 'auto'
//    unsicher  true = Zeile wird orange markiert ("bitte prüfen")
//    waehrung  'auto' = Währung im Text suchen, sonst EUR
//    skip      true = Seite überspringen (z. B. Kostenübersicht ohne Rechnung)
//    hinweis   Text oder Funktion (text) => Text, optional
// ============================================================================

export const KONTAKT = {
  // E-Mail-Adresse für den Melde-Button. Leer = Text wird nur kopiert.
  mail: '',
};

export const REGELN = [
  // --- Seiten, die keine Rechnung sind ---------------------------------------
  { name: 'Kostenübersicht ohne Rechnung (z. B. CHECK24)', skip: true, erkennen: /keine Rechnung im Sinne/i },

  // --- Lufthansa -------------------------------------------------------------
  { name: 'Lufthansa Ticket', typ: 'Flug',
    erkennen: /Passenger\s*\/\s*Itinerary Receipt/i,
    betrag: /Payment details[\s\S]*?EUR\s*([\d.,]+)/i,
    // Die Reihenfolge der Textteile hängt vom PDF-Leser ab: Ausstellungsdatum steht vor einem der beiden Labels
    datum: /(\d{2}[A-Z]{3}\d{2})\s*\n\s*(?:Date of issue|Form of Payment)/i },

  { name: 'Rail & Fly', typ: 'Fernverkehr (Bahn/Bus)',
    erkennen: [/Electronic Miscellaneous Document/i, /Rail\s*&\s*Fly/i],
    betrag: /Total\s*\/\s*Total:\s*EUR\s*([\d.,]+)/i,
    datum: /Ausstellungsdatum:\s*(\d{2}[A-Z]{3}\d{2})/i },

  { name: 'Lufthansa Zusatzbeleg', typ: 'Flug',
    erkennen: /Electronic Miscellaneous Document/i,
    betrag: /Total\s*\/\s*Total:\s*EUR\s*([\d.,]+)/i,
    datum: /Ausstellungsdatum:\s*(\d{2}[A-Z]{3}\d{2})/i,
    hinweis: (t) => `Lufthansa Zusatzbeleg ${(t.match(/Verwendungszweck:\s*([^\n]+)/i) || [])[1] || ''}`.trim() },

  // --- Mietwagen -------------------------------------------------------------
  { name: 'Mietwagen-Rechnung (GotRentalcars)', typ: 'Mietauto',
    erkennen: /Rechnungsbetrag\s*:\s*[\d.,]+\s*EUR/i,
    betrag: /Rechnungsbetrag\s*:\s*([\d.,]+)\s*EUR/i,
    datum: /Datum\s*:\s*(\d{1,2}\.\d{1,2}\.\d{4})/ },

  { name: 'Mietwagen-Rechnung Extrakosten (Admita)', typ: 'Mietauto',
    erkennen: /Total charge:/i,
    betrag: /Total charge:\s*([\d.,]+)/i,
    datum: [/Invoice Date:\s*(\d{1,2}\/\d{1,2}\/\d{4})/i,
            /^\s*(\d{2}\/\d{2}\/\d{4})\s*$/m,          // Datum steht je nach PDF-Leser losgelöst vom Label
            /Due date:\s*(\d{1,2}\/\d{1,2}\/\d{4})/i] },

  // --- Auffangregeln (unsicher: es wird orange markiert, bitte prüfen) --------
  { name: 'Mietwagen', typ: 'Mietauto', unsicher: true, waehrung: 'auto',
    erkennen: /Sixt|Europcar|Hertz|Avis\b|Enterprise|Mietvertrag|Rental agreement/i, betrag: 'auto', datum: 'auto' },

  { name: 'Bahn/Bus', typ: 'Fernverkehr (Bahn/Bus)', unsicher: true, waehrung: 'auto',
    erkennen: /Deutsche Bahn|DB Fernverkehr|Fahrkarte|Flexpreis|Sparpreis|FlixBus|FlixTrain/i, betrag: 'auto', datum: 'auto' },

  { name: 'Tanken', typ: 'Mietauto', unsicher: true, waehrung: 'auto',
    erkennen: /Tankstelle|\bDiesel\b|\bSuper\s?E\d+|\bLiter\b|Kraftstoff|\bShell\b|\bAral\b|\bEsso\b|TotalEnergies|\bJET\b/i, betrag: 'auto', datum: 'auto' },

  { name: 'Parken', typ: 'Mietauto', unsicher: true, waehrung: 'auto',
    erkennen: /Parkhaus|Parkgeb|Parkschein|Parkplatz|\bParking\b/i, betrag: 'auto', datum: 'auto' },
];
