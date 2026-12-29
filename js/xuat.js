/* Xuất tệp: Word (.docx) dựng thẳng, PDF và bản xem trước dùng chung một bộ dàn trang. */
'use strict';
/* ---------- Word ---------- */
const thoat = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const Wd = {
  chay({ s, b, i, u, sz }) {
    if (s === '' || s == null) return '';
    const pr = (b ? '<w:b/><w:bCs/>' : '') + (i ? '<w:i/><w:iCs/>' : '') + (sz ? `<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>` : '') + (u ? '<w:u w:val="single"/>' : '');
    return `<w:r>${pr ? `<w:rPr>${pr}</w:rPr>` : ''}<w:t xml:space="preserve">${thoat(s)}</w:t></w:r>`;
  },
  doan(x, { jc, truoc = 0, sau = 0, gian, giu, ngat } = {}) {
    return `<w:p><w:pPr>${giu ? '<w:keepNext/>' : ''}${ngat ? '<w:pageBreakBefore/>' : ''}<w:spacing w:before="${truoc}" w:after="${sau}"${gian ? ` w:line="${gian}" w:lineRule="auto"` : ''}/>${jc ? `<w:jc w:val="${jc}"/>` : ''}</w:pPr>${x}</w:p>`;
  },
  o({ dong, w, gop = 1, doc, nen, giua, sz }) {
    const nd = dong.map(r => Wd.doan(r.map(x => Wd.chay({ ...x, sz })).join(''), { jc: giua ? 'center' : null, gian: 240 })).join('');
    return `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${gop > 1 ? `<w:gridSpan w:val="${gop}"/>` : ''}${doc ? (doc === 1 ? '<w:vMerge w:val="restart"/>' : '<w:vMerge/>') : ''}${nen ? `<w:shd w:val="clear" w:color="auto" w:fill="${nen}"/>` : ''}${giua ? '<w:vAlign w:val="center"/>' : ''}</w:tcPr>${nd}</w:tc>`;
  },
  bang(hang, cot, vien = true) {
    const v = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(c => `<w:${c} w:val="${vien ? 'single' : 'nil'}"${vien ? ' w:sz="4" w:space="0" w:color="000000"' : ''}/>`).join('');
    return `<w:tbl><w:tblPr><w:tblW w:w="${cot.reduce((a, b) => a + b)}" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>${v}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="30" w:type="dxa"/><w:left w:w="70" w:type="dxa"/><w:bottom w:w="30" w:type="dxa"/><w:right w:w="70" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${cot.map(c => `<w:gridCol w:w="${c}"/>`).join('')}</w:tblGrid>${hang.map(h => `<w:tr><w:trPr><w:cantSplit/>${h.dau ? '<w:tblHeader/>' : ''}</w:trPr>${h.o.map(x => typeof x === 'string' ? x : Wd.o(x)).join('')}</w:tr>`).join('')}</w:tbl>`;
  },
};
const NSW = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
function thanWord(K) {
  let x = K.map(k => k.k === 'dau'
    ? Wd.bang([{ o: k.o.map((d, i) => `<w:tc><w:tcPr><w:tcW w:w="${k.w[i]}" w:type="dxa"/></w:tcPr>${d.map(r => Wd.doan(r.map(Wd.chay).join(''), { jc: 'center', gian: 264 })).join('')}</w:tc>`) }], k.w, false)
    : k.k === 'bang' ? Wd.bang(k.hang, k.cot) : Wd.doan(k.runs.map(Wd.chay).join(''), k)).join('');
  if (x.endsWith('</w:tbl>')) x += Wd.doan('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${NSW}><w:body>${x}<w:sectPr><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="851" w:right="851" w:bottom="851" w:left="851" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`;
}
function tepWord(K) {
  const D = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', C = 'application/vnd.openxmlformats-officedocument.wordprocessingml.';
  return nenZip({
    '[Content_Types].xml': `${D}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${C}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${C}styles+xml"/></Types>`,
    '_rels/.rels': `${D}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`,
    'word/document.xml': thanWord(K),
    'word/styles.xml': `${D}<w:styles ${NSW}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="26"/><w:szCs w:val="26"/><w:lang w:val="vi-VN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="288" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>`,
    'word/_rels/document.xml.rels': `${D}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/styles" Target="styles.xml"/></Relationships>`,
  });
}
/* Gói zip không nén, đủ cho tệp Word. */
function nenZip(tep) {
  const T = nenZip.T ||= Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n; });
  const crc = b => { let c = -1; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const ma = new TextEncoder(), phan = [], muc = []; let vt = 0;
  const so = (...a) => { const d = new DataView(new ArrayBuffer(a.reduce((t, [, n]) => t + n, 0))); let i = 0; for (const [v, n] of a) { n === 2 ? d.setUint16(i, v, true) : d.setUint32(i, v, true); i += n; } return new Uint8Array(d.buffer); };
  for (const [ten, nd] of Object.entries(tep)) {
    const t = ma.encode(ten), b = ma.encode(nd), c = crc(b), chung = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x5B21, 2], [c, 4], [b.length, 4], [b.length, 4], [t.length, 2], [0, 2]];
    phan.push(so([0x04034b50, 4], ...chung), t, b);
    muc.push(so([0x02014b50, 4], [20, 2], ...chung, [0, 2], [0, 2], [0, 2], [0, 4], [vt, 4]), t);
    vt += 30 + t.length + b.length;
  }
  const cd = muc.reduce((a, x) => a + x.length, 0), n = Object.keys(tep).length;
  return new Blob([...phan, ...muc, so([0x06054b50, 4], [0, 2], [0, 2], [n, 2], [n, 2], [cd, 4], [vt, 4], [0, 2])], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}

/* ---------- Dàn trang (đơn vị pt) ---------- */
const TR = { w: 841.9, h: 595.3, le: 42.55 };
const doChu = (() => {
  let c; const nho = new Map();
  return (s, r, co) => {
    const k = (r.b ? 'b' : '') + (r.i ? 'i' : '') + '|' + s; let w = nho.get(k);
    if (w == null) { if (!c) { c = document.createElement('canvas').getContext('2d'); c.fontKerning = 'none'; } c.font = `${r.i ? 'italic ' : ''}${r.b ? 700 : 400} 100px HoSo, HoSoKH, "Times New Roman", serif`; w = c.measureText(s).width / 100; nho.set(k, w); }
    return w * co;
  };
})();
function ngatDong(runs, rong, co) {
  const tu = [];
  for (const r of runs) for (const t of String(r.s).split(/(?<= )/)) if (t) tu.push({ s: t, r, w: doChu(t, r, co), g: doChu(t.trimEnd(), r, co) });
  const ra = [[]]; let w = 0;
  for (let t of tu) {
    while (t.g > rong && t.s.length > 1) { /* từ dài hơn ô: cắt theo chữ */
      if (ra.at(-1).length) { ra.push([]); w = 0; }
      let n = t.s.length - 1; while (n > 1 && doChu(t.s.slice(0, n), t.r, co) > rong) n--;
      ra.at(-1).push({ ...t, s: t.s.slice(0, n), w: doChu(t.s.slice(0, n), t.r, co), g: doChu(t.s.slice(0, n), t.r, co) }); ra.push([]);
      const s = t.s.slice(n); t = { ...t, s, w: doChu(s, t.r, co), g: doChu(s.trimEnd(), t.r, co) };
    }
    if (ra.at(-1).length && w + t.g > rong + .01) { ra.push([]); w = 0; }
    ra.at(-1).push(t); w += t.w;
  }
  return ra;
}
function danTrang(K) {
  const trang = [], A = TR.w - 2 * TR.le, day = TR.h - TR.le; let P, y;
  const moi = () => { P = []; trang.push(P); y = TR.le; };
  const ve = (dong, x, yy, rong, co, jc, cuoi) => {
    const n = dong.length; if (!n) return;
    const w = dong.reduce((a, t, i) => a + (i === n - 1 ? t.g : t.w), 0);
    let dx = x + (jc === 'center' ? (rong - w) / 2 : 0); const them = jc === 'both' && !cuoi && n > 1 ? (rong - w) / (n - 1) : 0;
    let gom = null; /* gộp các từ liền nhau cùng kiểu để tệp gọn */
    dong.forEach((t, i) => {
      const s = i === n - 1 ? t.s.trimEnd() : t.s; if (!s) { dx += t.w + them; return; }
      if (gom && !them && gom.r === t.r) { gom.s += s; gom.w += i === n - 1 ? t.g : t.w; } else P.push(gom = { k: 't', x: dx, y: yy, co, s, r: t.r, b: t.r.b, i: t.r.i, u: t.r.u, w: i === n - 1 ? t.g : t.w });
      dx += t.w + them;
    });
  };
  const cao = (co, gian = 240) => co * 1.149 * gian / 240, nen = (co, gian = 240) => co * .891 + (cao(co, gian) - cao(co)) * .8;
  moi();
  for (const k of K) {
    if (k.k === 'dau') {
      let x = TR.le, h = 0;
      k.o.forEach((d, i) => { const w = k.w[i] / 20; let yy = y + 1.5; d.forEach(r => ngatDong(r, w - 7, 13).forEach((l, j, a) => { ve(l, x + 3.5, yy + nen(13, 264), w - 7, 13, 'center', j === a.length - 1); yy += cao(13, 264); })); h = Math.max(h, yy - y + 1.5); x += w; });
      y += h;
    } else if (k.k === 'p') {
      if (k.ngat && P.length) moi();
      const co = (k.runs[0].sz || 26) / 2, l = ngatDong(k.runs, A, co); y += (k.truoc || 0) / 20;
      l.forEach((d, i) => { if (y + cao(co, 288) > day) moi(); ve(d, TR.le, y + nen(co, 288), A, co, k.jc, i === l.length - 1); y += cao(co, 288); });
      y += (k.sau || 0) / 20;
    } else {
      const N = k.hang.length, vtc = [TR.le]; k.cot.forEach(c => vtc.push(vtc.at(-1) + c / 20));
      const H = k.hang.map(h => { let j = 0; return { dau: h.dau, o: h.o.map(c => { const co = (c.sz || 26) / 2, x = vtc[j], w = vtc[j + (c.gop || 1)] - x; const r = { ...c, x, w, co, c0: j, l: c.doc === 2 ? [] : c.dong.flatMap(d => ngatDong(d, w - 7, co).map((z, i, a) => ({ z, cuoi: i === a.length - 1 }))) }; r.can = r.l.length * cao(co) + 3; j += c.gop || 1; return r; }) }; });
      H.forEach(h => { h.h = Math.max(...h.o.map(c => c.doc ? 0 : c.can), 14); });
      const khoi = (i, c0) => { let j = i + 1; while (j < N && H[j].o.some(c => c.c0 === c0 && c.doc === 2)) j++; return j; };
      H.forEach((h, i) => h.o.forEach(c => { if (c.doc === 1) { const j = khoi(i, c.c0), s = H.slice(i, j).reduce((a, x) => a + x.h, 0), can = c.can + (j - i > 1 && !h.dau ? cao(c.co) : 0); if (can > s) H[j - 1].h += can - s; } }));
      const du = {}; /* chữ của ô gộp chưa in hết ở trang trước, theo cột */
      const veKhoi = ds => { /* ds: các hàng liền nhau trên một trang */
        let yy = y; const tren = ds.map(h => { const t = yy; yy += h.h; return t; });
        ds.forEach((h, i) => h.o.forEach(c => {
          let hh = h.h, la = c.l;
          if (c.doc) {
            if (c.doc === 2 && i && ds[i - 1].dau === h.dau) return;
            let j = i + 1; while (j < ds.length && ds[j].dau === h.dau && ds[j].o.some(z => z.c0 === c.c0 && z.doc === 2)) { hh += ds[j].h; j++; }
            if (!h.dau) { const n = Math.max(1, Math.floor((hh - 3) / cao(c.co) + .01)); if (c.doc === 2) la = du[c.c0] || []; du[c.c0] = la.slice(n); la = la.slice(0, n); }
          }
          if (c.nen) P.push({ k: 'r', x: c.x, y: tren[i], w: c.w, h: hh, nen: c.nen });
          P.push({ k: 'k', x: c.x, y: tren[i], w: c.w, h: hh });
          const cc = cao(c.co); let ty = tren[i] + 1.5 + (c.giua ? Math.max(0, (hh - 3 - la.length * cc) / 2) : 0);
          la.forEach(({ z, cuoi }) => { ve(z, c.x + 3.5, ty + nen(c.co), c.w - 7, c.co, c.giua ? 'center' : null, cuoi); ty += cc; });
        }));
        y = yy;
      };
      const dau = H.filter(h => h.dau), hd = dau.reduce((a, h) => a + h.h, 0), than = H.filter(h => !h.dau); let lo = [...dau], ch = hd;
      if (y + hd + (than[0]?.h || 0) > day && P.length) moi();
      const chay = [...than];
      while (chay.length) {
        const h = chay.shift();
        if (y + ch + h.h > day) {
          if (lo.length > dau.length) { veKhoi(lo); moi(); lo = [...dau]; ch = hd; }
          const con = day - y - ch;
          if (h.h > con) { /* hàng cao hơn cả trang: chia dòng sang trang sau */
            const phan = { dau: h.dau, h: con, o: h.o.map(c => c.doc ? c : ({ ...c, l: c.l.slice(0, Math.floor((con - 3) / cao(c.co))) })) };
            const sau = { dau: h.dau, h: h.h - con + 3, o: h.o.map(c => c.doc ? { ...c, doc: 2, l: [] } : ({ ...c, l: c.l.slice(Math.floor((con - 3) / cao(c.co))) })) };
            chay.unshift(sau); veKhoi([...lo, phan]); moi(); lo = [...dau]; ch = hd; continue;
          }
        }
        lo.push(h); ch += h.h;
      }
      if (lo.length > dau.length) veKhoi(lo);
    }
  }
  return trang;
}
function trangSVG(P) {
  const f = x => +x.toFixed(2);
  return `<svg viewBox="0 0 ${TR.w} ${TR.h}" xmlns="http://www.w3.org/2000/svg" role="img"><rect width="100%" height="100%" fill="#fff"/>${P.map(o => o.k === 'r' ? `<rect x="${f(o.x)}" y="${f(o.y)}" width="${f(o.w)}" height="${f(o.h)}" fill="#${o.nen}"/>`
    : o.k === 'k' ? `<rect x="${f(o.x)}" y="${f(o.y)}" width="${f(o.w)}" height="${f(o.h)}" fill="none" stroke="#000" stroke-width=".5"/>`
      : `<text x="${f(o.x)}" y="${f(o.y)}" font-size="${o.co}"${o.b ? ' font-weight="700"' : ''}${o.i ? ' font-style="italic"' : ''} xml:space="preserve">${thoat(o.s)}</text>${o.u ? `<path d="M${f(o.x)} ${f(o.y + 1.6)}h${f(o.w)}" stroke="#000" stroke-width=".7"/>` : ''}`).join('')}</svg>`;
}
/* ---------- PDF ---------- */
const nap = src => nap[src] ||= new Promise((ok, hong) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete nap[src]; hong(Error('Không tải được ' + src)); }; document.head.append(s); });
async function tepPDF(trang, tieuDe) {
  await Promise.all(['thu-vien/pdf-lib.min.js', 'thu-vien/fontkit.umd.min.js', 'fonts/hoso.js'].map(nap));
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), { PDFDocument, rgb } = PDFLib, tl = await PDFDocument.create();
  tl.registerFontkit(fontkit); tl.setTitle(tieuDe, { showInWindowTitleBar: true }); tl.setLanguage('vi-VN'); tl.setCreator('Công cụ lập ma trận đề');
  const chu = {}, dung = async k => chu[k] ||= await tl.embedFont(b64(FONT_HOSO[k]), { subset: false, features: { liga: false, kern: false } });
  const mau = h => rgb(...[0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)), den = rgb(0, 0, 0), coChu = new Set(FONT_HOSO.co);
  for (const P of trang) {
    const g = tl.addPage([TR.w, TR.h]);
    for (const o of P) {
      if (o.k === 'r') g.drawRectangle({ x: o.x, y: TR.h - o.y - o.h, width: o.w, height: o.h, color: mau(o.nen) });
      else if (o.k === 'k') g.drawRectangle({ x: o.x, y: TR.h - o.y - o.h, width: o.w, height: o.h, borderColor: den, borderWidth: .5 });
      else {
        const k = (o.b ? 'b' : '') + (o.i ? 'i' : '') || 'r'; let x = o.x;
        for (const s of o.s.match(/./gsu).reduce((a, c) => { const co = coChu.has(c); if (a.length && a.at(-1)[1] === co) a.at(-1)[0] += c; else a.push([c, co]); return a; }, [])) {
          const f = await dung(s[1] ? k : 'kh'); g.drawText(s[0], { x, y: TR.h - o.y, size: o.co, font: f, color: den }); x += f.widthOfTextAtSize(s[0], o.co);
        }
        if (o.u) g.drawLine({ start: { x: o.x, y: TR.h - o.y - 1.6 }, end: { x: o.x + o.w, y: TR.h - o.y - 1.6 }, thickness: .7, color: den });
      }
    }
  }
  return new Blob([await tl.save()], { type: 'application/pdf' });
}
if (typeof module !== 'undefined') module.exports = { thanWord };
