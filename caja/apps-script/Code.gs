/**
 * RetroSnap — Caja, Racks y Moto · BACKEND (Google Apps Script)
 * La app (pantallas) vive en GitHub Pages: /retrosnap-shop/caja/ y se
 * actualiza sola con cada push. Este script es solo la base de datos:
 * guarda todo en este Google Sheet, una pestaña por cosa (caja, racks,
 * motos, alq). Las pestañas se crean solas la primera vez.
 * Se pega UNA sola vez; no hace falta tocarlo cuando cambia la app.
 */

// PIN que piden Kali y Maxi para entrar (solo numeros).
// ESCRIBILO ACA al pegar el codigo en Apps Script. No lo subas al repo:
// el repo es publico. Mientras diga 'CAMBIAR', la app no deja entrar a nadie.
const PIN = 'CAMBIAR';

const TABS = {
  caja:  ['id', 'fecha', 'tipo', 'moneda', 'monto', 'concepto', 'cat', 'quien', 'ts'],
  racks: ['id', 'fecha', 'tipo', 'cant', 'monto', 'moneda', 'nota', 'quien', 'ts'],
  motos: ['id', 'nombre', 'color', 'ts'],
  alq:   ['id', 'moto', 'cliente', 'contacto', 'desde', 'hasta', 'precio', 'moneda', 'sena',
          'senaCaja', 'pagado', 'cancelado', 'notas', 'quien', 'ts',
          'deposito', 'depDevuelto', 'incCasco', 'incRack', 'incCaja']
};
// Columnas nuevas se agregan SIEMPRE al final de su lista (las filas viejas siguen alineadas).
// Cualquier campo que la app mande y no tenga columna se guarda en la columna 'extra' (JSON),
// asi la app puede sumar campos sin tener que volver a pegar este codigo.
Object.keys(TABS).forEach(n => TABS[n].push('extra'));
const VERSION = 2;
const NUM = { monto: 1, cant: 1, precio: 1, sena: 1, deposito: 1 };
const BOOL = { senaCaja: 1, pagado: 1, cancelado: 1, depDevuelto: 1, incCasco: 1, incRack: 1, incCaja: 1 };

// La app llama con POST (cuerpo JSON en texto): {pin, action, tabla, obj, id}
function doPost(e) {
  let out;
  try {
    const b = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (b.action === 'getAll') out = { ok: true, data: getAll(b.pin) };
    else if (b.action === 'save') out = { ok: true, data: save(b.pin, b.tabla, b.obj) };
    else if (b.action === 'remove') out = { ok: true, data: remove(b.pin, b.tabla, b.id) };
    else if (b.action === 'ping') { check_(b.pin); out = { ok: true, data: 'pong' }; }
    else throw new Error('Accion desconocida');
  } catch (err) {
    out = { ok: false, error: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, app: 'retrosnap-caja', version: VERSION }))
    .setMimeType(ContentService.MimeType.JSON);
}

function hoja_(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    const h = TABS[name];
    // columnas de texto (fechas, ids) en formato texto para que Sheets no las transforme
    h.forEach((k, i) => { if (!NUM[k] && !BOOL[k]) sh.getRange(1, i + 1, sh.getMaxRows(), 1).setNumberFormat('@'); });
    sh.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold');
    sh.setFrozenRows(1);
  } else {
    // pestaña vieja: sumar al final las columnas nuevas que falten
    const h = TABS[name];
    const lastCol = Math.max(sh.getLastColumn(), 1);
    if (lastCol < h.length) {
      if (sh.getMaxColumns() < h.length) sh.insertColumnsAfter(sh.getMaxColumns(), h.length - sh.getMaxColumns());
      for (let i = lastCol; i < h.length; i++) {
        if (!NUM[h[i]] && !BOOL[h[i]]) sh.getRange(1, i + 1, sh.getMaxRows(), 1).setNumberFormat('@');
      }
      sh.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold');
    }
  }
  return sh;
}

function check_(pin) {
  if (!PIN || PIN === 'CAMBIAR') throw new Error('Falta poner el PIN en Code.gs');
  if (String(pin) !== String(PIN)) throw new Error('PIN');
}

function leer_(name) {
  const sh = hoja_(name);
  const h = TABS[name];
  const last = sh.getLastRow();
  if (last < 2) return [];
  const tz = Session.getScriptTimeZone();
  return sh.getRange(2, 1, last - 1, h.length).getValues()
    .filter(r => r[0] !== '')
    .map(r => {
      const o = {};
      h.forEach((k, i) => {
        let x = r[i];
        if (x instanceof Date) x = Utilities.formatDate(x, tz, 'yyyy-MM-dd');
        if (NUM[k]) x = Number(x) || 0;
        else if (BOOL[k]) x = (x === true || String(x).toLowerCase() === 'true');
        else x = String(x);
        o[k] = x;
      });
      if (o.extra) { try { const e = JSON.parse(o.extra); Object.keys(e).forEach(k => { if (!(k in o)) o[k] = e[k]; }); } catch (err) {} }
      delete o.extra;
      return o;
    });
}

/** Devuelve todo para pintar la app. */
function getAll(pin) {
  check_(pin);
  const out = {};
  Object.keys(TABS).forEach(n => out[n] = leer_(n));
  out._v = VERSION;
  return out;
}

/** Crea o actualiza una fila según su id. */
function save(pin, name, o) {
  check_(pin);
  if (!TABS[name]) throw new Error('Tabla desconocida');
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = hoja_(name);
    const known = {}; TABS[name].forEach(k => known[k] = 1);
    const extra = {}; Object.keys(o || {}).forEach(k => { if (!known[k]) extra[k] = o[k]; });
    const row = TABS[name].map(k => {
      if (k === 'extra') return Object.keys(extra).length ? JSON.stringify(extra) : '';
      const x = o[k];
      if (BOOL[k]) return !!x;
      if (NUM[k]) return Number(x) || 0;
      return x == null ? '' : String(x);
    });
    const i = filaDe_(sh, o.id);
    if (i) sh.getRange(i, 1, 1, row.length).setValues([row]);
    else sh.getRange(sh.getLastRow() + 1, 1, 1, row.length).setValues([row]);
  } finally {
    lock.releaseLock();
  }
  return true;
}

/** Borra una fila por id. */
function remove(pin, name, id) {
  check_(pin);
  if (!TABS[name]) throw new Error('Tabla desconocida');
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = hoja_(name);
    const i = filaDe_(sh, id);
    if (i) sh.deleteRow(i);
  } finally {
    lock.releaseLock();
  }
  return true;
}

function filaDe_(sh, id) {
  const last = sh.getLastRow();
  if (last < 2) return 0;
  const ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (let r = 0; r < ids.length; r++) if (String(ids[r][0]) === String(id)) return r + 2;
  return 0;
}
