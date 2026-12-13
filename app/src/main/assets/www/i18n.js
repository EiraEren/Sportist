'use strict';
/* Dil desteği: L('Türkçe metin', {degisken}) → seçili dile çevirir. Sözlük EN altında. */
let LANG = 'tr';
const EN = {};
function L(s, v) {
  let t = (LANG === 'en' && EN[s] !== undefined) ? EN[s] : s;
  if (v) t = t.replace(/\{(\w+)\}/g, (m, k) => (v[k] !== undefined ? v[k] : m));
  return t;
}
