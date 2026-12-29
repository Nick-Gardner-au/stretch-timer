/* Course library for the Flexibility app, read from the course zip on this device.
   The zip never leaves the device and nothing from it is uploaded: the lesson list (titles, Drive
   links) is kept in this browser's storage, and videos, PDFs and pictures play straight from the
   chosen file. Browsers do not keep access to a picked file, so the zip is chosen again once per
   visit, the first time a video, PDF or picture is opened.
   The index matches the old desktop app (same lesson ids), so lesson progress carries over. */
'use strict';
const Course = (() => {
  const KEY = 'flexibility:course';
  let file = null;      // the zip chosen in this visit
  let items = {};       // lesson id -> { start, size, method, csize } within file

  // ---------- zip reading (central directory, stored or deflated members) ----------
  const u16 = (v, o) => v.getUint16(o, true), u32 = (v, o) => v.getUint32(o, true);
  async function bytes(f, a, b) { return new DataView(await f.slice(a, b).arrayBuffer()); }

  async function entries(f) {
    const tailLen = Math.min(f.size, 65557);
    const tail = await bytes(f, f.size - tailLen, f.size);
    let eocd = -1;
    for (let i = tailLen - 22; i >= 0; i--) if (u32(tail, i) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('This file is not a zip.');
    let count = u16(tail, eocd + 10), cdSize = u32(tail, eocd + 12), cdOff = u32(tail, eocd + 16);
    if (cdOff === 0xffffffff || count === 0xffff) { // zip64
      const loc = eocd - 20;
      if (loc < 0 || u32(tail, loc) !== 0x07064b50) throw new Error('Unsupported zip.');
      const z64 = Number(tail.getBigUint64(loc + 8, true));
      const r = await bytes(f, z64, z64 + 56);
      count = Number(r.getBigUint64(32, true)); cdSize = Number(r.getBigUint64(40, true)); cdOff = Number(r.getBigUint64(48, true));
    }
    const cd = await bytes(f, cdOff, cdOff + cdSize);
    const utf8 = new TextDecoder('utf-8'), other = new TextDecoder('windows-1252'); // names without the UTF-8 flag (non-ASCII rare)
    const out = [];
    for (let p = 0, n = 0; n < count && p + 46 <= cd.byteLength; n++) {
      if (u32(cd, p) !== 0x02014b50) break;
      const flags = u16(cd, p + 8), method = u16(cd, p + 10);
      let csize = u32(cd, p + 20), size = u32(cd, p + 24);
      const nl = u16(cd, p + 28), xl = u16(cd, p + 30), cl = u16(cd, p + 32);
      let off = u32(cd, p + 42);
      const nameBytes = new Uint8Array(cd.buffer, cd.byteOffset + p + 46, nl);
      const name = (flags & 0x800 ? utf8 : other).decode(nameBytes);
      // zip64 extra field: sizes and offset that did not fit in 32 bits
      for (let x = p + 46 + nl, end = x + xl; x + 4 <= end;) {
        const id = u16(cd, x), len = u16(cd, x + 2); let q = x + 4;
        if (id === 1) {
          if (size === 0xffffffff) { size = Number(cd.getBigUint64(q, true)); q += 8; }
          if (csize === 0xffffffff) { csize = Number(cd.getBigUint64(q, true)); q += 8; }
          if (off === 0xffffffff) { off = Number(cd.getBigUint64(q, true)); }
        }
        x += 4 + len;
      }
      if (!name.endsWith('/')) out.push({ name, size, csize, method, off });
      p += 46 + nl + xl + cl;
    }
    return out;
  }

  async function dataStart(f, e) {
    const h = await bytes(f, e.off, e.off + 30);
    if (u32(h, 0) !== 0x04034b50) throw new Error('Damaged zip entry: ' + e.name);
    return e.off + 30 + u16(h, 26) + u16(h, 28);
  }

  async function blobOf(f, it, type) {
    if (it.method === 0) return f.slice(it.start, it.start + it.size, type);
    if (it.method === 8 && typeof DecompressionStream === 'function') {
      const s = f.slice(it.start, it.start + it.csize).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Blob([await new Response(s).arrayBuffer()], { type });
    }
    throw new Error('This browser cannot unpack that course file.');
  }

  // ---------- index (same rules and ids as the desktop app's Python indexer) ----------
  function cleanTitle(name) {
    let t = name;
    for (let i = 0; i < 2; i++) t = t.replace(/^\d+(\.\d+)?\s*[.\-]?\s+/, '');
    t = t.split('_s ').join("'s ").split(' _ ').join(' - ').split('  ').join(': ').split('_').join(' ');
    return t.replace(/ {2,}/g, ' ').trim();
  }
  function sortKey(part) {
    const m = part.match(/^(\d+)(?:\.(\d+))?/);
    return m ? [+m[1], +(m[2] || 0), part.toLowerCase()] : [0, 0, part.toLowerCase()];
  }
  const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  const cmpKey = (a, b) => cmp(a[0], b[0]) || cmp(a[1], b[1]) || cmp(a[2], b[2]);
  const cmpList = (a, b) => { for (let i = 0; i < Math.min(a.length, b.length); i++) { const c = cmpKey(a[i], b[i]); if (c) return c; } return a.length - b.length; };
  const driveId = (url) => { const m = url.match(/\/d\/([\w-]+)|[?&]id=([\w-]+)/); return m ? (m[1] || m[2]) : url; };
  const splitext = (fn) => { const i = fn.lastIndexOf('.'); return i > 0 ? [fn.slice(0, i), fn.slice(i)] : [fn, '']; };
  async function sha12(text) {
    const d = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(text));
    return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 12);
  }

  async function scan(f) {
    let list = (await entries(f)).map((e) => ({ ...e, rel: e.name }));
    const tops = new Set(list.map((e) => e.rel.split('/')[0]));
    if (tops.size === 1 && list.every((e) => e.rel.includes('/'))) list.forEach((e) => { e.rel = e.rel.slice(e.rel.indexOf('/') + 1); });
    list.sort((a, b) => cmp(a.rel.toLowerCase().endsWith('.html'), b.rel.toLowerCase().endsWith('.html')) || cmp(a.rel, b.rel));
    const lessons = [], seen = new Set(), found = {};
    for (const e of list) {
      const parts = e.rel.split('/'), fname = parts[parts.length - 1];
      let [stem, ext] = splitext(fname); ext = ext.toLowerCase();
      const module = parts.length > 1 ? parts[0] : '0. Start Here';
      let section = parts.slice(1, -1).join('/');
      const low = e.rel.toLowerCase();
      let kind, url = null;
      if (ext === '.mp4') kind = 'video';
      else if (ext === '.pdf') kind = 'pdf';
      else if (['.jpg', '.jpeg', '.png'].includes(ext)) kind = 'image';
      else if (ext === '.txt' || ext === '.html') {
        if (low.includes('coming soon') || low.includes('link broken') || e.size === 0) {
          kind = 'soon';
          if (stem.trim().toUpperCase() === 'COMING SOON' && parts.length > 2) { stem = parts[parts.length - 2]; section = parts.slice(1, -2).join('/'); }
        } else {
          const it = { start: await dataStart(f, e), size: e.size, csize: e.csize, method: e.method };
          const text = await (await blobOf(f, it, 'text/plain')).text();
          const m = text.match(/https?:\/\/[^\s"'<>]+/);
          if (!m) continue;
          const key = module + '\n' + driveId(m[0]);
          if (seen.has(key)) continue;
          seen.add(key);
          kind = 'link'; url = m[0]; stem = stem.replace(/\.pdf$/i, '');
        }
      } else continue;
      const id = await sha12(e.rel);
      if (kind === 'video' || kind === 'pdf' || kind === 'image') found[id] = { start: await dataStart(f, e), size: e.size, csize: e.csize, method: e.method };
      lessons.push({ module, section, fname, lesson: { id, title: cleanTitle(stem), kind, url, size: e.size } });
    }
    lessons.sort((a, b) => cmpKey(sortKey(a.module), sortKey(b.module)) || cmp(a.section !== '', b.section !== '')
      || cmpList(a.section.split('/').map(sortKey), b.section.split('/').map(sortKey)) || cmpKey(sortKey(a.fname), sortKey(b.fname)));
    const mods = new Map();
    for (const { module, section, lesson } of lessons) {
      if (!mods.has(module)) mods.set(module, { title: cleanTitle(module), sections: new Map() });
      const secs = mods.get(module).sections;
      const st = section ? section.split('/').map(cleanTitle).join(' / ') : '';
      if (!secs.has(st)) secs.set(st, []);
      secs.get(st).push(lesson);
    }
    const modules = [...mods.values()].map((m) => ({ title: m.title, sections: [...m.sections].map(([title, ls]) => ({ title, lessons: ls })) }));
    if (!lessons.length) throw new Error('No course lessons were found in this zip.');
    return { modules, items: found };
  }

  // ---------- public ----------
  function cached() {
    try { const c = JSON.parse(localStorage.getItem(KEY)); return c && Array.isArray(c.modules) ? c : null; } catch { return null; }
  }
  // Asks for the zip (must be called from a click). Resolves to the library, or null if cancelled.
  function choose() {
    return new Promise((resolve, reject) => {
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = '.zip,application/zip';
      inp.onchange = async () => {
        const f = inp.files[0]; if (!f) return resolve(null);
        try {
          const lib = await scan(f);
          file = f; items = lib.items;
          const info = { name: f.name, size: f.size, modules: lib.modules, loaded: new Date().toISOString() };
          try { localStorage.setItem(KEY, JSON.stringify(info)); } catch { /* storage full: list kept for this visit only */ }
          resolve(info);
        } catch (e) { reject(e); }
      };
      inp.addEventListener('cancel', () => resolve(null));
      inp.click();
    });
  }
  const ready = () => !!file;
  async function url(id, kind) {
    const it = items[id]; if (!file || !it) return null;
    const type = kind === 'video' ? 'video/mp4' : kind === 'pdf' ? 'application/pdf' : '';
    return URL.createObjectURL(await blobOf(file, it, type));
  }
  function forget() { file = null; items = {}; try { localStorage.removeItem(KEY); } catch { /* blocked */ } }
  return { cached, choose, ready, url, forget, scan, cleanTitle };
})();
