'use strict';

/*
 * Penyimpanan data Perencana di GitHub.
 * - Data ada di branch tersendiri (default "data"), terpisah dari kode di "main",
 *   supaya setiap centang tidak memicu deploy Vercel dan riwayat kode tetap bersih.
 *   Branch dibuat otomatis dari "main" pada penyimpanan pertama.
 * - Baca dan tulis sama-sama memerlukan SYNC_PASSWORD. Isi data juga dienkripsi di
 *   perangkat dengan kunci turunan kata sandi itu, jadi server dan GitHub hanya
 *   melihat teks acak.
 */
var lib = require('../lib/github');

// Baca dari branch data; bila belum ada (sebelum migrasi), baca data lama di branch kode.
async function readCurrent(config) {
  try { return await lib.readFile(config, config.dataBranch, 'data.json'); }
  catch (e) { if (e.status !== 404) throw e; }
  try { return await lib.readFile(config, config.codeBranch, 'data.json'); }
  catch (e) { if (e.status !== 404) throw e; }
  return null;
}

function validData(data) {
  if (!data || typeof data !== 'object') return false;
  if (Array.isArray(data.plans)) return true;
  if (typeof data.i !== 'string' || typeof data.c !== 'string') return false;
  return data.v === 1 || (data.v === 2 && typeof data.s === 'string');
}

module.exports = async function handler(req, res) {
  var config = lib.begin(req, res, ['GET', 'PUT']);
  if (!config) return;

  if (req.method === 'GET') {
    try {
      var file = await readCurrent(config);
      if (!file) return res.status(200).json({ plans: [], del: {} });
      if (!file.content || file.encoding !== 'base64') return lib.sendError(res, 502, 'GitHub returned an unsupported data.json format.');
      var data = JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'));
      // sha dipakai klien sebagai dasar penulisan berikutnya (cegah menimpa perubahan perangkat lain).
      if (file.sha) res.setHeader('X-Data-Sha', file.sha);
      return res.status(200).json(data);
    } catch (e) {
      return lib.sendError(res, e.status || 502, e.message || 'Unable to read data.json from GitHub.');
    }
  }

  var payload = lib.body(req);
  if (!validData(payload)) return lib.sendError(res, 400, 'Expected planner data with a plans array or encrypted payload.');
  if (Buffer.byteLength(JSON.stringify(payload), 'utf8') > 1024 * 1024) {
    return lib.sendError(res, 413, 'Planner data exceeds the 1 MB limit.');
  }

  try {
    await lib.ensureDataBranch(config);
    // Jika klien mengirim sha yang menjadi dasar penggabungannya, pakai sha itu:
    // GitHub menolak (409) bila file sudah diubah perangkat lain, lalu klien menggabung ulang.
    var baseSha = String(req.headers['x-base-sha'] || '');
    var sha = /^[0-9a-f]{40}$/i.test(baseSha) ? baseSha : null;
    if (!sha) {
      try { sha = (await lib.readFile(config, config.dataBranch, 'data.json')).sha; }
      catch (e) { if (e.status !== 404) throw e; }
    }
    var put = {
      message: 'Update planner data',
      content: Buffer.from(JSON.stringify(payload, null, 2), 'utf8').toString('base64'),
      branch: config.dataBranch
    };
    if (sha) put.sha = sha;
    var updated = await lib.gh(config, 'PUT', '/contents/data.json', put);
    if (updated.content && updated.content.sha) res.setHeader('X-Data-Sha', updated.content.sha);
    return res.status(200).json({ ok: true, commit: updated.commit && updated.commit.sha });
  } catch (e) {
    // GitHub menjawab 422 bila sha tidak cocok dengan file di branch: perlakukan sebagai konflik.
    if (e.status === 502 && /sha/i.test(e.message)) return lib.sendError(res, 409, 'Data changed concurrently; retry the sync.');
    return lib.sendError(res, e.status || 502, e.message || 'Unable to save data.json to GitHub.');
  }
};
