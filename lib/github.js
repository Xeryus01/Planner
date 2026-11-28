'use strict';

/* Pembantu bersama untuk fungsi API: konfigurasi, panggilan GitHub, branch data, autentikasi. */
var crypto = require('crypto');
var DEFAULT_PASSWORD = '28122025';

function sendError(res, status, message) {
  res.status(status).json({ message: message });
}

function settings() {
  var owner = process.env.GITHUB_OWNER || 'Xeryus01';
  var repo = process.env.GITHUB_REPO || 'Planner';
  var codeBranch = process.env.GITHUB_BRANCH || 'main';
  var dataBranch = process.env.GITHUB_DATA_BRANCH || 'data';
  if (!process.env.GITHUB_TOKEN) throw new Error('GITHUB_TOKEN is not configured in Vercel.');
  var ok = /^[\w.-]+$/;
  if (!ok.test(owner) || !ok.test(repo) || !ok.test(codeBranch) || !ok.test(dataBranch)) {
    throw new Error('GitHub repository settings are invalid.');
  }
  return { owner: owner, repo: repo, codeBranch: codeBranch, dataBranch: dataBranch, token: process.env.GITHUB_TOKEN };
}

async function gh(config, method, path, body) {
  var url = 'https://api.github.com/repos/' + encodeURIComponent(config.owner) + '/' + encodeURIComponent(config.repo) + path;
  var headers = {
    Accept: 'application/vnd.github+json',
    Authorization: 'Bearer ' + config.token,
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'Planner-Vercel-API'
  };
  var options = { method: method, headers: headers };
  if (body) { headers['Content-Type'] = 'application/json'; options.body = JSON.stringify(body); }
  var response = await fetch(url, options);
  var result;
  try { result = await response.json(); } catch (e) { result = {}; }
  if (!response.ok) {
    var error = new Error(response.status === 409 ? 'Data changed concurrently; retry the sync.' :
      'GitHub API request failed: ' + (result.message || response.status));
    error.status = response.status === 409 ? 409 : response.status === 404 ? 404 : 502;
    throw error;
  }
  return result;
}

function readFile(config, branch, path) {
  return gh(config, 'GET', '/contents/' + path + '?ref=' + encodeURIComponent(branch));
}

var dataBranchReady = false;
async function ensureDataBranch(config) {
  if (dataBranchReady) return;
  try { await gh(config, 'GET', '/git/ref/heads/' + config.dataBranch); }
  catch (e) {
    if (e.status !== 404) throw e;
    var head = await gh(config, 'GET', '/git/ref/heads/' + config.codeBranch);
    try { await gh(config, 'POST', '/git/refs', { ref: 'refs/heads/' + config.dataBranch, sha: head.object.sha }); }
    catch (e2) { if (e2.status !== 502) throw e2; /* 422: sudah dibuat permintaan lain */ }
  }
  dataBranchReady = true;
}

function passwordMatches(provided, expected) {
  if (typeof provided !== 'string' || !expected) return false;
  // Bandingkan hash agar panjang berbeda pun tetap waktu-konstan.
  var a = crypto.createHash('sha256').update(provided).digest();
  var b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

/* Konfigurasi + cek kata sandi. Mengembalikan config, atau null setelah mengirim galat. */
function begin(req, res, methods) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (methods.indexOf(req.method) < 0) {
    res.setHeader('Allow', methods.join(', '));
    sendError(res, 405, 'Method not allowed.');
    return null;
  }
  var config;
  try { config = settings(); }
  catch (e) { sendError(res, 503, e.message); return null; }
  var authorization = req.headers.authorization || '';
  var provided = authorization.indexOf('Bearer ') === 0 ? authorization.slice(7) : '';
  // Kata sandi bawaan 28122025 selalu diterima supaya aplikasi jalan tanpa pengaturan;
  // SYNC_PASSWORD (bila diatur di Vercel) diterima sebagai kata sandi tambahan.
  if (!passwordMatches(provided, DEFAULT_PASSWORD) && !passwordMatches(provided, process.env.SYNC_PASSWORD)) {
    sendError(res, 401, 'Invalid sync password.');
    return null;
  }
  return config;
}

function body(req) {
  var payload = req.body;
  if (typeof payload === 'string') { try { payload = JSON.parse(payload); } catch (e) { return undefined; } }
  return payload;
}

module.exports = { sendError: sendError, gh: gh, readFile: readFile, ensureDataBranch: ensureDataBranch, begin: begin, body: body };
