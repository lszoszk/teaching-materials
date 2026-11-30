/**
 * IHRL 2026/27: „Sędzia i liczba” (pracownia 30.11.2026) — kary wymierzone przez studentów (samodzielny projekt Google Apps Script, bez arkusza).
 * Wdrożenie: script.google.com → Nowy projekt → wklej ten plik → Wdróż → Nowe wdrożenie → Aplikacja internetowa
 *   (wykonuj jako: ja; dostęp: każdy). Adres /exec wpisz w index.html (stała KOTWICA_API).
 * Dane: właściwości skryptu (PropertiesService), jeden wpis na osobę: {g: 'A'|'B', m: [kara1, kara2, kara3]}. Bez imion:
 * osoba to losowy identyfikator z przeglądarki. Ponowne wysłanie przez tę samą osobę zastępuje poprzednie.
 * Przed zajęciami: uruchom wyczyscWszystko() z edytora.
 */
const KOD = 'ihrl26';   // kod zajęć (ochrona przed przypadkowymi wpisami, nie zabezpieczenie)
const out_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

function doPost(e) {
  let p;
  try { p = JSON.parse(e.postData.contents); } catch (x) { return out_({ok: false, err: 'format'}); }
  if (p.kod !== KOD) return out_({ok: false, err: 'kod'});
  if (typeof p.voter !== 'string' || !/^[a-z0-9]{4,40}$/i.test(p.voter)) return out_({ok: false, err: 'voter'});
  if (p.g !== 'A' && p.g !== 'B') return out_({ok: false, err: 'g'});
  if (!Array.isArray(p.m) || p.m.length !== 3 || !p.m.every(v => Number.isInteger(v) && v >= 0 && v <= 60)) return out_({ok: false, err: 'm'});
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    PropertiesService.getScriptProperties().setProperty('k_' + p.voter, JSON.stringify({g: p.g, m: p.m}));
    return out_({ok: true});
  } finally { lock.releaseLock(); }
}

function doGet(e) {
  if ((e.parameter || {}).a !== 'stan') return out_({ok: true, info: 'IHRL sędzia i liczba: kary'});
  const all = PropertiesService.getScriptProperties().getProperties(), dane = [];
  Object.keys(all).forEach(k => {
    if (k.indexOf('k_') !== 0) return;
    try { const d = JSON.parse(all[k]); if ((d.g === 'A' || d.g === 'B') && Array.isArray(d.m)) dane.push({g: d.g, m: d.m}); } catch (x) {}
  });
  return out_({ok: true, czas: new Date(), dane: dane, osoby: dane.length});
}

// Pomocnicze (uruchamiane ręcznie z edytora): czyści kary przed zajęciami
function wyczyscWszystko() {
  PropertiesService.getScriptProperties().deleteAllProperties();
}
