/* Gợi ý cách xếp câu lúc lập đề, sau đó chỉ soát và nhắc. Đề chỉ được xếp lại khi người dùng bấm nút. Không đụng tới giao diện. */
'use strict';
const TIET_NAM = { /* số tiết cả năm theo Chương trình GDPT 2018 */
  6: { 'Toán': 140, 'Khoa học tự nhiên': 140, 'Lịch sử và Địa lí': 105, 'Giáo dục công dân': 35, 'Tin học': 35, 'Công nghệ': 35 },
  10: { 'Toán': 105, 'Vật lí': 70, 'Hóa học': 70, 'Sinh học': 70, 'Lịch sử': 52, 'Địa lí': 70, 'Giáo dục kinh tế và pháp luật': 70, 'Tin học': 70, 'Công nghệ': 70, 'Công nghệ trồng trọt': 70 },
};
const MUC3 = ['Biết', 'Hiểu', 'Vận dụng'], cot3 = m => Math.min(m, 3) - 1;
const dongYC = s => (s || '').split('\n').map(x => x.trim()).filter(Boolean);
const tenGon = s => String(s).replace(/^\s*bài\s*\d+\s*[.:–-]\s*/i, ''); /* bỏ "Bài 5." ở đầu */
const phang = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();

/* Cân lại: chỉ chuyển câu giữa các bài. Số câu, tổng điểm, tỉ lệ mức độ giữ nguyên. Câu đã ghim đứng yên.
   Xuất phát từ cách xếp hiện có và chỉ chuyển khi đề cân hơn, nên sửa một bài không làm xáo cả đề. */
function canBang(S) {
  const U = donVi(S); if (S.kieu !== 'bon' || !U.length || !S.q.length) return 0;
  const vt = new Map(U.map((u, i) => [u.id, i])), dm = dinhMuc(S), Q = U.map(u => dm.get(u.id)), chuong = S.cd.flatMap((c, i) => c.dv.map(() => i)), QC = S.cd.map(() => 0); U.forEach((_, i) => { QC[chuong[i]] += Q[i]; });
  const thieu = U.map(u => { const c = u.yc.map(y => !y.trim()); return c.every(Boolean) ? [0, 0, 0] : c.map(Number); });
  const nhom = new Map(); S.q.forEach(x => { const k = x.g || x.id; (nhom.get(k) || nhom.set(k, []).get(k)).push(x); });
  const G = [...nhom.values()].map(a => ({ a, m: a.map(x => x.m), p: cong(a, x => x.p), d: a[0].d, ghim: a.some(x => x.ghim), u: vt.get(a[0].dv) ?? -1 }));
  G.forEach(g => { g.goc = g.u; });
  const diem = U.map(() => 0); G.forEach(g => { if (g.u >= 0) diem[g.u] += g.p; });
  G.filter(g => g.u < 0).sort((a, b) => b.p - a.p).forEach(g => { /* câu của bài vừa xóa */
    let t = 0, c = -1e9; U.forEach((_, i) => { const d = Q[i] - diem[i] - g.m.reduce((s, m) => s + thieu[i][cot3(m)], 0) * 6; if (d > c) { c = d; t = i; } }); g.u = t; diem[t] += g.p;
  });
  const n = U.length, gia = () => {
    const p = new Float64Array(n), dem = new Float64Array(n * 3), tl = new Float64Array(n), cao = new Float64Array(n); let c = 0;
    for (const g of G) {
      p[g.u] += g.p; for (const m of g.m) c += thieu[g.u][cot3(m)] * 40;
      if (g.m[0] === 4) c += .5 * cao[g.u]++; if (g.d === 'TL') tl[g.u]++; else if (g.d !== 'II') dem[g.u * 3 + cot3(g.m[0])]++;
      if (g.u !== g.goc) c += .03; if (!Q[g.u]) c += 30;
    }
    const pc = QC.map(() => 0);
    for (let i = 0; i < n; i++) {
      pc[chuong[i]] += p[i]; const l = Math.abs(p[i] - Q[i]); c += l * l * 10 + (l > .5 + 1e-9 ? (l - .5) * 30 + 5 : 0);
      if (Q[i] >= .25 && !p[i]) c += 4;
      c += tl[i] * (tl[i] - 1) * .12; for (let k = 0; k < 3; k++) { const d = dem[i * 3 + k]; c += d * (d - 1) * .06; }
    }
    if (QC.length > 1) for (let i = 0; i < pc.length; i++) c += (pc[i] - QC[i]) ** 2 * 6; /* điểm từng chương cũng theo số tiết */
    return c;
  };
  const D = G.filter(g => !g.ghim); let nay = gia();
  for (let vong = 0; vong < 200; vong++) {
    let tot = nay - 1e-6, lam = null; const thu = (f, lui) => { f(); const c = gia(); lui(); if (c < tot) { tot = c; lam = f; } };
    for (const g of D) { const cu = g.u; for (let i = 0; i < n; i++) if (i !== cu) thu(() => { g.u = i; }, () => { g.u = cu; }); }
    for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) {
      const a = D[i], b = D[j], x = a.u, y = b.u; if (x === y) continue;
      if (a.p !== b.p || a.d !== b.d || a.m[0] !== b.m[0]) thu(() => { a.u = y; b.u = x; }, () => { a.u = x; b.u = y; });
      if (a.d === b.d) for (let s = 0; s < a.m.length; s++) for (let t = 0; t < b.m.length; t++) { /* đổi mức giữa hai câu cùng dạng, tỉ lệ không đổi */
        const p = a.m[s], q = b.m[t]; if (p !== q && a.p === b.p) thu(() => { a.m[s] = q; b.m[t] = p; }, () => { a.m[s] = p; b.m[t] = q; });
      }
    }
    if (!lam) break; lam(); nay = gia();
  }
  let doi = 0; const thuTu = {};
  for (const g of G) {
    const v = U[g.u]; if (g.d === 'II' && !g.ghim) g.m.sort(); if (g.u !== g.goc) doi++;
    g.a.forEach((x, i) => {
      const dich = x.dv !== v.id, muc = x.m !== g.m[i]; x.dv = v.id; x.m = g.m[i];
      if ((dich && v.nl) || muc) x.nl = nlGoiY(S, x.m, thuTu[x.m] = (thuTu[x.m] ?? -1) + 1, v.id);
    });
  }
  chiaNLSinh(S); ghiNen(S); return doi;
}
/* Môn Sinh học, khung của trường: chia năng lực theo đúng số lệnh hỏi ở từng ô của mẫu. Bài thực hành ưu tiên năng lực
   Tìm hiểu thế giới sống. Câu đã ghim giữ nguyên. Mỗi dòng: số câu [Nhận thức, Tìm hiểu, Vận dụng] ở mức Biết, Hiểu, Vận dụng. */
const NL_SINH = { I: [[8, 0, 0], [1, 2, 0], [3, 3, 1]], III: [[0, 0, 0], [1, 0, 0], [1, 0, 0]], TL: [[0, 0, 1], [0, 1, 0], [0, 0, 1]] };
function chiaNLSinh(S) {
  if (S.ct !== 'sinh45' || !laSinh(S.mon) || S.nl.length < 3) return;
  const th = x => /thực hành/i.test(bai1(S, x.dv)?.ten || '');
  for (const d in NL_SINH) NL_SINH[d].forEach((c, k) => {
    const a = S.q.filter(x => x.d === d && cot3(x.m) === k), con = [...c]; a.filter(x => x.ghim).forEach(x => { con[x.nl]--; });
    let b = a.filter(x => !x.ghim); for (const n of [1, 2, 0]) { b = [...b].sort((x, y) => n ? th(y) - th(x) : 0); b.splice(0, Math.max(0, con[n])).forEach(x => { x.nl = n; }); }
  });
  const nh = {}; S.q.forEach(x => { if (x.d === 'II') (nh[x.g] ??= []).push(x); });
  Object.values(nh).forEach(a => { if (a.length !== 4 || a.some(x => x.ghim)) return; if (a.map(x => x.m).sort() + '' === '1,1,2,2') a.forEach((x, i) => { x.m = 1 + i % 2; }); a.forEach((x, i) => { x.nl = i > 1 ? 1 : 0; }); });
}
function ghiNen(S) { const dm = dinhMuc(S); donVi(S).forEach(u => { const l = tron(diemDV(S, u.id) - dm.get(u.id)); if (Math.abs(l) > .5) u.nen = l; else delete u.nen; }); }

/* Số câu từng dạng của đề, hoặc của cấu trúc đã chọn (S.kh). */
const soCauKH = c => ({ I: cong(c.I), II: cong(c.II) / 4, III: cong(c.III), TL: cong(c.TL) });
/* Mức nên dùng cho câu mới ở một dạng: mức đang xa tỉ lệ đã chọn nhất mà hợp với dạng câu. */
function mucThieu(S, d) { const t = tiLe(S), p = S.diem[d], it = { I: [0, .1, .9], III: [.5, 0, .1], TL: [3, .25, 0] }[d]; return [1, 2, 3].map(m => [m, t.reduce((s, v, i) => s + Math.abs(v + (i === m - 1 ? p : 0) - S.mt[i] / 10), 0) + it[m - 1]]).sort((a, b) => a[1] - b[1])[0][0]; }
/* Thêm phần câu còn thiếu, bỏ phần câu thừa cho đúng cấu trúc đã chọn. Các câu khác đứng yên. */
function buDu(S) {
  if (S.phut) { khungAnhLai(S); return; }
  if (S.kieu !== 'bon') { S.q = []; mauRieng(S); return; }
  const can = soCauKH(S.kh || demCau(S)), dm = dinhMuc(S);
  for (const d of ['II', 'TL', 'III', 'I']) for (let i = 0; i < 80; i++) {
    const h = can[d] - soCauKH(demCau(S))[d]; if (!h) break;
    if (h > 0) { const m = d === 'II' ? [1, 1, 2, 3] : mucThieu(S, d), u = chonDV(S, m, d === 'II' ? 1 : S.diem[d]); if (!u) return; if (d === 'II') themNhomDS(S, u.id, m); else themCau(S, d, u.id, nlGoiY(S, m, i, u.id), m); }
    else { /* bỏ câu ở bài đang thừa điểm nhất, chừa câu đã ghim */
      const du = u => diemDV(S, u) - (dm.get(u) || 0), nhieu = m => tiLe(S)[cot3(m)] - S.mt[cot3(m)] / 10;
      const x = S.q.filter(x => x.d === d).sort((a, b) => !!a.ghim - !!b.ghim || du(b.dv) + nhieu(b.m) - du(a.dv) - nhieu(a.m))[0]; S.q = S.q.filter(y => y !== x && !(x.g && y.g === x.g));
    }
  }
  S.cd.length && S.q.forEach(x => { if (!S.cd.some(c => c.dv.some(u => u.id === x.dv))) x.dv = donVi(S)[0].id; });
  if (cong(S.q, x => x.p) !== 10) chiaLai(S);
}
/* Giữ nguyên số câu, chia lại 10 điểm cho đều. Trả về false khi số câu này không chia được. */
function chiaLai(S) {
  const r = chiaDiem(soCauKH(demCau(S))); if (!r) return false;
  S.diem = { ...r.p }; S.q.forEach(x => { x.p = r.p[x.d]; });
  if (r.tl) S.q.filter(x => x.d === 'TL').sort((a, b) => a.m - b.m).forEach((x, i) => { x.p = r.tl[i]; });
  S.kh = demCau(S); return true;
}
/* Kéo tỉ lệ mức độ về mức đã chọn: đổi mức ít câu nhất, chỉ đổi sang mức mà bài đó có yêu cầu cần đạt. */
function canMuc(S) {
  const lech = () => tiLe(S).reduce((s, v, i) => s + Math.abs(v - S.mt[i] / 10), 0), it = { I: [0, .02, .3], II: [0, .02, .04], III: [.1, 0, .02], TL: [2, .05, 0] };
  for (let i = 0; i < 60; i++) {
    const nay = lech(); if (nay < .01) break; let tot = -.01, lam = null;
    for (const x of S.q) { if (x.ghim) continue; const y = bai1(S, x.dv).yc, cu = x.m; for (const m of [1, 2, 3]) if (m !== cot3(cu) + 1 && y[m - 1].trim()) { x.m = m; const g = lech() - nay + it[x.d][m - 1] - it[x.d][cot3(cu)]; if (g < tot) { tot = g; lam = [x, m]; } } x.m = cu; }
    if (!lam) break; lam[0].m = lam[1]; lam[0].nl = nlGoiY(S, lam[1], 0, lam[0].dv);
  }
}
/* Ngữ văn, Tiếng Anh: đưa về 10 điểm mà không đổi câu nào. Lệch ít thì chỉ bù vào câu tự luận theo tỉ lệ đang có;
   lệch nhiều thì chia đều lại, câu trắc nghiệm bằng điểm nhau, câu tự luận bằng điểm nhau. */
function chiaPhan(S, thu) {
  const a = S.q.filter(x => x.d !== 'TL'), b = S.q.filter(x => x.d === 'TL').sort((x, y) => x.m - y.m), con = tron(10 - cong(a, x => x.p)), tl = cong(b, x => x.p), le = Math.round(con * 20);
  const bu = b.length && tl && Math.abs(con * 20 - le) < 1e-6 && con >= .1 * b.length && b.every(x => Math.floor(x.p / tl * le) > 0) && chiaTron(b.map(x => x.p / tl * le), le).map(n => n / 20);
  const r = !(bu && Math.abs(con - tl) <= 1) && chiaDiem({ I: a.length, II: 0, III: 0, TL: b.length }); if (!r) { if (!bu) return false; if (!thu) b.forEach((x, i) => { x.p = bu[i]; }); return true; }
  if (!thu) { a.forEach(x => { x.p = r.p.I; }); b.forEach((x, i) => { x.p = r.tl ? r.tl[i] : r.p.TL; }); } return true;
}
/* Chuyển hết câu của một bài sang các bài khác, mỗi câu tới bài đang thiếu điểm nhất. */
function doiCauDi(S, id) {
  const nh = new Map(); S.q.filter(x => x.dv === id).forEach(x => { const k = x.g || x.id; (nh.get(k) || nh.set(k, []).get(k)).push(x); }); const cu = bai1(S, id), t = cu.tiet; cu.tiet = 0;
  [...nh.values()].sort((a, b) => cong(b, x => x.p) - cong(a, x => x.p)).forEach(a => { a.forEach(x => { x.dv = ''; }); const u = chonDV(S, a.map(x => x.m), cong(a, x => x.p)); a.forEach(x => { x.dv = u.id; delete x.ghim; if (u.nl) x.nl = nlGoiY(S, x.m, 0, u.id); }); });
  cu.tiet = t; ghiNen(S);
}
const bai1 = (S, id) => donVi(S).find(u => u.id === id);
/* Câu ở mức mà bài không có yêu cầu cần đạt: đổi mức hoặc đổi chỗ với một câu cùng dạng của bài khác. */
function doiCho(S, x) {
  const co = (dv, m) => bai1(S, dv).yc[cot3(m)].trim(), nhom = z => z.g ? S.q.filter(y => y.g === z.g) : [z], cung = S.q.filter(y => y.d === x.d && y.p === x.p && y.dv !== x.dv && !y.ghim);
  delete x.ghim;
  const y = cung.find(y => cot3(y.m) !== cot3(x.m) && co(y.dv, x.m) && co(x.dv, y.m)); if (y) { [x.m, y.m] = [y.m, x.m]; [x, y].forEach(z => { z.nl = nlGoiY(S, z.m, 0, z.dv); }); return; }
  const z = cung.find(z => nhom(z).every(k => co(x.dv, k.m)) && nhom(x).every(k => co(z.dv, k.m))); if (z) { const a = nhom(x), b = nhom(z), p = x.dv, q = z.dv; a.forEach(k => { k.dv = q; }); b.forEach(k => { k.dv = p; }); return; }
  const m = [1, 2, 3].filter(m => co(x.dv, m)).sort((a, b) => Math.abs(a - x.m) - Math.abs(b - x.m))[0]; if (m) { x.m = m; x.nl = nlGoiY(S, m, 0, x.dv); }
}

/* ---------- đối chiếu chương trình ---------- */
const TU_THUA = new Set('va cua cac mot so trong voi ve la cho theo bai chuong tiet hoc co nhung den tu o khai quat gioi thieu mo dau niem'.split(' '));
const tuKhoa = s => [...new Set(phang(s).split(' ').filter(x => x && !TU_THUA.has(x) && !/^\d+$/.test(x)))];
/* Bài gần nhất trong danh mục, hoặc null. */
function timBai(ten, ds) {
  const a = tuKhoa(ten); if (!a.length) return null; let tot = null, d = 0;
  for (const r of ds) {
    if (phang(tenGon(r[1])) === phang(tenGon(ten))) return r;
    const b = tuKhoa(r[1]), e = tuKhoa(r[0]), c = [...b, ...tuKhoa(r.slice(4, 7).join(' '))], g = a.filter(x => b.includes(x)).length, h = a.filter(x => c.includes(x)).length;
    const day = a.length > 1 && a.length === e.length && a.every(x => e.includes(x)) || h === a.length && a.length > 2 ? .35 : 0;
    const s = day + g / a.length * .7 + h / a.length * .3 + (a.length > 1 ? g / b.length * .15 : 0); /* điền nhầm yêu cầu cần đạt tệ hơn để trống: mọi từ khóa phải có trong bài đó */
    if ((day || h === a.length && g || a.length > 3 && g >= a.length * .75) && s > d) { d = s; tot = r; }
  }
  return d >= .55 ? tot : null;
}
const baiGoc = (S, ten) => { const k = phang(tenGon(ten)); return danhMuc(S.mon, S.lop).find(r => r[1] === ten) || danhMuc(S.mon, S.lop).find(r => phang(tenGon(r[1])) === k); };
const DONG_TU = [[2, /^(vận dụng|giải quyết|đề xuất|đánh giá|thiết kế|lập được|phê phán|thực hành|sáng tạo|viết được)/i], [1, /^(trình bày|mô tả|giải thích|phân biệt|so sánh|hiểu|tóm tắt|phân tích|biểu diễn|thực hiện được|tính được|minh hoạ|minh họa)/i], [0, /^(nhận biết|nhận dạng|nêu|kể|liệt kê|phát biểu|gọi tên|nhắc lại)/i]];
const mucDongTu = s => (DONG_TU.find(([, r]) => r.test(s.replace(/^[–\-+• ]+/, ''))) || [null])[0];
/* Mỗi cột của bài: 'dung' nguyên văn chương trình, 'khac', hoặc '' khi không có gì để đối chiếu. */
function doiChieu(S, u) {
  const ds = danhMuc(S.mon, S.lop), r = baiGoc(S, u.ten) || timBai(u.ten, ds), co = new Set(ds.flatMap(r => r.slice(4, 7).flatMap(dongYC)));
  return { r, cot: u.yc.map((y, i) => { const a = dongYC(y); return !a.length || !ds.length ? '' : a.every(x => co.has(x)) ? 'dung' : 'khac'; }) };
}

/* Số tiết trông như gõ nhầm (140 thay cho 14): trả về số nên dùng, hoặc null. */
function nghiTiet(S, u, v = u.tiet) {
  const U = donVi(S); if (S.kieu !== 'bon' || U.length < 3 || u.chac === v || v < 20) return null;
  const khac = U.filter(x => x !== u).map(x => +x.tiet || 0).sort((a, b) => a - b), giua = khac[khac.length >> 1];
  if (v <= khac.at(-1) * 1.8 || v / (v + cong(khac)) <= .4) return null;
  const r = baiGoc(S, u.ten); return r ? r[2] : v % 10 === 0 || Math.floor(v / 10) >= giua / 2 ? Math.floor(v / 10) : giua;
}
/* Danh sách chỗ cần xem, mỗi chỗ một câu nói rõ và nếu được thì một cách sửa. nang: 1 phải sửa, 0 nên xem.
   Chỉ nhắc, không tự sửa. */
const gonTen = s => s.length > 60 ? s.slice(0, 59) + '…' : s;
function chanDoan(S) {
  const K = [], U = donVi(S), ds = danhMuc(S.mon, S.lop), ten = u => gonTen(u.ten.trim() || 'Bài chưa đặt tên'), tong = cong(S.q, x => x.p), bon = S.kieu === 'bon', dm = dinhMuc(S);
  const them = (nang, t, nut, sua, dv, nut2, sua2) => K.push({ nang, t, nut, sua, dv, nut2, sua2 });
  if (!U.length) them(1, 'Chưa có bài nào.');
  if (S.cu) { const b = baiTheoKy(S.mon, S.lop, S.ky); if (b) them(0, 'Đề này lập từ bản trước của công cụ, tên bài có thể chưa đúng sách giáo khoa.', 'Lấy lại bài theo sách', () => { delete S.cu; thayBai(S, b); }, null, 'Giữ nguyên', () => { delete S.cu; }); }
  /* điểm và số câu */
  const co = bon && soCauKH(demCau(S)), kh = bon && S.kh ? soCauKH(S.kh) : co, lech = bon ? DANG.filter(d => co[d] !== kh[d]) : [];
  const keCau = lech.map(d => `${TEN_DANG[d]} ${co[d] > kh[d] ? 'thừa' : 'thiếu'} ${vn(Math.abs(co[d] - kh[d]))} câu`).join(', '), chiaDuoc = bon && chiaDiem(co), layCau = () => { S.kh = demCau(S); S.ct = ''; };
  const du = lech.every(d => co[d] > kh[d]), thieu = lech.every(d => co[d] < kh[d]), nutCau = du ? 'Bỏ câu thừa' : thieu ? 'Thêm câu còn thiếu' : 'Về đúng số câu đã chọn';
  if (tong !== 10) {
    const t = tong < 10 ? `Đề mới có ${vn(tong)} điểm, thiếu ${vn(10 - tong)} điểm` : `Đề đang ${vn(tong)} điểm, thừa ${vn(tong - 10)} điểm`;
    if (!bon) { const c = S.q.length && chiaPhan(S, true); them(1, t + '.', c ? 'Chia lại điểm cho đủ 10' : 'Về khung mặc định', c ? () => chiaPhan(S) : () => buDu(S), null, c ? 'Về khung mặc định' : '', () => buDu(S)); }
    else if (lech.length) them(1, `${t}. So với cấu trúc đã chọn: ${keCau}.`, nutCau, () => buDu(S), null, chiaDuoc ? 'Giữ số câu, chia lại điểm' : '', chiaDuoc ? () => chiaLai(S) : null);
    else if (chiaDuoc) them(1, t + '.', 'Chia lại điểm cho đủ 10', () => chiaLai(S));
    else { const g = soCauGan(co); them(1, `${t}. Số câu này không chia đều 10 điểm được${g ? `, nên dùng ${g.so} câu ${TEN_DANG[g.d]}` : ''}.`, g ? 'Dùng số câu đó' : '', g ? () => { S.kh = { ...demCau(S), [g.d]: g.d === 'II' ? [g.so * 4, 0, 0, 0] : [g.so, 0, 0, 0] }; buDu(S); chiaLai(S); } : null); }
  } else if (lech.length) them(0, `Đủ 10 điểm nhưng khác cấu trúc đã chọn: ${keCau}.`, nutCau, () => buDu(S), null, 'Lấy số câu này làm chuẩn', layCau);
  const dsai = {}; S.q.forEach(x => { if (bon && x.d === 'II') (dsai[x.g] ??= []).push(x); });
  const hong = Object.values(dsai).filter(a => a.length !== 4); if (hong.length) them(1, `Có ${hong.length} câu Đúng – Sai không đủ 4 ý.`);
  /* số tiết */
  if (bon && U.length) {
    const T = cong(U, u => +u.tiet || 0); let nghi = 0;
    for (const u of U) {
      const v = u.tiet, d = nghiTiet(S, u, v);
      if (d != null) { nghi = 1; them(1, `${ten(u)} ghi ${vn(v)} tiết, chiếm ${Math.round(v / T * 100)}% cả đề. Có phải ${vn(d)} tiết không?`, `Sửa thành ${vn(d)} tiết`, () => { u.tiet = d; }, u.id, `Đúng ${vn(v)} tiết`, () => { u.chac = v; }); }
      const n = u.tiet > 0 ? 0 : new Set(S.q.filter(x => x.dv === u.id).map(x => x.g || x.id)).size;
      if (n && U.some(v => v.tiet > 0)) them(0, `${ten(u)} để 0 tiết nhưng còn ${n} câu.`, 'Chuyển câu sang bài khác', () => doiCauDi(S, u.id), u.id, 'Bỏ các câu đó', () => { S.q = S.q.filter(x => x.dv !== u.id); });
    }
    const goc = baiTheoKy(S.mon, S.lop, S.ky), nam = TIET_NAM[S.lop]?.[S.mon], ki = /giữa/i.test(S.ky) ? 'nửa học kì' : 'học kì', dung = () => { S.tietDung = T; };
    if (!nghi && !S.cu && S.tietDung !== T) {
      if (goc) {
        const thi = U.filter(u => u.tiet > 0), co = goc.filter(r => thi.some(u => baiGoc(S, u.ten) === r)), TG = cong(co, r => r[2]), l = tron(T - TG); /* bài đã bỏ hoặc để 0 tiết là chủ ý, không nhắc */
        if (l && co.length) them(0, `Các bài đang thi cộng lại ${vn(T)} tiết, ${l < 0 ? 'thiếu' : 'thừa'} ${vn(Math.abs(l))} tiết so với số tiết gợi ý (${vn(TG)} tiết).`, 'Số tiết này đúng', dung, null, thi.some(u => { const r = baiGoc(S, u.ten); return r && r[2] !== u.tiet; }) ? 'Lấy số tiết gợi ý' : '', () => thi.forEach(u => { const r = baiGoc(S, u.ten); if (r) u.tiet = r[2]; }));
      } else if (nam && T > nam / (/giữa/i.test(S.ky) ? 4 : 2) * 1.25) them(0, `Các bài cộng lại ${vn(T)} tiết, trong khi ${ki} của môn này chỉ khoảng ${Math.round(nam / (/giữa/i.test(S.ky) ? 4 : 2))} tiết.`, 'Số tiết này đúng', dung);
    }
  }
  if (S.phut) {
    const c = U.filter(u => S.q.some(x => x.dv === u.id)), T = cong(c, u => u.tiet);
    if (c.length && T !== +S.tg) them(0, `Thời gian các phần cộng lại ${vn(T)} phút, đề làm trong ${vn(+S.tg)} phút.`, 'Chia lại số phút', () => { const t = T || c.length; chiaTron(c.map(u => (T ? u.tiet : 1) / t * S.tg), +S.tg).forEach((x, i) => { c[i].tiet = x; }); }, null, T ? `Đổi đề thành ${vn(T)} phút` : '', () => { S.tg = T; });
  } else if (laAnh(S.mon, S.lop)) them(0, 'Đề này lập từ mẫu Tiếng Anh cũ, mỗi kĩ năng chỉ có một dòng.', 'Dùng mẫu chi tiết', () => khungAnhLai(S));
  /* tên bài, yêu cầu cần đạt */
  const ten1 = new Map();
  for (const u of U) {
    const k = phang(u.ten), muc = new Set(S.q.filter(x => x.dv === u.id).map(x => cot3(x.m)));
    if (!k) them(1, 'Có một bài chưa đặt tên.', 'Đặt tên', null, u.id);
    else if (ten1.has(k)) them(1, `${ten(u)} bị nhập hai lần.`, 'Bỏ bài trùng', () => { S.q.forEach(x => { if (x.dv === u.id) x.dv = ten1.get(k).id; }); boBai(S, u.id); }, u.id);
    if (!ten1.has(k)) ten1.set(k, u);
    const { r } = doiChieu(S, u), trong = [...muc].filter(i => !u.yc[i].trim()).sort();
    if (trong.length) {
      const khong = r && bon ? trong.filter(i => !r[4 + i]) : [], du = r && trong.every(i => r[4 + i]);
      if (khong.length) them(1, `${ten(u)} có câu mức ${khong.map(i => MUC3[i]).join(', ')}, nhưng chương trình không có yêu cầu riêng ở mức này.`, u.yc.some(y => y.trim()) ? 'Đổi mức câu đó' : 'Điền từ chương trình', () => { u.yc = u.yc.map((y, i) => y.trim() ? y : r[4 + i]); S.q.filter(x => x.dv === u.id && !u.yc[cot3(x.m)].trim()).forEach(x => doiCho(S, x)); }, u.id, 'Tự nhập yêu cầu', null);
      else them(1, `${ten(u)} có câu mức ${trong.map(i => MUC3[i]).join(', ')} nhưng chưa có yêu cầu cần đạt.`, du ? 'Điền từ chương trình' : 'Nhập yêu cầu', du ? () => { trong.forEach(i => { u.yc[i] = r[4 + i]; }); if (r[7] && !u.nl) u.nl = [...r[7]]; } : null, u.id);
    }
    if (ds.length) u.yc.forEach((y, i) => dongYC(y).forEach(x => {
      const nha = ds.filter(r => r.slice(4, 7).some(z => dongYC(z).includes(x)));
      if (nha.length && r && !nha.some(z => z[1] === r[1]) && baiGoc(S, u.ten)) them(0, `Yêu cầu “${x.length > 70 ? x.slice(0, 70) + '…' : x}” thuộc ${gonTen(nha[0][1])}, không thuộc ${ten(u)}.`, 'Bỏ khỏi bài này', () => { u.yc[i] = dongYC(y).filter(z => z !== x).join('\n'); if (!u.yc[i] && r[4 + i]) u.yc[i] = r[4 + i]; }, u.id);
      else if (!nha.length && bon) {
        const m = mucDongTu(x); if (m != null && m !== i) them(0, `“${x.length > 70 ? x.slice(0, 70) + '…' : x}” đang ở mức ${MUC3[i]}, nhưng động từ mở đầu thường là mức ${MUC3[m]}.`, `Chuyển sang ${MUC3[m]}`, () => { u.yc[i] = dongYC(y).filter(z => z !== x).join('\n'); u.yc[m] = [...dongYC(u.yc[m]), x].join('\n'); }, u.id);
      }
    }));
  }
  /* điểm so với số tiết, mức độ */
  if (bon && tong > 0) {
    const L = U.map(u => [u, lechTiet(S, u, dm)]).filter(x => x[1] && x[0].tiet > 0).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
    if (L.length) them(0, `${L.length === 1 ? 'Một bài' : L.length + ' bài'} có điểm chưa hợp số tiết: ${L.slice(0, 3).map(([u, l]) => `${ten(u)} ${vn(diemDV(S, u.id))} điểm, nên khoảng ${vn(Math.round(dm.get(u.id) * 4) / 4)}`).join('; ')}${L.length > 3 ? '; …' : '.'}`, 'Cân lại giúp tôi', () => canBang(S), L[0][0].id);
    const m = tiLe(S).map(x => x / tong * 100), xa = MUC3.map((t, i) => [t, m[i], S.mt[i]]).filter(x => Math.abs(x[1] - x[2]) > 2.5 + 1e-9);
    const sua = xa.length && tong === 10 && (T => { const c = T.q.map(x => x.m) + ''; canMuc(T); return T.q.map(x => x.m) + '' !== c; })(JSON.parse(JSON.stringify(S)));
    if (xa.length && tong === 10) them(0, `Mức độ lệch tỉ lệ đã chọn: ${xa.map(x => `${x[0]} ${vn(x[1])}%, định ${vn(x[2])}%`).join('; ')}.${sua ? '' : ' Các bài này không đủ yêu cầu cần đạt ở mức đang thiếu.'}`, sua ? 'Chỉnh lại mức độ' : 'Lấy tỉ lệ này làm chuẩn', sua ? () => canMuc(S) : () => { S.mt = m.map(x => tron(x)); }, null, sua ? 'Lấy tỉ lệ này làm chuẩn' : '', () => { S.mt = m.map(x => tron(x)); });
  }
  return K.sort((a, b) => b.nang - a.nang);
}
/* Bỏ một bài cùng các câu của bài đó. Phần thiếu do chanDoan nhắc. */
function boBai(S, id) {
  if (donVi(S).length < 2) return;
  S.cd.forEach(c => { c.dv = c.dv.filter(u => u.id !== id); }); S.cd = S.cd.filter(c => c.dv.length); S.q = S.q.filter(x => x.dv !== id);
}
/* Lập đề mới có gợi ý sẵn: bài của kì, cấu trúc đã chọn, câu xếp theo số tiết và mức độ. */
function lapDe(mon, lop, ky, khung) {
  if (laAnh(mon, lop)) return lapAnh(lop, ky, ANH_KHUNG[khung] ? khung : undefined);
  const S = moMau(mon, lop); S.ky = ky; const b = baiTheoKy(mon, lop, ky); if (S.kieu !== 'bon') return S;
  if (b) { S.cd = []; b.forEach(r => themBai(S, r)); }
  xepCau1(S, khung || THU_VIEN[khoaMon(mon, lop)]?.ct || 'khongtln'); return S;
}
/* Đổi cấu trúc trên các bài đang có. */
function xepCau1(S, khung) { tuPhanBo(S, khung); canBang(S); S.q.filter(x => !bai1(S, x.dv).yc[cot3(x.m)].trim() && bai1(S, x.dv).yc.some(y => y.trim())).forEach(x => doiCho(S, x)); canMuc(S); chiaNLSinh(S); ghiNen(S); S.kh = demCau(S); }

/* Bài của cả học kì, để chọn bài nào thi: [dòng danh mục hoặc null, bài đang có hoặc null]. */
function baiChon(S) {
  const ds = baiTheoKy(S.mon, S.lop, /II$/.test(S.ky.trim()) ? 'Cuối học kì II' : 'Cuối học kì I') || [], U = donVi(S), dung = new Set();
  const a = ds.map(r => { const u = U.find(u => !dung.has(u) && baiGoc(S, u.ten) === r); if (u) dung.add(u); return { r, u, cd: r[0], ten: r[1], tiet: u?.tiet || r[2], thi: !!u && u.tiet > 0 }; });
  S.cd.forEach(c => c.dv.forEach(u => { if (!dung.has(u)) a.push({ u, cd: c.ten, ten: u.ten, tiet: u.tiet || 1, thi: u.tiet > 0 }); })); return a;
}
/* Thi đúng các bài đã chọn. Câu của bài bị bỏ chuyển sang bài còn lại, số câu và tổng điểm giữ nguyên. */
function apBaiChon(S, a) {
  S.cd = []; for (const x of a) { if (!x.thi) continue; if (!x.u) { themBai(S, x.r); continue; } let c = S.cd.find(c => c.ten === x.cd); if (!c) S.cd.push(c = { ten: x.cd, dv: [] }); x.u.tiet = x.tiet; c.dv.push(x.u); }
  const co = new Set(donVi(S).map(u => u.id)); S.q.forEach(x => { if (!co.has(x.dv)) delete x.ghim; });
  canBang(S); S.q.filter(x => !x.ghim && !bai1(S, x.dv).yc[cot3(x.m)].trim() && bai1(S, x.dv).yc.some(y => y.trim())).forEach(x => doiCho(S, x)); canMuc(S); chiaNLSinh(S); ghiNen(S);
}

/* ---------- danh sách bài ---------- */
/* Bài của từng kì. Danh mục đánh dấu bài học kì I; kì giữa lấy nửa đầu số tiết. null khi chưa có danh mục. */
function baiTheoKy(mon, lop, ky) {
  let ds = danhMuc(mon, lop).filter(r => r[3] === (/II$/.test(ky.trim()) ? 0 : 1)); if (!ds.length || kieuMon(mon) !== 'bon') return null;
  if (/giữa/i.test(ky)) { /* môn Lịch sử và Địa lí: mỗi phân môn lấy nửa đầu của mình */
    const pm = r => /^(Lịch sử|Địa lí): /.exec(r[0])?.[1] || '', t = {}; ds = ds.filter(r => { const k = pm(r), nua = cong(ds.filter(x => pm(x) === k), x => x[2]) / 2, lay = (t[k] ??= 0) < nua; t[k] += r[2]; return lay; });
  }
  return ds;
}
function thayBai(S, ds) {
  S.cd = []; ds.forEach(r => themBai(S, r)); S.q.forEach(x => { delete x.ghim; });
  if (S.kieu === 'bon') { if (!S.q.length) tuPhanBo(S, 'khongtln'); canBang(S); S.kh ??= demCau(S); }
}
/* Đọc bảng dán từ Excel, Word: mỗi dòng một bài, số tiết ở cuối dòng. Dòng không có số tiết là tên chủ đề. */
function docBang(s, ds) {
  let cd = ''; const kq = [];
  for (const d of String(s).split(/\r?\n/)) {
    let o = d.split(/\t|\s*[|;]\s*/).map(x => x.trim()).filter(Boolean); if (!o.length) continue;
    if (/^(stt|tt|tên bài|bài học|nội dung|chủ đề|số tiết)$/i.test(o[0]) && (o.length > 1 || !/\d/.test(d))) continue;
    if (o.length > 1 && /^\d+\.?$/.test(o[0]) && !/^\d+([.,]\d+)?$/.test(o[1])) o = o.slice(1);
    let tiet = null, ten = o;
    for (let i = o.length - 1; i > 0 && tiet == null; i--) { const k = /^(\d+(?:[.,]\d+)?)\s*(?:tiết)?$/i.exec(o[i]); if (k) { tiet = +k[1].replace(',', '.'); ten = o.slice(0, i); } }
    if (tiet == null) { const k = /^(.*?\D)[\s:,(–-]+(\d+(?:[.,]\d+)?)\s*(?:tiết)?\s*\)?\.?$/i.exec(o.join(' ')); if (k && !/(bài|chương|chủ đề|phần|lớp)$/i.test(k[1].trim())) { tiet = +k[2].replace(',', '.'); ten = [k[1].trim()]; } }
    if (tiet == null) { cd = o.join(' ').replace(/^(chương|chủ đề|phần)\s+[\divxlc]+\s*[.:–-]?\s*/i, '') || o.join(' '); continue; }
    if (ten.length > 1 && ten.at(-1).length > 3) { cd = ten.slice(0, -1).join('. '); ten = [ten.at(-1)]; }
    const t = ten.join(' ').replace(/^bài\s*\d+\s*[.:–-]?\s*/i, '').replace(/[\s,(–:-]+$/, '') || ten.join(' ');
    if (/^(tổng|cộng)/i.test(t)) continue;
    const r = timBai(t, ds); kq.push({ cd: cd || (r ? r[0] : ''), ten: t, tiet, r });
  }
  return kq;
}
const tuBang = kq => kq.map(x => [x.cd, x.r && phang(tenGon(x.r[1])) === phang(x.ten) ? x.r[1] : x.ten, x.tiet, 1, ...(x.r ? x.r.slice(4, 7) : ['', '', '']), x.r?.[7]]);

/* Lệnh cho AI soạn câu hỏi: dữ liệu lấy thẳng từ bản đặc tả, kèm giới hạn và phần tự kiểm. */
function lenhAI(S) {
  const ma = danhMa(S), U = donVi(S), dong = U.map(u => {
    const q = S.q.filter(x => x.dv === u.id).sort((a, b) => ma.get(a.id).localeCompare(ma.get(b.id), 'vi', { numeric: true })); if (!q.length) return '';
    return `${u.ten}\n` + [0, 1, 2].map(i => { const a = q.filter(x => cot3(x.m) === i); return a.length ? `- Mức ${MUC3[i]}. Yêu cầu cần đạt: ${dongYC(u.yc[i]).join(' ') || '[cần bổ sung]'}\n${a.map(x => `  + ${ma.get(x.id)}: ${TEN_DANG[x.d]}${x.d === 'II' ? ' (một ý)' : ''}, ${x.m === 4 ? 'vận dụng cao, ' : ''}năng lực ${S.nl[x.nl].ten.replace(/^năng lực /i, '')}, ${vn(x.p)} điểm`).join('\n')}` : ''; }).filter(Boolean).join('\n');
  }).filter(Boolean).join('\n\n');
  return `Bạn là giáo viên ${S.mon} lớp ${S.lop}, Chương trình GDPT 2018. Soạn đề kiểm tra ${S.ky.toLowerCase().replace(/ ii$/, ' II').replace(/ i$/, ' I')}, ${S.tg} phút, đúng theo bản đặc tả dưới đây.\n\nBẢN ĐẶC TẢ\n${dong}\n\nCÁC PHẦN CỦA ĐỀ\n${phanDe(S).map(([so, t]) => `- Phần ${so}: ${t}`).join('\n')}\nMã câu gồm phần, số câu trong phần và ý. Ví dụ ${ma.get(S.q[0]?.id) || 'I.1'} là ${docMa(ma.get(S.q[0]?.id) || 'I.1')}. Trong mỗi phần, đánh số câu lại từ 1.\n\nGIỚI HẠN\n- Mỗi mã câu đúng một câu hỏi, giữ nguyên mã, dạng câu, mức độ, năng lực và điểm. Các ý a, b, c, d cùng số thuộc một câu Đúng – Sai.\n- Chỉ hỏi trong phạm vi yêu cầu cần đạt đã ghi. Không thêm nội dung ngoài.\n- Không bịa số liệu, tác giả, văn bản. Chưa chắc thì ghi [GV kiểm tra].\n\nTỰ KIỂM\n- Giải lại từng câu rồi mới viết đáp án và hướng dẫn chấm.\n- Cuối bài, lập bảng: mã câu, đáp án, mức độ, điểm; cộng đủ ${vn(cong(S.q, x => x.p))} điểm.`;
}
if (typeof module !== 'undefined') module.exports = { canBang, buDu, chiaLai, canMuc, doiCho, lapDe, xepCau1, soCauKH, tenGon, timBai, doiChieu, chanDoan, boBai, baiTheoKy, thayBai, docBang, tuBang, lenhAI };
