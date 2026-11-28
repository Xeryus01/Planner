'use strict';

/*
 * Foto rencana/item. Foto diperkecil dan DIENKRIPSI di perangkat (kunci yang sama dengan data),
 * lalu disimpan sebagai images/<id>.json di branch data. Server tidak pernah melihat isi foto.
 *   GET    /api/image?id=abc  → { v, s, k, i, c }
 *   PUT    /api/image?id=abc  ← { v, s, k, i, c }
 *   DELETE /api/image?id=abc
 */
var lib = require('../lib/github');
var MAX = 3 * 1024 * 1024; // di bawah batas body 4,5 MB Vercel

module.exports = async function handler(req, res) {
  var config = lib.begin(req, res, ['GET', 'PUT', 'DELETE']);
  if (!config) return;
  var id = String((req.query && req.query.id) || new URL(req.url, 'http://x').searchParams.get('id') || '');
  if (!/^[a-z0-9]{6,24}$/i.test(id)) return lib.sendError(res, 400, 'Invalid image id.');
  var path = 'images/' + id + '.json';

  try {
    if (req.method === 'GET') {
      var file = await lib.readFile(config, config.dataBranch, path);
      res.setHeader('Cache-Control', 'private, max-age=31536000, immutable');
      return res.status(200).json(JSON.parse(Buffer.from(file.content, 'base64').toString('utf8')));
    }
    await lib.ensureDataBranch(config);
    var existing = null;
    try { existing = await lib.readFile(config, config.dataBranch, path); } catch (e) { if (e.status !== 404) throw e; }
    if (req.method === 'DELETE') {
      if (existing) await lib.gh(config, 'DELETE', '/contents/' + path, { message: 'Remove planner image', sha: existing.sha, branch: config.dataBranch });
      return res.status(200).json({ ok: true });
    }
    var payload = lib.body(req);
    if (!payload || payload.v !== 2 || typeof payload.c !== 'string' || typeof payload.i !== 'string' || typeof payload.s !== 'string') {
      return lib.sendError(res, 400, 'Expected an encrypted image payload.');
    }
    var text = JSON.stringify(payload);
    if (Buffer.byteLength(text, 'utf8') > MAX) return lib.sendError(res, 413, 'Image is too large.');
    var put = { message: 'Add planner image', content: Buffer.from(text, 'utf8').toString('base64'), branch: config.dataBranch };
    if (existing) put.sha = existing.sha;
    await lib.gh(config, 'PUT', '/contents/' + path, put);
    return res.status(200).json({ ok: true });
  } catch (e) {
    return lib.sendError(res, e.status || 502, e.message || 'Image storage failed.');
  }
};
