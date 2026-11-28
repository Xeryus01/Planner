'use strict';

/*
 * Pratinjau tautan otomatis: server membuka halaman web publik dan mengambil judul,
 * ringkasan, nama situs, dan gambar (Open Graph / <title>). Opsional, dipanggil saat
 * pengguna menempelkan tautan di detail item.
 * Pengaman: hanya http/https, port standar, tidak boleh ke alamat privat/lokal
 * (dicek ulang di setiap pengalihan), batas waktu 6 detik, baca maksimal 600 KB.
 */
var dns = require('dns').promises;
var net = require('net');
var lib = require('../lib/github');

function privateV4(ip) {
  var p = ip.split('.').map(Number);
  return p[0] === 10 || p[0] === 127 || p[0] === 0 || (p[0] === 169 && p[1] === 254) ||
    (p[0] === 172 && p[1] >= 16 && p[1] <= 31) || (p[0] === 192 && p[1] === 168) ||
    (p[0] === 100 && p[1] >= 64 && p[1] <= 127) || p[0] >= 224;
}
function privateIp(ip) {
  if (net.isIPv4(ip)) return privateV4(ip);
  var v = ip.toLowerCase();
  if (v.indexOf('::ffff:') === 0) return privateV4(v.slice(7));
  return v === '::1' || v === '::' || /^f[cd]/.test(v) || /^fe[89ab]/.test(v);
}
async function safeUrl(raw) {
  var u;
  try { u = new URL(raw); } catch (e) { return null; }
  if (!/^https?:$/.test(u.protocol) || u.username || u.password) return null;
  if (process.env.PREVIEW_ALLOW_PRIVATE === '1') return u; // hanya untuk pengujian lokal
  if (u.port && u.port !== '80' && u.port !== '443') return null;
  var host = u.hostname.replace(/^\[|\]$/g, '');
  var addrs = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true }).catch(function () { return []; });
  if (!addrs.length || addrs.some(function (a) { return privateIp(a.address); })) return null;
  return u;
}

function decode(s) {
  return String(s || '').replace(/&(#x?[0-9a-f]+|amp|lt|gt|quot|apos|#39);/gi, function (m, e) {
    var n = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'" }[e.toLowerCase()];
    if (n) return n;
    var code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    return isFinite(code) ? String.fromCodePoint(code) : m;
  }).replace(/\s+/g, ' ').trim();
}
function meta(html, keys) {
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i].replace(/[:.]/g, '\\$&');
    var m = html.match(new RegExp('<meta[^>]+(?:property|name)=["\']' + k + '["\'][^>]*>', 'i'));
    if (m) { var c = m[0].match(/content=["']([^"']*)["']/i); if (c && c[1].trim()) return decode(c[1]); }
  }
  return '';
}

async function fetchPage(start) {
  var url = start;
  for (var hop = 0; hop < 4; hop++) {
    var safe = await safeUrl(url);
    if (!safe) throw Object.assign(new Error('Alamat ini tidak bisa dibuka.'), { status: 400 });
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 6000);
    var r;
    try {
      r = await fetch(safe.href, { redirect: 'manual', signal: ctl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PerencanaPreview/1.0)', Accept: 'text/html,application/xhtml+xml', 'Accept-Language': 'id,en;q=0.8' } });
    } finally { clearTimeout(t); }
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { url = new URL(r.headers.get('location'), safe).href; continue; }
    if (!r.ok) throw Object.assign(new Error('Halaman menjawab ' + r.status + '.'), { status: 502 });
    var type = r.headers.get('content-type') || '';
    if (!/html|xml/i.test(type)) return { url: safe.href, html: '', type: type };
    var reader = r.body.getReader(), chunks = [], size = 0;
    while (size < 600000) { var x = await reader.read(); if (x.done) break; chunks.push(x.value); size += x.value.length; }
    try { reader.cancel(); } catch (e) {}
    return { url: safe.href, html: Buffer.concat(chunks.map(function (c) { return Buffer.from(c); })).toString('utf8'), type: type };
  }
  throw Object.assign(new Error('Terlalu banyak pengalihan.'), { status: 502 });
}

module.exports = async function handler(req, res) {
  var config = lib.begin(req, res, ['GET']);
  if (!config) return;
  var target = String((req.query && req.query.url) || new URL(req.url, 'http://x').searchParams.get('url') || '');
  if (!target || target.length > 2000) return lib.sendError(res, 400, 'Missing url.');
  try {
    var page = await fetchPage(target), html = page.html, base = new URL(page.url);
    var image = meta(html, ['og:image', 'og:image:url', 'twitter:image']);
    if (image) { try { image = new URL(image, base).href; if (!/^https?:/.test(image)) image = ''; } catch (e) { image = ''; } }
    var title = meta(html, ['og:title', 'twitter:title']) || decode((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]);
    res.setHeader('Cache-Control', 'private, max-age=86400');
    return res.status(200).json({
      url: page.url,
      title: title.slice(0, 200),
      desc: meta(html, ['og:description', 'description', 'twitter:description']).slice(0, 400),
      site: (meta(html, ['og:site_name']) || base.hostname.replace(/^www\./, '')).slice(0, 80),
      image: image.slice(0, 1000)
    });
  } catch (e) {
    var msg = e.name === 'AbortError' ? 'Halaman terlalu lama menjawab.' : e.message;
    return lib.sendError(res, e.status || 502, msg || 'Pratinjau gagal.');
  }
};
