(function () {
'use strict';
var KEY = 'perencana:v2', PW = 'perencana:pw', API = '/api/data';
var $ = function (s) { return document.querySelector(s); }, app = $('#app');
var COL = { teal: '#0e7490', blue: '#2563eb', indigo: '#4f46e5', violet: '#7c3aed', fuchsia: '#c026d3', rose: '#e11d48', orange: '#ea580c', amber: '#d99a06', lime: '#65a30d', green: '#16a34a', emerald: '#059669', slate: '#475569' };
var NAMES = { teal: 'Laut', blue: 'Biru', indigo: 'Indigo', violet: 'Ungu', fuchsia: 'Magenta', rose: 'Mawar', orange: 'Jingga', amber: 'Kuning', lime: 'Limau', green: 'Hijau', emerald: 'Zamrud', slate: 'Abu' };
var EMOJIS = ['🧳', '✈️', '🏖️', '🎉', '🎂', '💍', '🏠', '📦', '🎓', '💼', '🛒', '🍽️', '🏃', '📚', '🎁', '🌴', '⛰️', '🚗', '🏥', '⭐'];
var STYLES = [['gradient', 'Pita'], ['solid', 'Tebal'], ['stripe', 'Garis'], ['aurora', 'Polos']];
var TPL = {
  kosong: [],
  liburan: [['Dokumen', 'Paspor, tiket, asuransi', 'Penginapan dan transportasi dipesan'], ['Bawaan', 'Baju, obat, charger', 'Uang dan kartu'], ['Hari H', 'Cek dokumen dan kunci rumah']],
  acara: [['Persiapan', 'Tentukan tanggal dan tempat', 'Anggaran dan penanggung jawab'], ['Tamu dan undangan', 'Daftar tamu', 'Kirim undangan'], ['Hari H', 'Cek perlengkapan', 'Dokumentasi'], ['Setelah acara', 'Ucapan terima kasih', 'Bayar sisa tagihan']],
  pindahan: [['Sebelum pindah', 'Cari jasa angkut', 'Ubah alamat (bank, kantor, langganan)'], ['Packing', 'Kemas per ruangan dan beri label', 'Barang berharga dibawa sendiri'], ['Hari pindah', 'Cek meteran listrik dan air', 'Serah terima kunci'], ['Setelah pindah', 'Bongkar barang penting dulu', 'Lapor alamat baru']]
};
var LBL = { off: 'Lokal', busy: 'Menyinkronkan…', ok: 'Tersinkron', err: 'Gagal sinkron', ro: 'Perlu kata sandi', net: 'Luring', cfg: 'Belum tersambung' };
var HINT = { cfg: 'Penyimpanan online belum aktif karena GITHUB_TOKEN belum diatur di Vercel. Rencana tetap tampil dan perubahan tersimpan di perangkat ini.', ro: 'Perubahan baru tersimpan di perangkat ini saja. Masukkan kata sandi sinkronisasi untuk mengirimnya ke semua perangkat.' };
var S = { plans: [], del: {} }, cur = null, tab = 'c', edit = false, st = 'off', serr = '', undo = null, sure = false, msg = '', panel = false, timer = null, snT = null, sT = null;
/* Kata sandi bawaan 28122025: aplikasi langsung jalan di semua perangkat tanpa pengaturan.
   Bisa diganti di Sinkronisasi (dan SYNC_PASSWORD di Vercel) bila ingin lebih aman. */
var DEFAULT_PW = '28122025';
var syncPassword = localStorage.getItem(PW) || DEFAULT_PW;
var hideDone = false, lastFocus = null, gotoTop = false, booting = true, locked = false;
// Bagian terbuka/tertutup hanya disimpan di perangkat ini (tidak ikut sinkron, supaya tidak saling timpa).
var OPENK = 'perencana:open', openState = {}; try { openState = JSON.parse(localStorage.getItem(OPENK)) || {}; } catch (e) {}
var planDrag = null, touchPlanDrag = null, suppressCardClick = false;

function uid() { return Math.random().toString(36).slice(2, 9); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function oneEmoji(s) {
  s = String(s || '📌').trim();
  if (window.Intl && Intl.Segmenter) {
    var first = new Intl.Segmenter('id', { granularity: 'grapheme' }).segment(s)[Symbol.iterator]().next();
    return first.done ? '📌' : first.value.segment;
  }
  return Array.from(s)[0] || '📌';
}
function clone(x) { return JSON.parse(JSON.stringify(x)); }
function item(i, stop) {
  if (typeof i === 'string') { var q = i.split('|'); i = stop ? (q.length > 1 ? { tm: q[0], x: q[1] } : { tm: '', x: q[0] }) : { x: q[0], n: q[1] || '' }; }
  i.id = i.id || uid(); i.d = i.d ? 1 : 0; return i;
}
function norm(p) {
  p.gone = p.gone || {};
  p.id = p.id || uid(); p.color = p.color || 'teal'; p.emoji = oneEmoji(p.emoji); p.title = p.title || 'Rencana'; p.note = p.note || '';
  p.sections = (p.sections || []).map(function (s) { s.id = s.id || uid(); s.items = (s.items || []).map(function (i) { return item(i, 0); }); return s; });
  p.days = (p.days || []).map(function (y) { y.id = y.id || uid(); y.stops = (y.stops || []).map(function (i) { return item(i, 1); }); return y; });
  return p;
}
function prog(p) { var a = 0, d = 0; p.sections.forEach(function (s) { s.items.forEach(function (i) { a++; d += i.d; }); }); p.days.forEach(function (y) { y.stops.forEach(function (i) { a++; d += i.d; }); }); return [d, a, a ? Math.round(d / a * 100) : 0]; }
/* Tanggal "YYYY-MM-DD" selalu dibaca sebagai tengah malam waktu lokal (bukan UTC),
   supaya hitung mundur dan "Tambah hari" tidak bergeser sehari di WIB/WITA/WIT. */
function pd(s) { return new Date(s + 'T00:00'); }
function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function today() { var t = new Date(); t.setHours(0, 0, 0, 0); return t; }
function cd(p) {
  if (!p.start) return ''; var t = today();
  var s = pd(p.start), e = pd(p.end && p.end >= p.start ? p.end : p.start), n = Math.round((s - t) / 864e5);
  return n > 0 ? 'H-' + n : t <= e ? (n === 0 ? 'Hari ini' : 'Sedang berlangsung') : 'Selesai';
}

/* ---------- penyimpanan lokal + enkripsi + sinkron ---------- */
/* Enkripsi v2: kunci AES-GCM diturunkan dari kata sandi sinkron (PBKDF2, 310 ribu putaran,
   garam acak per file). Tanpa kata sandi, data.json di GitHub tidak bisa dibaca siapa pun.
   v1 lama memakai kunci tetap yang dulu ada di config.js; hanya dipakai untuk MEMBACA data
   lama sekali saat migrasi, lalu penyimpanan berikutnya selalu v2. */
var LEGACY_V1 = '28122025', ITER = 310000;
var enc = new TextEncoder(), keys = {}, salt = null;
function b64(u) { var s = ''; new Uint8Array(u).forEach(function (c) { s += String.fromCharCode(c); }); return btoa(s); }
function ub(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
async function derive(secret, saltBytes, iter) {
  var id = secret + '|' + b64(saltBytes) + '|' + iter;
  if (keys[id]) return keys[id];
  var m = await crypto.subtle.importKey('raw', enc.encode(secret), 'PBKDF2', false, ['deriveKey']);
  return (keys[id] = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: saltBytes, iterations: iter, hash: 'SHA-256' }, m, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']));
}
async function seal(d) {
  if (!salt) salt = crypto.getRandomValues(new Uint8Array(16));
  var iv = crypto.getRandomValues(new Uint8Array(12));
  var k = await derive(syncPassword, salt, ITER);
  return { v: 2, s: b64(salt), k: ITER, i: b64(iv), c: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, enc.encode(JSON.stringify(d)))) };
}
async function open(b) {
  if (!b) return null;
  if (b.c) {
    var k;
    if (b.v === 2) { salt = ub(b.s); k = await derive(syncPassword, salt, b.k || ITER); }
    else k = await derive(LEGACY_V1, enc.encode('perencana:v2'), 100000);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ub(b.i) }, k, ub(b.c))));
  }
  return b.plans ? b : null;
}
async function req(url, o) {
  var options = Object.assign({ cache: 'no-store', headers: { 'Content-Type': 'application/json' } }, o);
  if (syncPassword) options.headers.Authorization = 'Bearer ' + syncPassword;
  var r = await fetch(url, options);
  if (!r.ok) {
    var detail = '';
    try { var body = await r.json(); detail = body.message || ''; } catch (e) {}
    throw new Error('http ' + r.status + (detail ? ': ' + detail : ''));
  }
  return { sha: r.headers.get('X-Data-Sha') || '', data: await r.json() };
}
/* Penggabungan per item. Setiap bagian, hari, item, dan kegiatan membawa stempel waktu `u`;
   penghapusan dicatat di `gone` milik rencana. Dua perangkat yang mencentang item berbeda
   pada rencana yang sama sekarang sama-sama selamat. Isian tingkat rencana (judul, tanggal,
   warna, …) memakai stempel `fu` tersendiri. */
function maxMap(a, b) { var m = Object.assign({}, a || {}); Object.keys(b || {}).forEach(function (k) { m[k] = Math.max(m[k] || 0, b[k]); }); return m; }
function mergeList(la, lb, aFirst, gone, child) {
  la = la || []; lb = lb || [];
  var A = {}, B = {}; la.forEach(function (x) { A[x.id] = x; }); lb.forEach(function (x) { B[x.id] = x; });
  var first = aFirst ? la : lb, second = aFirst ? lb : la, ids = [];
  first.concat(second).forEach(function (x) { if (ids.indexOf(x.id) < 0) ids.push(x.id); });
  return ids.map(function (id) {
    var x = A[id], y = B[id];
    if (!x || !y) return x || y;
    var xNew = (x.u || 0) > (y.u || 0) || ((x.u || 0) === (y.u || 0) && aFirst);
    var o = Object.assign({}, xNew ? x : y);
    if (child) o[child] = mergeList(x[child], y[child], xNew, gone, null);
    return o;
  }).filter(function (x) { return (gone[x.id] || 0) <= (x.u || 0); });
}
function mergePlan(a, b) {
  if (!a || !b) return a || b;
  if (a === b || stable(a) === stable(b)) return a;
  var base = Object.assign({}, (a.fu || 0) >= (b.fu || 0) ? a : b), aNewer = (a.u || 0) >= (b.u || 0);
  base.gone = maxMap(a.gone, b.gone);
  base.sections = mergeList(a.sections, b.sections, aNewer, base.gone, 'items');
  base.days = mergeList(a.days, b.days, aNewer, base.gone, 'stops');
  base.u = Math.max(a.u || 0, b.u || 0); base.fu = Math.max(a.fu || 0, b.fu || 0);
  return base;
}
function merge(a, b) {
  var del = maxMap(a.del, b.del), m = {};
  (a.plans || []).forEach(function (p) { m[p.id] = p; });
  (b.plans || []).forEach(function (p) { m[p.id] = m[p.id] ? mergePlan(m[p.id], p) : p; });
  var plans = Object.keys(m).map(function (k) { return m[k]; }).filter(function (p) { return (del[p.id] || 0) <= (p.u || 0); })
    .sort(function (x, y) { return (x.ord || 0) - (y.ord || 0) || String(x.title).localeCompare(String(y.title)); });
  return { plans: plans, del: del };
}
// Tanda tangan isi (urutan kunci distabilkan) untuk tahu apakah ada yang perlu dikirim atau digambar ulang.
function stable(v) {
  if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + stable(v[k]); }).join(',') + '}';
  return JSON.stringify(v === undefined ? null : v);
}
function sig(d) { return stable({ plans: d.plans || [], del: d.del || {} }); }
function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function stText() { var d = serr || HINT[st] || ''; return LBL[st] + (d ? ': ' + d : ''); }
function pill() { document.querySelectorAll('.pill').forEach(function (e) { e.className = 'pill ' + st; e.textContent = LBL[st]; }); if (panel) { var sb = document.getElementById('sh-st'); if (sb) sb.textContent = stText(); } }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
/* Hanya satu sinkronisasi berjalan sekaligus. Pemicu lain (timer, fokus, simpan) saat sedang
   sinkron cukup menandai "ulangi", sehingga tidak ada dua PUT yang saling bertabrakan. */
var syncing = null, syncAgain = false;
function sync() {
  if (syncing) { syncAgain = true; return syncing; }
  syncing = runSync().then(function () {
    syncing = null;
    if (syncAgain) { syncAgain = false; return sync(); }
  });
  return syncing;
}
async function runSync() {
  if (!syncPassword) { st = 'ro'; serr = ''; pill(); return; }
  st = 'busy'; pill();
  try {
    for (var attempt = 0; attempt < 4; attempt++) {
      var rem = null, got;
      try { got = await req(API); rem = await open(got.data); }
      catch (e) {
        if (e.name === 'OperationError') throw new Error('Kata sandi ini tidak bisa membuka data. Data mungkin dienkripsi dengan kata sandi lama.');
        throw e;
      }
      var m = merge(S, rem || { plans: [], del: {} });
      if (sig(m) !== sig(S)) { S = m; saveLocal(); var a = document.activeElement; if (!(a && /INPUT|SELECT/.test(a.tagName))) render(); }
      // Kirim bila ada perubahan lokal, atau bila data di server masih format lama (v1/tanpa enkripsi).
      if (!rem || sig(m) !== sig(rem) || got.data.v !== 2) {
        var headers = { 'Content-Type': 'application/json' };
        if (got.sha) headers['X-Base-Sha'] = got.sha;
        try { await req(API, { method: 'PUT', headers: headers, body: JSON.stringify(await seal(m)) }); }
        catch (e) { if (e.message.indexOf('http 409') === 0 && attempt < 3) { await wait(400 * (attempt + 1)); continue; } throw e; }
      }
      st = 'ok'; serr = '';
      break;
    }
  } catch (e) {
    var errorMessage = e.message || String(e);
    if (e instanceof TypeError || (navigator.onLine === false)) { st = 'net'; serr = 'Tidak ada koneksi. Perubahan tetap tersimpan di perangkat ini dan dikirim saat online.'; }
    else {
      st = 'err';
      if (errorMessage.indexOf('http 401') === 0) serr = 'Kata sandi tidak cocok. Periksa lagi kata sandi di menu Sinkronisasi.';
      else if (errorMessage.indexOf('http 409') === 0) serr = 'Data sedang diubah perangkat lain. Coba sinkron lagi.';
      else if (errorMessage.indexOf('GITHUB_TOKEN is not configured') !== -1) { st = 'cfg'; serr = ''; }
      else serr = errorMessage;
    }
  }
  pill();
}
function later() { clearTimeout(sT); sT = setTimeout(sync, 1200); }
var lastStamp = 0;
function now() { lastStamp = Math.max(Date.now(), lastStamp + 1); return lastStamp; }
/* touch(p) menandai rencana berubah; touch(p, 'f') untuk isian tingkat rencana;
   touch(p, entitas | [entitas]) juga menstempel bagian/hari/item yang diubah. */
function touch(p, e) {
  var t = now(); p.u = t;
  if (e === 'f') p.fu = t; else if (e) [].concat(e).forEach(function (x) { if (x) x.u = t; });
  saveLocal(); later();
}

async function loadBundled() {
  try {
    var r = await fetch('data.json', { cache: 'no-store' }); if (!r.ok) return;
    var o = await open(await r.json());
    if (o && Array.isArray(o.plans) && !S.plans.length) { S = { plans: o.plans.map(norm), del: o.del || {} }; saveLocal(); }
  } catch (e) {}
}

/* ---------- tampilan ---------- */
var IC = {
  c: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h2l1.5 1.5L10 5.5"/><path d="M13 7h7"/><path d="M4 12.5h2l1.5 1.5 2.5-2.5"/><path d="M13 13h7"/><path d="M5 19h3M13 19h7"/></svg>',
  j: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M8 14h2M14 14h2M8 17h2"/></svg>',
  e: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>',
  grip: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="6" r="1.4"/><circle cx="15" cy="6" r="1.4"/><circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="9" cy="18" r="1.4"/><circle cx="15" cy="18" r="1.4"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
  chev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9.5l5 5 5-5"/></svg>',
  more: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6.5h14M5 12h14M5 17.5h8"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
  link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  cam: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
  mark: '<svg viewBox="0 0 28 28" aria-hidden="true"><rect x="3" y="5" width="22" height="20" rx="3" fill="var(--sheet)" stroke="currentColor" stroke-width="2"/><path d="M3 8a3 3 0 0 1 3-3h16a3 3 0 0 1 3 3v3H3z" fill="var(--red)"/><circle cx="9" cy="8" r="1.3" fill="var(--sheet)"/><circle cx="19" cy="8" r="1.3" fill="var(--sheet)"/><text x="14" y="21.5" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor" font-family="Archivo, sans-serif">P</text></svg>'
};

/* Kalender: nama hari, bulan, dan pasaran Jawa (17-08-1945 = Jumat Legi). */
var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
var PASARAN = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'];
function pasaran(d) { var n = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(1945, 7, 17)) / 864e5); return PASARAN[((n % 5) + 5) % 5]; }
function hariPasaran(d) { return HARI[d.getDay()] + ' ' + pasaran(d); }
function tglPanjang(d, tahun) { return hariPasaran(d) + ', ' + d.getDate() + ' ' + BULAN[d.getMonth()] + (tahun ? ' ' + d.getFullYear() : ''); }
function isSun(d) { return d && d.getDay() === 0; }
function rentang(p) {
  if (!p.start) return 'Tanpa tanggal';
  var s = pd(p.start), e = p.end && p.end > p.start ? pd(p.end) : null;
  if (!e) return tglPanjang(s, true);
  return tglPanjang(s, s.getFullYear() !== e.getFullYear()) + ' – ' + tglPanjang(e, true);
}
/* Angka besar di lembar kalender: hitung mundur, "hari ini", atau hari ke berapa. */
function countdown(p) {
  if (!p.start) return null;
  var t = today(), s = pd(p.start), e = pd(p.end && p.end >= p.start ? p.end : p.start), n = Math.round((s - t) / 864e5);
  var total = Math.round((e - s) / 864e5) + 1;
  if (n > 0) return { num: String(n), unit: n === 1 ? 'hari lagi, besok' : 'hari lagi', sun: isSun(s) };
  if (n === 0) return { num: String(s.getDate()), unit: 'mulai hari ini', sun: isSun(s), today: true };
  if (t <= e) { var k = 1 - n; return { num: String(k), unit: 'hari berjalan dari ' + total, sun: isSun(t) }; }
  return { num: String(e.getDate()), unit: 'sudah lewat', sun: isSun(e), past: true };
}

function col(p) { return COL[p.color] || (/^#[0-9a-f]{6}$/i.test(p.color || '') ? p.color : COL.teal); }
function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function lum(h) { var a = rgb(h).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; }
function cover(p) { var c = col(p); return '--c:' + c + ';--on:' + (lum(c) > .3 ? '#17181a' : '#ffffff'); }
function holes(n) { var h = '<span class="bind" aria-hidden="true">'; for (var i = 0; i < n; i++) h += '<i></i>'; return h + '</span>'; }
function bar(q, id) { return '<span class="bar" aria-hidden="true"><i' + (id ? ' id="' + id + '"' : '') + ' style="width:' + q[2] + '%"></i></span>'; }
function remaining() { var n = 0; S.plans.forEach(function (p) { var q = prog(p); n += q[1] - q[0]; }); return n; }
function featured() {
  var t = today(), best = null;
  if (S.plans.some(function (p) { return p.orderManual; })) {
    var first = S.plans[0];
    return first && first.start && pd(first.end || first.start) >= t ? first : null;
  }
  S.plans.forEach(function (p) { if (!p.start) return; if (pd(p.end || p.start) < t) return; if (!best || p.start < best.start) best = p; });
  return best;
}
function visiblePlanOrder() {
  var pinned = featured();
  return pinned ? [pinned].concat(S.plans.filter(function (p) { return p !== pinned; })) : S.plans.slice();
}
function reorderPlan(fromId, toId, after) {
  var original = visiblePlanOrder(), ordered = original.slice();
  var from = ordered.findIndex(function (p) { return p.id === fromId; });
  var target = ordered.find(function (p) { return p.id === toId; });
  if (from < 0 || !target || fromId === toId) return;
  var moved = ordered.splice(from, 1)[0], targetIndex = ordered.indexOf(target);
  ordered.splice(targetIndex + (after ? 1 : 0), 0, moved);
  if (ordered.every(function (p, i) { return p === original[i]; })) return;
  var stamp = now();
  S.plans.forEach(function (p) { stamp = Math.max(stamp, (Number(p.u) || 0) + 1); });
  ordered.forEach(function (p, i) { p.ord = i; p.u = stamp; p.fu = stamp; p.orderManual = true; });
  S.plans = ordered;
  saveLocal(); later(); render();
  var card = document.querySelector('.home-plan[data-p="' + fromId + '"]');
  if (card && document.activeElement === document.body) card.focus();
  snack('Urutan rencana diperbarui');
}
var DRAG = ' draggable="true" aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown" aria-description="Seret pegangan untuk mengubah urutan, atau Alt dan panah atas/bawah."';
function dblock(dateStr, extra) {
  var d = dateStr ? pd(dateStr) : null;
  return '<span class="dblock' + (isSun(d) ? ' sun' : '') + (extra || '') + '" aria-hidden="true"><i class="band"></i><b>' + (d ? d.getDate() : '–') + '</b><span>' + (d ? BLN[d.getMonth()] : '') + '</span></span>';
}
function rowHtml(p, reorderable) {
  var q = prog(p), c = cd(p), nx = nextItem(p);
  var sub = [c || 'Tanpa tanggal'];
  if (nx) sub.push('Berikutnya: ' + nx); else if (q[1]) sub.push('Semua langkah selesai');
  return '<li><button class="home-plan agenda-row"' + (reorderable ? DRAG : '') + ' data-a="open" data-p="' + p.id + '" style="' + cover(p) + '">' + dblock(p.start) +
    '<span class="ar-main"><span class="ar-title"><span class="emo">' + esc(p.emoji) + '</span>' + esc(p.title) + '</span><span class="ar-sub">' + esc(sub.join(' · ')) + '</span></span>' +
    '<span class="ar-count"><b>' + q[0] + '</b>/' + q[1] + '</span>' + bar(q) +
    (reorderable ? '<span class="drag-hint" aria-hidden="true">' + IC.grip + '</span>' : '') + '</button></li>';
}
var SEEN = 'perencana:sheet';
function sheetHtml(p, reorderable) {
  var q = prog(p), k = countdown(p), s = pd(p.start), nx = nextItem(p);
  var seen = null; try { seen = JSON.parse(localStorage.getItem(SEEN)); } catch (e) {}
  var tear = !booting && seen && seen.id === p.id && seen.num !== k.num && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  try { localStorage.setItem(SEEN, JSON.stringify({ id: p.id, num: k.num })); } catch (e) {}
  var head = '<span class="sh-head"><span>' + BULAN[s.getMonth()] + ' ' + s.getFullYear() + '</span><span class="emo">' + esc(p.emoji) + '</span></span>';
  var page = function (num, cls) { return '<span class="sh-num' + cls + '">' + esc(num) + '</span>'; };
  return '<button class="home-plan cal-sheet" data-style="' + esc(p.style || 'gradient') + '"' + (reorderable ? DRAG : '') + ' data-a="open" data-p="' + p.id + '" style="' + cover(p) + '">' + holes(9) + (p.img ? '<span class="cover-photo">' + imgTag(p.img, '') + '</span>' : '') +
    '<span class="sh-page">' + head + page(k.num, (k.sun ? ' sun' : '') + (k.num.length > 2 ? ' long' : '')) +
    '<span class="sh-unit">' + esc(k.unit) + '</span><span class="sh-date">' + esc(tglPanjang(s, false)) + '</span>' +
    '<span class="sh-title">' + esc(p.title) + '</span>' + (p.note ? '<span class="sh-note">' + esc(p.note) + '</span>' : '') +
    '<span class="sh-next">' + (nx ? '<b>Berikutnya</b> ' + esc(nx) : (q[1] ? 'Semua langkah selesai' : 'Belum ada langkah')) + '</span>' +
    '<span class="sh-prog"><span><b>' + q[0] + '</b> dari ' + q[1] + ' selesai</span>' + bar(q) + '</span></span>' +
    (tear ? '<span class="tear" aria-hidden="true">' + holes(9) + '<span class="sh-page">' + head + page(seen.num, '') + '</span></span>' : '') +
    (reorderable ? '<span class="drag-hint" aria-hidden="true">' + IC.grip + '</span>' : '') + '</button>';
}
function styler(p) {
  var c = col(p), isKey = Object.keys(COL).some(function (k) { return COL[k] === c; });
  var h = '<section class="panel styler" aria-labelledby="sty-h"><h2 id="sty-h">Tampilan lembar</h2><div class="srow"><span class="slabel" id="sl-col">Warna pita</span><div class="swatches" role="group" aria-labelledby="sl-col">';
  Object.keys(NAMES).forEach(function (k) { h += '<button class="sw' + (COL[k] === c ? ' on' : '') + '" data-a="color" data-v="' + k + '" style="--sw:' + COL[k] + '" aria-label="' + NAMES[k] + '" aria-pressed="' + (COL[k] === c) + '"></button>'; });
  h += '<label class="sw custom' + (isKey ? '' : ' on') + '" style="--sw:' + c + '"><input type="color" data-f="color" value="' + c + '" aria-label="Warna sendiri"><span>Pilih</span></label></div></div>';
  h += '<div class="srow"><span class="slabel" id="sl-sty">Bentuk pita</span><div class="chips" role="group" aria-labelledby="sl-sty">';
  STYLES.forEach(function (x) { h += '<button class="chip-btn" data-a="style" data-v="' + x[0] + '" aria-pressed="' + ((p.style || 'gradient') === x[0]) + '">' + x[1] + '</button>'; });
  h += '</div></div><div class="srow"><span class="slabel">Foto sampul <small>(opsional)</small></span><div class="chips">' + (p.img ? '<label class="btn">Ganti foto<input type="file" accept="image/*" data-up="plan" hidden></label><button class="btn dng" data-a="rmcover">Hapus foto</button>' : '<label class="btn">' + IC.cam + 'Tambah foto<input type="file" accept="image/*" data-up="plan" hidden></label>') + '</div></div>';
  h += '<div class="srow"><span class="slabel" id="sl-ico">Ikon</span><div class="emojis" role="group" aria-labelledby="sl-ico">';
  EMOJIS.forEach(function (e) { h += '<button class="eb' + (p.emoji === e ? ' on' : '') + '" data-a="emoji" data-v="' + e + '" aria-label="Ikon ' + e + '" aria-pressed="' + (p.emoji === e) + '">' + e + '</button>'; });
  return h + '<input type="text" class="eb-in" data-f="emoji" value="' + esc(p.emoji) + '" maxlength="16" aria-label="Ikon sendiri"></div></div></section>';
}
function nextItem(p) {
  for (var i = 0; i < p.sections.length; i++) for (var j = 0; j < p.sections[i].items.length; j++) if (!p.sections[i].items[j].d) return p.sections[i].items[j].x;
  // Checklist beres: tampilkan kegiatan jadwal berikutnya yang belum dicentang.
  for (var k = 0; k < p.days.length; k++) for (var m = 0; m < p.days[k].stops.length; m++) {
    var s = p.days[k].stops[m]; if (!s.d) return (s.tm ? s.tm + ' · ' : '') + s.x;
  }
  return '';
}
function dayHead(y) {
  var d = y.date ? pd(y.date) : null, now0 = d && d.getTime() === today().getTime();
  return dblock(y.date, now0 ? ' today' : '') + '<div class="dh"><span class="dd' + (isSun(d) ? ' sun' : '') + '">' + (d ? hariPasaran(d) : 'Tanpa tanggal') + (now0 ? ' · hari ini' : '') + '</span><h2>' + esc(y.t) + '</h2></div>';
}
function P() { return S.plans.filter(function (p) { return p.id === cur; })[0]; }
function Sx(p, id) { return p.sections.filter(function (s) { return s.id === id; })[0]; }
function Yx(p, id) { return p.days.filter(function (s) { return s.id === id; })[0]; }
function pillHtml() { return '<button class="pill ' + st + '" data-a="panel" aria-label="Status sinkronisasi: ' + LBL[st] + '">' + LBL[st] + '</button>'; }
function reorderAttrs(type, id, parent) {
  return ' data-reorder-item data-reorder-type="' + type + '" data-reorder-id="' + esc(id) + '" data-reorder-parent="' + esc(parent || '') + '"';
}
function reorderHandle(label) {
  return edit ? '<span class="reorder-handle" draggable="true" tabindex="0" role="button" aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown" aria-label="Seret untuk mengurutkan: ' + esc(label) + '">' + IC.grip + '</span>' : '';
}
function isOpen(s) { return openState[s.id] !== undefined ? openState[s.id] : s.o !== false; }
function topBar(left) { return '<header class="top">' + left + pillHtml() + '</header>'; }
function home() {
  var t = today();
  var h = topBar('<a class="wordmark" href="./">' + IC.mark + '<span>Perencana</span></a>') +
    '<section class="intro"><h1>Rencana Anda</h1><p class="today-line' + (isSun(t) ? ' sun' : '') + '">' + tglPanjang(t, true) + '</p>' +
    (S.plans.length ? '<p class="tally"><b>' + S.plans.length + '</b> rencana · <b>' + remaining() + '</b> langkah tersisa</p>' : '') + '</section>';
  var ft = featured(), rest = S.plans.filter(function (p) { return p !== ft; }), reo = S.plans.length > 1;
  if (ft) h += sheetHtml(ft, reo);
  if (booting && !S.plans.length) h += '<p class="loading" role="status">Membuka rencana…</p>';
  else if (!S.plans.length) h += '<div class="empty">' + holes(7) + '<div><p><b>Belum ada rencana.</b></p><p>Buat satu di bawah. Rencana bertanggal akan tampil sebagai lembar kalender dengan hitung mundur.</p></div></div>';
  if (rest.length) {
    h += '<section class="agenda" aria-labelledby="ag-h"><div class="sec-head"><h2 id="ag-h">' + (ft ? 'Rencana lainnya' : 'Semua rencana') + '</h2><span class="count">' + rest.length + '</span></div><ol class="agenda-list">';
    rest.forEach(function (p) { h += rowHtml(p, reo); });
    h += '</ol></section>';
  }
  return h + '<section class="panel new" aria-labelledby="new-h"><h2 id="new-h">Buat rencana baru</h2><p>Mulai dari template, lalu sesuaikan langkah dan jadwalnya.</p><div class="new-form"><input type="text" id="nt" placeholder="Contoh: Liburan akhir tahun" aria-label="Judul rencana"><select id="tp" aria-label="Template rencana"><option value="kosong">Kosong</option><option value="liburan">Liburan</option><option value="acara">Acara</option><option value="pindahan">Pindahan</option></select><button class="btn pri" data-a="newplan">Buat rencana</button></div></section>';
}
function lists(p) {
  var h = '<div class="paper reorder-list">';
  if (!p.sections.length) h += '<p class="blank">Belum ada bagian checklist.' + (edit ? '' : ' Tekan <b>Ubah</b> untuk menambah bagian.') + '</p>';
  p.sections.forEach(function (s) {
    var c = s.items.filter(function (i) { return i.d; }).length, full = s.items.length && c === s.items.length;
    h += '<details class="sec"' + reorderAttrs('section', s.id) + ' data-s="' + s.id + '"' + (isOpen(s) ? ' open' : '') + '><summary>' + reorderHandle('bagian ' + s.t) + '<span class="sec-t"><b>' + esc(s.t) + '</b>' + (s.w ? '<small>' + esc(s.w) + '</small>' : '') + '</span><span class="cnt' + (full ? ' ok' : '') + '" id="c' + s.id + '">' + c + '/' + s.items.length + '</span><span class="chev">' + IC.chev + '</span></summary><ul>';
    s.items.forEach(function (i) {
      if (hideDone && !edit && i.d) return;
      h += '<li' + reorderAttrs('item', i.id, s.id) + (edit ? ' class="sortable-row"' : '') + '>' + reorderHandle('item ' + i.x) + (edit
        ? '<div class="row"><div class="fields"><textarea class="grow" rows="1" data-f="x" data-s="' + s.id + '" data-i="' + i.id + '" aria-label="Nama item">' + esc(i.x) + '</textarea><input type="text" class="note-in" data-f="n" data-s="' + s.id + '" data-i="' + i.id + '" value="' + esc(i.n) + '" placeholder="Catatan (opsional)" aria-label="Catatan untuk ' + esc(i.x) + '"></div><button class="x" data-a="deli" data-s="' + s.id + '" data-i="' + i.id + '" aria-label="Hapus ' + esc(i.x) + '">' + IC.x + '</button></div>'
        : '<label class="tick"><input type="checkbox" data-f="chk" data-s="' + s.id + '" data-i="' + i.id + '"' + (i.d ? ' checked' : '') + '><span>' + esc(i.x) + (i.n ? '<small class="nt">' + esc(i.n) + '</small>' : '') + detMarks(i) + '</span></label>' + detBtn('i', s.id, i)) + '</li>';
    });
    h += '</ul>';
    if (!edit) h += '<form class="qa" data-qa="' + s.id + '"><input type="text" name="q" placeholder="Tambah item" aria-label="Tambah item ke ' + esc(s.t) + '" autocomplete="off"><button class="btn" type="submit">Tambah</button></form>';
    if (edit) h += '<div class="foot"><div class="row"><input type="text" id="a' + s.id + '" placeholder="Tambah item" aria-label="Item baru di ' + esc(s.t) + '"><button class="btn pri" data-a="addi" data-s="' + s.id + '">Tambah</button></div><div class="row"><input type="text" data-f="st" data-s="' + s.id + '" value="' + esc(s.t) + '" aria-label="Nama bagian"><input type="text" class="narrow" data-f="sw" data-s="' + s.id + '" value="' + esc(s.w) + '" placeholder="Waktu" aria-label="Waktu bagian"></div><button class="btn dng" data-a="dels" data-s="' + s.id + '">Hapus bagian</button></div>';
    h += '</details>';
  });
  h += '</div>';
  if (edit) h += '<div class="panel add-sec"><div class="row"><input type="text" id="ns" placeholder="Bagian baru" aria-label="Nama bagian baru"><button class="btn pri" data-a="adds">Tambah bagian</button></div></div>';
  return h;
}
function days(p) {
  var h = '<div class="reorder-list days" style="' + cover(p) + '">';
  p.days.forEach(function (y) {
    h += '<div class="day"' + reorderAttrs('day', y.id) + '><header>' + reorderHandle('hari ' + y.t) + (edit
      ? '<div class="row"><input type="date" data-f="dd" data-y="' + y.id + '" value="' + esc(y.date) + '" aria-label="Tanggal"><input type="text" data-f="dt" data-y="' + y.id + '" value="' + esc(y.t) + '" aria-label="Judul hari"></div>'
      : dayHead(y)) + '</header><ul>';
    y.stops.forEach(function (i) {
      h += '<li' + reorderAttrs('stop', i.id, y.id) + (edit ? ' class="sortable-row"' : '') + '>' + reorderHandle('kegiatan ' + i.x) + (edit
        ? '<div class="row"><input type="time" class="time-in" data-f="tm" data-y="' + y.id + '" data-i="' + i.id + '" value="' + esc(i.tm) + '" aria-label="Waktu"><textarea class="grow" rows="1" data-f="sx" data-y="' + y.id + '" data-i="' + i.id + '" aria-label="Kegiatan">' + esc(i.x) + '</textarea><button class="x" data-a="delt" data-y="' + y.id + '" data-i="' + i.id + '" aria-label="Hapus ' + esc(i.x) + '">' + IC.x + '</button></div>'
        : '<label class="tick stop' + (i.tm ? '' : ' no-tm') + '"><input type="checkbox" data-f="schk" data-y="' + y.id + '" data-i="' + i.id + '"' + (i.d ? ' checked' : '') + '>' + (i.tm ? '<span class="tm">' + esc(i.tm) + '</span>' : '') + '<span>' + esc(i.x) + detMarks(i) + '</span></label>' + detBtn('t', y.id, i)) + '</li>';
    });
    if (!y.stops.length && !edit) h += '<li class="blank">Belum ada kegiatan.</li>';
    h += '</ul>';
    if (edit) h += '<div class="foot"><div class="row"><input type="text" id="t' + y.id + '" placeholder="Tambah kegiatan" aria-label="Kegiatan baru"><button class="btn pri" data-a="addt" data-y="' + y.id + '">Tambah</button></div><button class="btn dng" data-a="deld" data-y="' + y.id + '">Hapus hari</button></div>';
    h += '</div>';
  });
  h += '</div>';
  if (!p.days.length) h += '<p class="blank paper">Belum ada jadwal.' + (edit ? '' : ' Tekan <b>Ubah</b> lalu <b>Tambah hari</b>.') + '</p>';
  if (edit) h += '<button class="btn pri wide" data-a="addd">Tambah hari</button>';
  return h;
}
function plan(p) {
  var r = prog(p), k = countdown(p);
  var h = topBar('<button class="back" data-a="home">' + IC.back + '<span>Semua rencana</span></button>');
  h += '<section class="plan-sheet' + (edit ? ' editing' : '') + '" data-style="' + esc(p.style || 'gradient') + '" style="' + cover(p) + '">' + holes(9) + (p.img ? '<div class="cover-photo">' + imgTag(p.img, 'Foto sampul ' + p.title) + '</div>' : '') + '<div class="ps-body">';
  if (k) h += '<div class="ps-num' + (k.sun ? ' sun' : '') + '"><b>' + esc(k.num) + '</b><span>' + esc(k.unit) + '</span></div>';
  h += '<div class="ps-main"><span class="emo ps-emo">' + esc(p.emoji) + '</span>';
  if (edit) {
    h += '<label class="fl">Judul<textarea class="grow" rows="1" data-f="title">' + esc(p.title) + '</textarea></label><label class="fl">Keterangan<textarea class="grow" rows="1" data-f="note" placeholder="Opsional">' + esc(p.note) + '</textarea></label><div class="row two"><label class="fl">Mulai<input type="date" data-f="start" value="' + esc(p.start) + '"></label><label class="fl">Selesai<input type="date" data-f="end" value="' + esc(p.end) + '"></label></div>';
  } else h += '<h1>' + esc(p.title) + '</h1>' + (p.note ? '<p class="ps-note">' + esc(p.note) + '</p>' : '') + '<p class="ps-dates">' + esc(rentang(p)) + '</p>';
  h += '</div></div><div class="ps-prog"><span id="st" aria-live="polite"><b>' + r[0] + '</b> dari ' + r[1] + ' selesai</span>' + bar(r, 'pbar') + '</div></section>';
  if (edit) h += styler(p) + '<p class="hint">Seret pegangan ' + '<span class="inline-ic">' + IC.grip + '</span> untuk mengurutkan bagian, hari, dan item. Dengan keyboard: fokuskan pegangan, lalu Alt + panah.</p>';
  if (tab === 'c' && !edit) h += '<div class="toolbar"><button class="chip-btn" data-a="hide" aria-pressed="' + hideDone + '">Sembunyikan yang selesai</button></div>';
  h += tab === 'c' ? lists(p) : days(p);
  if (edit) h += '<div class="panel plan-tools"><button class="btn" data-a="dupplan">Duplikat rencana</button><button class="btn" data-a="reset"' + (r[0] ? '' : ' disabled') + '>Kosongkan centang</button><button class="btn dng" data-a="delplan">Hapus rencana ini</button></div>';
  h += '<nav class="nav" aria-label="Navigasi rencana"><div>' +
    '<button class="tabbtn' + (tab === 'c' ? ' on' : '') + '" aria-pressed="' + (tab === 'c') + '" data-a="tab" data-v="c">' + IC.c + '<span>Checklist</span></button>' +
    '<button class="tabbtn' + (tab === 'j' ? ' on' : '') + '" aria-pressed="' + (tab === 'j') + '" data-a="tab" data-v="j">' + IC.j + '<span>Jadwal</span></button>' +
    '<button class="tabbtn edit' + (edit ? ' editing' : '') + '" aria-pressed="' + edit + '" data-a="edit">' + (edit ? IC.ok : IC.e) + '<span>' + (edit ? 'Selesai' : 'Ubah') + '</span></button></div></nav>';
  return h;
}
function unlock() {
  return topBar('<span class="wordmark">' + IC.mark + '<span>Perencana</span></span>') +
    '<section class="unlock">' + holes(7) + '<div class="ul-body"><span class="ul-ic">' + IC.lock + '</span><h1>Buka rencana keluarga</h1><p>Rencana disimpan terenkripsi. Masukkan kata sandi keluarga untuk membukanya di perangkat ini. Kata sandi hanya disimpan di perangkat ini.</p>' +
    '<form id="unlock-form"><label class="fl">Kata sandi<input type="password" name="pw" autocomplete="current-password" required></label><button class="btn pri wide" type="submit">Buka</button></form>' +
    (serr ? '<p class="err" role="alert">' + esc(serr) + '</p>' : '') + '</div></section>';
}
function grow(el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 2 + 'px'; }
document.addEventListener('input', function (e) { if (e.target.classList && e.target.classList.contains('grow')) grow(e.target); });
document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && e.target.classList && e.target.classList.contains('grow')) { e.preventDefault(); e.target.blur(); } });
function render() {
  var p = cur && P(); if (cur && !p) cur = null;
  document.body.classList.toggle('in-plan', !!p);
  app.innerHTML = locked ? unlock() : p ? plan(p) : home();
  if (!(window.CSS && CSS.supports('field-sizing', 'content'))) app.querySelectorAll('textarea.grow').forEach(grow);
  var tr = app.querySelector('.tear'); if (tr) tr.addEventListener('animationend', function () { tr.remove(); });
}
function upd() {
  var p = P(), r = prog(p), b = $('#pbar');
  if (b) b.style.width = r[2] + '%';
  $('#st').innerHTML = '<b>' + r[0] + '</b> dari ' + r[1] + ' selesai';
  p.sections.forEach(function (s) { var e = document.getElementById('c' + s.id), c = s.items.filter(function (i) { return i.d; }).length; if (e) { e.textContent = c + '/' + s.items.length; e.className = 'cnt' + (s.items.length && c === s.items.length ? ' ok' : ''); } });
}
function snack(m, f) { undo = f || null; $('#snt').textContent = m; $('#sn button').style.display = f ? '' : 'none'; $('#sn').style.display = 'flex'; clearTimeout(snT); snT = setTimeout(function () { $('#sn').style.display = 'none'; undo = null; }, 6000); }
function reorderList(p, type, parent) {
  if (type === 'section') return p.sections;
  if (type === 'day') return p.days;
  if (type === 'item') { var section = Sx(p, parent); return section && section.items; }
  if (type === 'stop') { var day = Yx(p, parent); return day && day.stops; }
  return null;
}
function reorderContent(type, parent, fromId, toId, after) {
  var p = P(), list = p && reorderList(p, type, parent);
  if (!list) return;
  var from = list.findIndex(function (x) { return x.id === fromId; });
  var target = list.filter(function (x) { return x.id === toId; })[0];
  if (from < 0 || !target || fromId === toId) return;
  var original = list.map(function (x) { return x.id; });
  var focused = document.activeElement.closest && document.activeElement.closest('.reorder-handle');
  var moved = list.splice(from, 1)[0], targetIndex = list.indexOf(target);
  list.splice(targetIndex + (after ? 1 : 0), 0, moved);
  if (list.every(function (x, i) { return x.id === original[i]; })) return;
  // Urutan anak ikut induknya: stempel induk supaya urutan baru menang saat digabung.
  touch(p, type === 'item' ? Sx(p, parent) : type === 'stop' ? Yx(p, parent) : null); render();
  if (focused) {
    var handle = document.querySelector('[data-reorder-type="' + type + '"][data-reorder-id="' + fromId + '"] .reorder-handle');
    if (handle) handle.focus();
  }
  snack('Urutan diperbarui');
}
function sheet() {
  var el = $('#sheet'); if (det) return detailSheet(); if (!panel) { el.innerHTML = ''; return; }
  var h = '<div class="sheet" data-a="close"><div class="box" role="dialog" aria-modal="true" aria-labelledby="sh-t">' + holes(9) + '<div class="box-body"><h2 id="sh-t">Sinkronisasi</h2><p class="sh-status" role="status">' + '<span class="dot ' + st + '"></span><b id="sh-st">' + esc(stText()) + '</b></p><p>Rencana dienkripsi di perangkat ini dengan kata sandi keluarga, lalu disimpan ke GitHub. Semua perangkat dengan kata sandi yang sama bisa membukanya. Kosongkan untuk memakai kata sandi bawaan.</p><form id="sync-form" autocomplete="on"><label class="fl">Kata sandi keluarga<input type="password" name="syncpw" autocomplete="current-password" placeholder="' + (localStorage.getItem(PW) ? 'Tersimpan di perangkat ini' : 'Memakai kata sandi bawaan') + '"></label><button class="btn pri wide" type="submit">Simpan &amp; sinkron</button></form>';
  if (msg) h += '<p class="m" role="status">' + esc(msg) + '</p>';
  h += '<div class="tools"><button class="btn" data-a="sync">Sinkron sekarang</button><button class="btn" data-a="exp">Ekspor JSON</button><button class="btn" data-a="imp">Impor JSON</button></div><button class="btn wide" data-a="close">Tutup</button></div></div></div>';
  el.innerHTML = h;
}


/* ---------- detail item & foto (opsional) ---------- */
/* Foto: diperkecil di perangkat, dienkripsi dengan kunci yang sama seperti data, disimpan
   lewat /api/image, dan di-cache di IndexedDB supaya tetap tampil saat luring. */
var IMG = {}, imgLoading = {}, det = null, prevBusy = false;
function idb() {
  if (!window.indexedDB) return Promise.reject(new Error('no idb'));
  return new Promise(function (ok, no) {
    var r = indexedDB.open('perencana-img', 1);
    r.onupgradeneeded = function () { r.result.createObjectStore('img'); };
    r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); };
  });
}
function idbDo(mode, fn) { return idb().then(function (db) { return new Promise(function (ok, no) { var tx = db.transaction('img', mode), q = fn(tx.objectStore('img')); tx.oncomplete = function () { ok(q && q.result); }; tx.onerror = function () { no(tx.error); }; }); }); }
function paintImg(id) { document.querySelectorAll('img[data-img="' + id + '"]').forEach(function (el) { el.src = IMG[id]; el.closest('.ph') && el.closest('.ph').classList.add('ready'); }); }
function loadImg(id) {
  if (!id || IMG[id] || imgLoading[id]) return;
  imgLoading[id] = idbDo('readonly', function (s) { return s.get(id); }).catch(function () { return null; }).then(function (cached) {
    if (cached) return cached;
    if (!syncPassword) return null;
    return req('/api/image?id=' + id).then(function (r) { return open(r.data); }).then(function (o) {
      var d = o && o.d; if (d) idbDo('readwrite', function (s) { return s.put(d, id); }).catch(function () {});
      return d;
    }).catch(function () { return null; });
  }).then(function (d) { delete imgLoading[id]; if (d) { IMG[id] = d; paintImg(id); } });
}
function imgTag(id, alt) {
  if (!id) return '';
  if (!IMG[id]) setTimeout(function () { loadImg(id); });
  return '<span class="ph' + (IMG[id] ? ' ready' : '') + '"><img data-img="' + id + '" alt="' + esc(alt || '') + '"' + (IMG[id] ? ' src="' + IMG[id] + '"' : '') + ' decoding="async"></span>';
}
function shrink(file) {
  return createImageBitmap(file).then(function (bm) {
    var max = 1280, k = Math.min(1, max / Math.max(bm.width, bm.height));
    var c = document.createElement('canvas'); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
    c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .8);
  });
}
function uploadImg(file, target, p) {
  if (!syncPassword) return snack('Masukkan kata sandi keluarga dulu untuk menyimpan foto.');
  if (!/^image\//.test(file.type)) return snack('Pilih file gambar.');
  var id = uid() + uid(), old = target.img;
  snack('Menyimpan foto…');
  return shrink(file).then(function (d) {
    return seal({ d: d }).then(function (box) { return req('/api/image?id=' + id, { method: 'PUT', body: JSON.stringify(box) }); }).then(function () {
      IMG[id] = d; idbDo('readwrite', function (s) { return s.put(d, id); }).catch(function () {});
      target.img = id; touch(p, target === p ? 'f' : target); render(); sheet(); snack('Foto tersimpan');
      if (old) dropImg(old);
    });
  }).catch(function (e) { snack('Foto gagal disimpan' + (e && e.message ? ': ' + e.message : '')); });
}
function imgUsed(id) {
  return S.plans.some(function (p) {
    return p.img === id || p.sections.some(function (s) { return s.items.some(function (i) { return i.img === id; }); }) ||
      p.days.some(function (y) { return y.stops.some(function (i) { return i.img === id; }); });
  });
}
function dropImg(id) {
  if (!id || imgUsed(id)) return; // masih dipakai (mis. rencana hasil duplikat)
  delete IMG[id]; idbDo('readwrite', function (s) { return s.delete(id); }).catch(function () {});
  if (syncPassword) req('/api/image?id=' + id, { method: 'DELETE' }).catch(function () {});
}
function detTarget() {
  var p = det && P(); if (!p) return null;
  var parent = det.k === 'i' ? Sx(p, det.par) : Yx(p, det.par);
  var list = parent && (det.k === 'i' ? parent.items : parent.stops);
  var e = list && list.filter(function (x) { return x.id === det.id; })[0];
  return e ? { p: p, parent: parent, e: e } : null;
}
function hasDetail(e) { return !!(e.info || e.loc || e.url || e.img); }
function detBtn(k, par, e) {
  return '<button class="det-btn' + (e.img ? ' has-img' : hasDetail(e) ? ' has' : '') + '" data-a="det" data-k="' + k + '" data-par="' + par + '" data-i="' + e.id + '" aria-label="Detail ' + esc(e.x) + (hasDetail(e) ? ' (ada detail)' : '') + '">' +
    (e.img ? imgTag(e.img, '') : IC.more) + '</button>';
}
function detMarks(e) {
  var m = [];
  if (e.loc) m.push('<span>' + IC.pin + esc(e.loc) + '</span>');
  if (e.url) m.push('<span>' + IC.link + esc((e.lp && e.lp.site) || hostOf(e.url)) + '</span>');
  return m.length ? '<small class="marks">' + m.join('') + '</small>' : '';
}
function hostOf(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } }
function goodUrl(u) { try { var x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; } }
function fetchPreview(t) {
  var u = goodUrl(t.e.url); if (!u || !syncPassword) return;
  prevBusy = true; paintPrev();
  req('/api/preview?url=' + encodeURIComponent(u)).then(function (r) {
    var d = r.data; t.e.lp = { title: d.title || '', desc: d.desc || '', site: d.site || '', image: d.image || '' };
    touch(t.p, t.e);
  }).catch(function (e) { t.e.lp = null; snack('Pratinjau tidak tersedia untuk tautan ini'); })
    .then(function () { prevBusy = false; if (detTarget()) { render(); paintPrev(); } });
}
function mapHtml(e) { return e.loc ? '<a class="ext" href="https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(e.loc) + '" target="_blank" rel="noopener">' + IC.pin + 'Buka di Google Maps</a>' : ''; }
function prevHtml(e) {
  if (prevBusy) return '<p class="prev-busy" role="status">Membuka tautan untuk pratinjau…</p>';
  if (e.url && e.lp && (e.lp.title || e.lp.desc)) {
    return '<a class="lp" href="' + esc(goodUrl(e.url)) + '" target="_blank" rel="noopener">' + (e.lp.image ? '<img src="' + esc(e.lp.image) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : '') +
      '<span><b>' + esc(e.lp.title) + '</b>' + (e.lp.desc ? '<span class="lp-d">' + esc(e.lp.desc) + '</span>' : '') + '<small>' + esc(e.lp.site) + (e.lp.site !== hostOf(e.url) ? ' · ' + esc(hostOf(e.url)) : '') + '</small></span></a>';
  }
  return goodUrl(e.url) ? '<a class="ext" href="' + esc(goodUrl(e.url)) + '" target="_blank" rel="noopener">' + IC.link + 'Buka ' + esc(hostOf(e.url)) + '</a>' : '';
}
function paintPrev() { var t = detTarget(), el = $('#dt-prev'); if (t && el) el.innerHTML = prevHtml(t.e); }
function detailSheet() {
  var t = detTarget(); if (!t) { det = null; return sheet(); }
  var e = t.e, name = det.k === 'i' ? t.parent.t : t.parent.t + (t.parent.date ? ' · ' + tglPanjang(pd(t.parent.date), false) : '');
  var q = encodeURIComponent(e.x + (e.loc ? ' ' + e.loc : ''));
  var h = '<div class="sheet" data-a="close"><div class="box detail" role="dialog" aria-modal="true" aria-labelledby="dt-t" style="' + cover(t.p) + '">' + holes(9) + '<div class="box-body">' +
    '<div><h2 id="dt-t">' + (e.tm ? '<span class="dt-tm">' + esc(e.tm) + '</span> ' : '') + esc(e.x) + '</h2><p class="det-ctx">' + esc(name) + '</p></div>';
  h += e.img ? '<figure class="det-photo">' + imgTag(e.img, 'Foto untuk ' + e.x) + '<figcaption><label class="btn">Ganti foto<input type="file" accept="image/*" data-up="det" hidden></label><button class="btn dng" data-a="rmimg">Hapus foto</button></figcaption></figure>'
    : '<label class="btn wide add-photo">' + IC.cam + 'Tambah foto<input type="file" accept="image/*" data-up="det" hidden></label>';
  h += '<label class="fl">Keterangan<textarea data-df="info" rows="3" placeholder="Rincian, nomor booking, siapa yang mengurus…">' + esc(e.info) + '</textarea></label>' +
    '<label class="fl">Lokasi<input type="text" data-df="loc" value="' + esc(e.loc) + '" placeholder="Nama tempat atau alamat"></label>' +
    '<div id="dt-map">' + mapHtml(e) + '</div>' +
    '<label class="fl">Tautan<input type="url" inputmode="url" data-df="url" value="' + esc(e.url) + '" placeholder="https://"></label>' +
    '<div id="dt-prev" aria-live="polite">' + prevHtml(e) + '</div>';
  h += '<a class="ext" href="https://www.google.com/search?q=' + q + '" target="_blank" rel="noopener">' + IC.search + 'Cari “' + esc(e.x) + '” di web</a>' +
    '<button class="btn pri wide" data-a="close">Selesai</button></div></div></div>';
  $('#sheet').innerHTML = h;
}

function closeSheet() { panel = false; det = null; msg = ''; sheet(); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
document.addEventListener('keydown', function (e) {
  var t = e.target;
  if (e.key === 'Escape' && (panel || det)) return closeSheet();
  if (e.key === 'Tab' && (panel || det)) {
    var f = Array.prototype.slice.call(document.querySelectorAll('#sheet button, #sheet input:not([hidden]), #sheet textarea, #sheet a[href], #sheet label.btn')).filter(function (x) { return x.offsetParent; }); if (!f.length) return;
    if (e.shiftKey && t === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && t === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
  if (e.key === 'Enter' && t.tagName === 'INPUT' && t.type === 'text' && t.id) {
    var btn = t.id === 'nt' ? document.querySelector('[data-a="newplan"]') : (/^(a|t|ns)/.test(t.id) && t.nextElementSibling && t.nextElementSibling.tagName === 'BUTTON' ? t.nextElementSibling : null);
    if (btn) { e.preventDefault(); btn.click(); }
  }
});

function clearPlanDropTargets() {
  document.querySelectorAll('.home-plan.drop-target').forEach(function (card) { card.classList.remove('drop-target'); });
}
function suppressNextCardClick() {
  suppressCardClick = true;
  setTimeout(function () { suppressCardClick = false; }, 0);
}
document.addEventListener('click', function (e) {
  if (!suppressCardClick) return;
  var card = e.target.closest && e.target.closest('.home-plan');
  if (card) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
document.addEventListener('dragstart', function (e) {
  var card = e.target.closest && e.target.closest('.home-plan[draggable="true"]');
  if (!card) return;
  planDrag = { id: card.dataset.p, targetId: null, after: false };
  card.classList.add('dragging');
  if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', card.dataset.p); }
});
document.addEventListener('dragover', function (e) {
  var card = e.target.closest && e.target.closest('.home-plan[draggable="true"]');
  if (!planDrag || !card || card.dataset.p === planDrag.id) return;
  e.preventDefault();
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
  clearPlanDropTargets();
  card.classList.add('drop-target');
  var rect = card.getBoundingClientRect();
  planDrag.targetId = card.dataset.p;
  planDrag.after = e.clientY > rect.top + rect.height / 2;
});
document.addEventListener('drop', function (e) {
  var card = e.target.closest && e.target.closest('.home-plan[draggable="true"]');
  if (!planDrag || !card || card.dataset.p === planDrag.id) return;
  e.preventDefault();
  var drag = planDrag, rect = card.getBoundingClientRect();
  drag.after = e.clientY > rect.top + rect.height / 2;
  planDrag = null;
  clearPlanDropTargets();
  suppressNextCardClick();
  reorderPlan(drag.id, card.dataset.p, drag.after);
});
document.addEventListener('dragend', function () {
  planDrag = null;
  clearPlanDropTargets();
  document.querySelectorAll('.home-plan.dragging').forEach(function (card) { card.classList.remove('dragging'); });
  suppressNextCardClick();
});
document.addEventListener('pointerdown', function (e) {
  if (e.pointerType === 'mouse' || e.button !== 0) return;
  var handle = e.target.closest && e.target.closest('.drag-hint');
  var card = handle && handle.closest('.home-plan[draggable="true"]');
  if (!card) return;
  e.preventDefault();
  touchPlanDrag = { id: card.dataset.p, card: card, pointerId: e.pointerId, x: e.clientX, y: e.clientY, dragging: false, targetId: null, after: false };
  if (card.setPointerCapture) card.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove', function (e) {
  var drag = touchPlanDrag;
  if (!drag || e.pointerId !== drag.pointerId) return;
  if (!drag.dragging && Math.max(Math.abs(e.clientX - drag.x), Math.abs(e.clientY - drag.y)) < 8) return;
  drag.dragging = true;
  e.preventDefault();
  drag.card.classList.add('dragging');
  var target = document.elementFromPoint(e.clientX, e.clientY);
  target = target && target.closest('.home-plan[draggable="true"]');
  clearPlanDropTargets();
  if (!target || target.dataset.p === drag.id) { drag.targetId = null; return; }
  target.classList.add('drop-target');
  var rect = target.getBoundingClientRect();
  drag.targetId = target.dataset.p;
  drag.after = e.clientY > rect.top + rect.height / 2;
});
document.addEventListener('pointerup', function (e) {
  var drag = touchPlanDrag;
  if (!drag || e.pointerId !== drag.pointerId) return;
  touchPlanDrag = null;
  clearPlanDropTargets();
  drag.card.classList.remove('dragging');
  if (drag.dragging) {
    suppressNextCardClick();
    if (drag.targetId) reorderPlan(drag.id, drag.targetId, drag.after);
  }
});
document.addEventListener('pointercancel', function () {
  if (!touchPlanDrag) return;
  touchPlanDrag.card.classList.remove('dragging');
  touchPlanDrag = null;
  clearPlanDropTargets();
});
document.addEventListener('keydown', function (e) {
  if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
  var card = e.target.closest && e.target.closest('.home-plan[draggable="true"]');
  if (!card) return;
  var cards = Array.prototype.slice.call(document.querySelectorAll('.home-plan[draggable="true"]'));
  var index = cards.indexOf(card), direction = e.key === 'ArrowUp' ? -1 : 1, target = cards[index + direction];
  e.preventDefault();
  if (target) reorderPlan(card.dataset.p, target.dataset.p, direction > 0);
});

var contentDrag = null, touchContentDrag = null, suppressContentClick = false;
function clearContentDropTargets() {
  document.querySelectorAll('[data-reorder-item].drop-target').forEach(function (item) { item.classList.remove('drop-target'); });
}
function sameContentList(a, b) {
  return a && b && a.type === b.dataset.reorderType && a.parent === b.dataset.reorderParent;
}
function contentDropRect(item) {
  var header = item.dataset.reorderType === 'section' ? item.querySelector('summary') : (item.dataset.reorderType === 'day' ? item.querySelector('header') : null);
  return (header || item).getBoundingClientRect();
}
function contentDragTarget(e) {
  var handle = e.target.closest && e.target.closest('.reorder-handle[draggable="true"]');
  return handle && handle.closest('[data-reorder-item]');
}
document.addEventListener('click', function (e) {
  if (!suppressContentClick) return;
  var item = e.target.closest && e.target.closest('[data-reorder-item]');
  if (item) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
document.addEventListener('dragstart', function (e) {
  var item = contentDragTarget(e);
  if (!item) return;
  contentDrag = { type: item.dataset.reorderType, parent: item.dataset.reorderParent, id: item.dataset.reorderId };
  item.classList.add('dragging');
  if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', contentDrag.id); }
});
document.addEventListener('dragover', function (e) {
  if (!contentDrag) return;
  var target = e.target.closest && e.target.closest('[data-reorder-item]');
  clearContentDropTargets();
  if (!sameContentList(contentDrag, target) || target.dataset.reorderId === contentDrag.id) return;
  e.preventDefault();
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
  target.classList.add('drop-target');
  var rect = contentDropRect(target);
  contentDrag.targetId = target.dataset.reorderId;
  contentDrag.after = e.clientY > rect.top + rect.height / 2;
});
document.addEventListener('drop', function (e) {
  if (!contentDrag) return;
  var target = e.target.closest && e.target.closest('[data-reorder-item]');
  if (!sameContentList(contentDrag, target) || target.dataset.reorderId === contentDrag.id) return;
  e.preventDefault();
  var drag = contentDrag, rect = contentDropRect(target);
  drag.after = e.clientY > rect.top + rect.height / 2;
  contentDrag = null;
  clearContentDropTargets();
  suppressContentClick = true;
  setTimeout(function () { suppressContentClick = false; }, 0);
  reorderContent(drag.type, drag.parent, drag.id, target.dataset.reorderId, drag.after);
});
document.addEventListener('dragend', function () {
  contentDrag = null;
  clearContentDropTargets();
  document.querySelectorAll('[data-reorder-item].dragging').forEach(function (item) { item.classList.remove('dragging'); });
  suppressContentClick = true;
  setTimeout(function () { suppressContentClick = false; }, 0);
});
document.addEventListener('pointerdown', function (e) {
  if (e.pointerType === 'mouse' || e.button !== 0) return;
  var handle = e.target.closest && e.target.closest('.reorder-handle[draggable="true"]');
  var item = handle && handle.closest('[data-reorder-item]');
  if (!item) return;
  e.preventDefault();
  touchContentDrag = { type: item.dataset.reorderType, parent: item.dataset.reorderParent, id: item.dataset.reorderId, item: item, pointerId: e.pointerId, x: e.clientX, y: e.clientY, dragging: false, targetId: null, after: false };
  if (item.setPointerCapture) item.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove', function (e) {
  var drag = touchContentDrag;
  if (!drag || e.pointerId !== drag.pointerId) return;
  if (!drag.dragging && Math.max(Math.abs(e.clientX - drag.x), Math.abs(e.clientY - drag.y)) < 8) return;
  drag.dragging = true;
  e.preventDefault();
  drag.item.classList.add('dragging');
  var target = document.elementFromPoint(e.clientX, e.clientY);
  target = target && target.closest('[data-reorder-item]');
  clearContentDropTargets();
  if (!sameContentList(drag, target) || target.dataset.reorderId === drag.id) { drag.targetId = null; return; }
  target.classList.add('drop-target');
  var rect = contentDropRect(target);
  drag.targetId = target.dataset.reorderId;
  drag.after = e.clientY > rect.top + rect.height / 2;
});
document.addEventListener('pointerup', function (e) {
  var drag = touchContentDrag;
  if (!drag || e.pointerId !== drag.pointerId) return;
  touchContentDrag = null;
  clearContentDropTargets();
  drag.item.classList.remove('dragging');
  if (!drag.dragging) return;
  suppressContentClick = true;
  setTimeout(function () { suppressContentClick = false; }, 0);
  if (drag.targetId) reorderContent(drag.type, drag.parent, drag.id, drag.targetId, drag.after);
});
document.addEventListener('pointercancel', function () {
  if (!touchContentDrag) return;
  touchContentDrag.item.classList.remove('dragging');
  touchContentDrag = null;
  clearContentDropTargets();
});
document.addEventListener('keydown', function (e) {
  if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
  var handle = e.target.closest && e.target.closest('.reorder-handle[draggable="true"]');
  var item = handle && handle.closest('[data-reorder-item]');
  if (!item) return;
  var type = item.dataset.reorderType, parent = item.dataset.reorderParent;
  var list = reorderList(P(), type, parent), index = list ? list.findIndex(function (x) { return x.id === item.dataset.reorderId; }) : -1;
  var direction = e.key === 'ArrowUp' ? -1 : 1, target = list && list[index + direction];
  e.preventDefault();
  if (target) reorderContent(type, parent, item.dataset.reorderId, target.id, direction > 0);
});

/* ---------- aksi ---------- */
function rm(arr, id, m, p) {
  var k = arr.findIndex(function (x) { return x.id === id; });
  if (k < 0) return render(); // sudah terhapus (mis. ketuk dua kali) — jangan hapus item terakhir
  var o = arr.splice(k, 1)[0];
  p.gone[id] = now(); touch(p);
  snack(m, function () { arr.splice(k, 0, o); touch(p, o); render(); }); render();
}
document.addEventListener('submit', function (e) {
  var qa = e.target.dataset && e.target.dataset.qa;
  if (qa) {
    e.preventDefault();
    var p0 = P(), v0 = e.target.elements.q.value.trim(); if (!p0 || !v0) return;
    var ni = item(v0, 0); Sx(p0, qa).items.push(ni); touch(p0, ni); render();
    var nf = document.querySelector('[data-qa="' + qa + '"] input'); if (nf) nf.focus();
    return;
  }
  if (e.target.id === 'unlock-form') {
    e.preventDefault();
    var upw = e.target.elements.pw.value;
    if (!upw) return;
    syncPassword = upw; localStorage.setItem(PW, upw); locked = false; serr = ''; booting = true; render();
    sync().then(function () { booting = false; if (st === 'err' && !S.plans.length) { locked = true; localStorage.removeItem(PW); syncPassword = DEFAULT_PW; } render(); });
    return;
  }
  if (e.target.id !== 'sync-form') return;
  e.preventDefault();
  var pw = e.target.querySelector('[name="syncpw"]').value;
  if (!pw.trim()) { localStorage.removeItem(PW); syncPassword = DEFAULT_PW; msg = 'Memakai kata sandi bawaan.'; sheet(); sync(); return; }
  syncPassword = pw; localStorage.setItem(PW, syncPassword); msg = 'Kata sandi tersimpan di perangkat ini.'; sheet(); sync();
});
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-a]'); if (!b) return;
  var a = b.dataset.a, d = b.dataset, p = cur && P();
  if (a === 'close') { if (e.target !== b) return; return closeSheet(); }
  if (a === 'det') { e.preventDefault(); lastFocus = b; det = { k: d.k, par: d.par, id: d.i }; sheet(); var t0 = $('#sheet textarea'); if (t0 && !hasDetail(detTarget().e)) t0.focus(); else { var h0 = $('#sheet h2'); if (h0) { h0.tabIndex = -1; h0.focus(); } } return; }
  if (a === 'rmimg') { var dt0 = detTarget(); if (!dt0) return; var oldImg = dt0.e.img; dt0.e.img = ''; touch(dt0.p, dt0.e); dropImg(oldImg); render(); sheet(); return snack('Foto dihapus'); }
  if (a === 'panel') { lastFocus = document.activeElement; panel = true; sheet(); var f0 = $('#sheet input'); if (f0) f0.focus(); return; }
  if (a === 'undo') { if (undo) { undo(); undo = null; $('#sn').style.display = 'none'; } return; }
  if (a === 'sync') { return sync(); }
  if (a === 'exp') { var l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' })); l.download = 'perencana-' + ymd(new Date()) + '.json'; l.click(); setTimeout(function () { URL.revokeObjectURL(l.href); }, 1000); return; }
  if (a === 'imp') { return $('#file').click(); }
  if (a === 'open') { cur = d.p; tab = 'c'; edit = false; sure = false; gotoTop = true; }
  else if (a === 'home') { cur = null; edit = false; }
  else if (a === 'newplan') {
    var t2 = $('#nt').value.trim(); if (!t2) return;
    var n = norm({ title: t2, ord: Date.now(), sections: TPL[$('#tp').value].map(function (x) { return { t: x[0], w: '', items: x.slice(1) }; }) });
    S.plans.push(n); touch(n, 'f'); cur = n.id; edit = true; tab = 'c'; gotoTop = true;
  }
  else if (a === 'tab') { tab = d.v; gotoTop = true; }
  else if (a === 'hide') hideDone = !hideDone;
  else if (a === 'edit') edit = !edit;
  else if (a === 'rmcover') { var oc = p.img; p.img = ''; touch(p, 'f'); dropImg(oc); snack('Foto sampul dihapus'); }
  else if (a === 'color') { p.color = d.v; touch(p, 'f'); }
  else if (a === 'style') { p.style = d.v; touch(p, 'f'); }
  else if (a === 'emoji') { p.emoji = d.v; touch(p, 'f'); }
  else if (a === 'addi') { var i = document.getElementById('a' + d.s), v = i.value.trim(); if (!v) return; var ai = item(v, 0); Sx(p, d.s).items.push(ai); touch(p, ai); render(); document.getElementById('a' + d.s).focus(); return; }
  else if (a === 'deli') return rm(Sx(p, d.s).items, d.i, 'Item dihapus', p);
  else if (a === 'adds') { var v2 = $('#ns').value.trim(); if (!v2) return; var ns = { id: uid(), t: v2, w: '', items: [] }; p.sections.push(ns); touch(p, ns); }
  else if (a === 'dels') return rm(p.sections, d.s, 'Bagian dihapus', p);
  else if (a === 'addt') { var v3 = document.getElementById('t' + d.y).value.trim(); if (!v3) return; var at = item(v3, 1); Yx(p, d.y).stops.push(at); touch(p, at); render(); document.getElementById('t' + d.y).focus(); return; }
  else if (a === 'delt') return rm(Yx(p, d.y).stops, d.i, 'Kegiatan dihapus', p);
  else if (a === 'addd') { var lst = p.days[p.days.length - 1], dt = lst && lst.date ? pd(lst.date) : (p.start ? pd(p.start) : today()); if (lst) dt.setDate(dt.getDate() + 1); var nd = { id: uid(), date: ymd(dt), t: 'Hari baru', stops: [] }; p.days.push(nd); touch(p, nd); }
  else if (a === 'deld') return rm(p.days, d.y, 'Hari dihapus', p);
  else if (a === 'dupplan') {
    // Salinan dengan id baru di semua tingkat, supaya tidak bentrok saat sinkron.
    var cp = clone(p); cp.id = uid(); cp.title = p.title + ' (salinan)'; cp.ord = Date.now();
    cp.sections.forEach(function (s) { s.id = uid(); s.items.forEach(function (i) { i.id = uid(); }); });
    cp.days.forEach(function (y) { y.id = uid(); y.stops.forEach(function (i) { i.id = uid(); }); });
    cp.gone = {}; S.plans.push(cp); touch(cp, 'f'); cur = cp.id; gotoTop = true;
    snack('Rencana diduplikat');
  }
  else if (a === 'reset') {
    var was = [];
    p.sections.forEach(function (s) { s.items.forEach(function (i) { if (i.d) { was.push(i); i.d = 0; } }); });
    p.days.forEach(function (y) { y.stops.forEach(function (i) { if (i.d) { was.push(i); i.d = 0; } }); });
    if (!was.length) return;
    touch(p, was);
    snack(was.length + ' centang dikosongkan', function () { was.forEach(function (i) { i.d = 1; }); touch(p, was); render(); });
  }
  else if (a === 'delplan') {
    var gone = p, gi = S.plans.indexOf(p);
    S.plans.splice(gi, 1); S.del[p.id] = Date.now(); saveLocal(); later(); cur = null; edit = false;
    snack('Rencana “' + gone.title + '” dihapus', function () { gone.u = now(); S.plans.splice(gi, 0, gone); saveLocal(); later(); render(); });
  }
  render();
  if (gotoTop) { window.scrollTo(0, 0); gotoTop = false; }
});
document.addEventListener('change', function (e) {
  var t = e.target;
  if (t.dataset && t.dataset.up) {
    var upf = t.files && t.files[0], pp = P(); t.value = '';
    var tg = t.dataset.up === 'plan' ? pp : (detTarget() || {}).e;
    if (upf && pp && tg) uploadImg(upf, tg, pp);
    return;
  }
  if (t.dataset && t.dataset.df) {
    var dt = detTarget(); if (!dt) return;
    var f3 = t.dataset.df, v3 = t.value.trim();
    if ((dt.e[f3] || '') === v3) return;
    dt.e[f3] = v3;
    if (f3 === 'url') dt.e.lp = null;
    touch(dt.p, dt.e); render();
    if (f3 === 'loc') $('#dt-map').innerHTML = mapHtml(dt.e);
    if (f3 === 'url') { paintPrev(); if (goodUrl(v3)) fetchPreview(dt); }
    return;
  }
  if (t.id === 'file') {
    var f = t.files[0]; t.value = ''; if (!f) return;
    // Terima ekspor biasa maupun salinan data.json terenkripsi.
    f.text().then(function (x) { return open(JSON.parse(x)); }).then(function (o) {
      if (!o || !Array.isArray(o.plans)) throw 0;
      var inc = o.plans.map(norm); inc.forEach(function (q) { q.u = q.fu = now(); });
      S = merge({ plans: inc, del: {} }, S); saveLocal(); later(); render(); snack(inc.length + ' rencana diimpor');
    }).catch(function () { snack('File tidak valid'); });
    return;
  }
  var f2 = t.dataset.f; if (!f2 || !cur) return;
  var p = P(), v = t.value, s = t.dataset.s && Sx(p, t.dataset.s), y = t.dataset.y && Yx(p, t.dataset.y), id = t.dataset.i;
  var g = function (a) { return a.filter(function (x) { return x.id === id; })[0]; };
  var ent = 'f'; // entitas yang distempel; default isian tingkat rencana
  if (f2 === 'chk') { ent = g(s.items); ent.d = t.checked ? 1 : 0; }
  else if (f2 === 'schk') { ent = g(y.stops); ent.d = t.checked ? 1 : 0; }
  else if (f2 === 'x') { ent = g(s.items); ent.x = v.trim() || ent.x; }
  else if (f2 === 'n') { ent = g(s.items); ent.n = v.trim(); }
  else if (f2 === 'emoji') p.emoji = oneEmoji(v);
  else if (f2 === 'start' || f2 === 'end') {
    p[f2] = v;
    if (p.start && p.end && p.end < p.start) { p.end = p.start; touch(p, 'f'); render(); return snack('Tanggal selesai disamakan dengan tanggal mulai'); }
  }
  else if (f2 === 'sx') { ent = g(y.stops); ent.x = v || ent.x; }
  else if (f2 === 'tm') { ent = g(y.stops); ent.tm = v; }
  else if (f2 === 'st') { ent = s; s.t = v || s.t; }
  else if (f2 === 'sw') { ent = s; s.w = v; }
  else if (f2 === 'dd') { ent = y; y.date = v; }
  else if (f2 === 'dt') { ent = y; y.t = v; }
  else if (f2 === 'title') p.title = v.trim() || p.title;
  else p[f2] = v;
  touch(p, ent);
  if (f2 === 'chk' || f2 === 'schk') upd();
  if (f2 === 'color' || f2 === 'emoji' || f2 === 'start' || f2 === 'end') render();
});
document.addEventListener('toggle', function (e) {
  var d = e.target, p = cur && P();
  if (p && d.dataset && d.dataset.s) { openState[d.dataset.s] = d.open; try { localStorage.setItem(OPENK, JSON.stringify(openState)); } catch (e2) {} }
}, true);
function again() { if (!document.hidden) sync(); }
setInterval(again, 20000); document.addEventListener('visibilitychange', again); window.addEventListener('focus', again); window.addEventListener('online', again);

/* ---------- mulai ---------- */
(async function boot() {
  var d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  S = { plans: ((d && Array.isArray(d.plans) && d.plans) || []).map(norm), del: (d && d.del) || {} };
  // Perangkat baru tanpa kata sandi dan tanpa data tersimpan: tampilkan layar buka kunci.
  locked = false;
  if (locked) booting = false;
  render();
  sync().then(function () {
    // Sinkron gagal dan perangkat ini belum punya data: tampilkan salinan data.json yang ikut terpasang di situs.
    if (!S.plans.length && st !== 'ok') return loadBundled();
  }).then(function () { booting = false; render(); });
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
})();
