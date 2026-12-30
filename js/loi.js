/* Phần lõi: dữ liệu đề, đánh mã câu, tính điểm, dựng hồ sơ theo mẫu thống nhất. Không đụng tới giao diện. */
'use strict';
const DANG = ['I', 'II', 'III', 'TL'];
const TEN_DANG = { I: 'Nhiều lựa chọn', II: 'Đúng – Sai', III: 'Trả lời ngắn', TL: 'Tự luận' };
const TEN_MUC4 = { 1: 'Biết', 2: 'Hiểu', 3: 'Vận dụng', 4: 'Vận dụng cao' };
const COT_MUC = { 1: 'NB', 2: 'TH', 3: 'VD', 4: 'VD' };
const TEN3 = { NB: 'Biết', TH: 'Hiểu', VD: 'Vận dụng' };

const NANG_LUC = {
  'Toán': [['Td', 'Tư duy và lập luận toán học'], ['GQ', 'Giải quyết vấn đề toán học'], ['MH', 'Mô hình hóa toán học']],
  'Ngữ văn': [['Đ', 'Năng lực đọc'], ['V', 'Năng lực viết']],
  'Tiếng Anh': [['Ng', 'Nghe'], ['Nn', 'Ngôn ngữ'], ['Đ', 'Đọc'], ['V', 'Viết'], ['N', 'Nói']],
  'Vật lí': [['Nt', 'Nhận thức vật lí'], ['Tn', 'Tìm hiểu thế giới tự nhiên dưới góc độ vật lí'], ['Vk', 'Vận dụng kiến thức, kĩ năng đã học']],
  'Hóa học': [['Nt', 'Nhận thức hóa học'], ['Tn', 'Tìm hiểu thế giới tự nhiên dưới góc độ hóa học'], ['Vk', 'Vận dụng kiến thức, kĩ năng đã học']],
  'Sinh học': [['Nt', 'Nhận thức sinh học'], ['Tn', 'Tìm hiểu thế giới sống'], ['Vk', 'Vận dụng kiến thức, kĩ năng']],
  'Khoa học tự nhiên': [['Nt', 'Nhận thức khoa học tự nhiên'], ['Tn', 'Tìm hiểu tự nhiên'], ['Vk', 'Vận dụng kiến thức, kĩ năng đã học']],
  'Lịch sử và Địa lí': [['Tn', 'Tìm hiểu lịch sử, địa lí'], ['Nt', 'Nhận thức lịch sử, địa lí'], ['Vk', 'Vận dụng kiến thức, kĩ năng đã học']],
  'Lịch sử': [['Tn', 'Tìm hiểu lịch sử'], ['Nt', 'Nhận thức và tư duy lịch sử'], ['Vk', 'Vận dụng kiến thức, kĩ năng đã học']],
  'Địa lí': [['Nt', 'Nhận thức khoa học địa lí'], ['Tn', 'Tìm hiểu địa lí'], ['Vk', 'Vận dụng kiến thức, kĩ năng đã học']],
  'Giáo dục công dân': [['Hv', 'Điều chỉnh hành vi'], ['Bt', 'Phát triển bản thân'], ['Kx', 'Tìm hiểu và tham gia hoạt động kinh tế – xã hội']],
  'Giáo dục kinh tế và pháp luật': [['Hv', 'Điều chỉnh hành vi'], ['Bt', 'Phát triển bản thân'], ['Kx', 'Tìm hiểu và tham gia hoạt động kinh tế – xã hội']],
  'Tin học': [['Na', 'Sử dụng và quản lí các phương tiện công nghệ thông tin và truyền thông'], ['Nc', 'Giải quyết vấn đề với sự hỗ trợ của công nghệ thông tin và truyền thông'], ['Nd', 'Ứng dụng công nghệ thông tin và truyền thông trong học và tự học']],
  'Công nghệ': [['Nt', 'Nhận thức công nghệ'], ['Sd', 'Sử dụng công nghệ'], ['Dg', 'Đánh giá công nghệ']],
};
NANG_LUC['Công nghệ trồng trọt'] = NANG_LUC['Công nghệ'];

const MON_LOP = {
  6: ['Toán', 'Ngữ văn', 'Tiếng Anh', 'Khoa học tự nhiên', 'Lịch sử và Địa lí', 'Giáo dục công dân', 'Tin học', 'Công nghệ'],
  10: ['Toán', 'Ngữ văn', 'Tiếng Anh', 'Vật lí', 'Hóa học', 'Sinh học', 'Lịch sử', 'Địa lí', 'Giáo dục kinh tế và pháp luật', 'Tin học', 'Công nghệ', 'Công nghệ trồng trọt'],
};

/* Cấu trúc đề. Số câu theo mức Biết, Hiểu, Vận dụng, Vận dụng cao; riêng Đúng – Sai đếm theo ý. */
const CAU_TRUC = {
  toan90: { ten: 'Toán, 90 phút: 3 – 3 – 1 – 3', I: [8, 4, 0, 0], II: [7, 5, 0, 0], III: [0, 2, 0, 0], TL: [0, 0, 4, 2], p: { TL: .5 }, mt: [37.5, 32.5, 30], tg: 90 },
  mon45: { ten: 'Bốn dạng theo mẫu 7991: 3 – 2 – 2 – 3', I: [8, 4, 0, 0], II: [4, 2, 2, 0], III: [2, 1, 1, 0], TL: [0, 1, 1, 1], p: { TL: 1 }, mt: [40, 30, 30], tg: 45 },
  khongtln: { ten: 'Không có trả lời ngắn: 3 – 4 – 3', I: [8, 4, 0, 0], II: [8, 4, 4, 0], III: [0, 0, 0, 0], TL: [0, 1, 1, 1], p: { TL: 1 }, mt: [40, 30, 30], tg: 45 },
  sinh45: { ten: 'Sinh học theo mẫu của trường: 4,5 – 2 – 0,5 – 3', mon: 'Sinh học', I: [8, 3, 7, 0], II: [4, 4, 0, 0], III: [0, 1, 1, 0], TL: [1, 1, 1, 0], p: { III: .25, TL: 1 }, mt: [40, 30, 30], tg: 45 },
};
const laSinh = mon => /^sinh học/i.test(mon);

/* Chia 10 điểm cho số câu tự đặt: các câu cùng dạng bằng điểm nhau. Tính theo đơn vị 0,05 điểm để cộng đúng tuyệt đối.
   Trả về null khi không chia được. tl: điểm từng câu tự luận khi buộc phải lệch nhau. */
const MUC_DIEM = { /* [điểm một câu, độ kém ưu tiên] */
  I: [[5, 0], [10, 2], [4, 4], [8, 5], [15, 6], [20, 6], [6, 8], [25, 9], [40, 9], [50, 9], [100, 9], [200, 9]],
  II: [[20, 0], [40, 5], [16, 6], [12, 9], [8, 9], [100, 9], [200, 9]],
  III: [[10, 0], [5, 1], [20, 3], [15, 4], [8, 6], [4, 7], [25, 9], [40, 9], [50, 9], [100, 9], [200, 9]],
};
function chiaDiem(n) {
  let tot = null; const ds = d => n[d] ? MUC_DIEM[d] : [[0, 0]];
  for (const [a, x] of ds('I')) for (const [b, y] of ds('II')) for (const [c, z] of ds('III')) {
    const con = 200 - a * n.I - b * n.II - c * n.III, k = n.TL; if (con < 0 || !k && con || k && (con % 5 || con < 5 * k)) continue;
    let g = x + y + z, tl = null, t = 0;
    if (k) { const deu = con / 5 % k === 0; t = deu ? con / k : Math.floor(con / 5 / k) * 5; if (!deu) { tl = Array.from({ length: k }, (_, i) => (t + (i >= k - con / 5 % k ? 5 : 0)) / 20); g += 3; } g += Math.abs(t - 20) / 20 + (t < Math.max(a, c) ? 5 : 0) + Math.abs(con - 60) / 40; }
    if (!tot || g < tot.gia) tot = { gia: g, p: { I: (a || 5) / 20, II: (b || 20) / 80, III: (c || 10) / 20, TL: (t || 20) / 20 }, tl };
  }
  return tot;
}
/* Số câu gần nhất chia được điểm gọn, đổi ít nhất có thể. */
function soCauGan(n) {
  for (let k = 1; k <= 12; k++) { let tot = null; for (const d of DANG) for (const h of [-k, k]) { if (!n[d] || n[d] + h < 1) continue; const m = { ...n, [d]: n[d] + h }, r = chiaDiem(m); if (r && r.gia <= 6 && !r.tl && (!tot || r.gia < tot.gia)) tot = { gia: r.gia, d, so: n[d] + h, n: m }; } if (tot) return tot; }
  return null;
}
/* Chia mức cho số câu tự đặt, bám tỉ lệ Biết – Hiểu – Vận dụng đã chọn. */
function khungTuDat({ n, mt }) {
  const r = chiaDiem(n); if (!r) return null;
  const thich = { I: [0, .1, .9], II: [0, .05, .15], III: [.5, 0, .1], TL: [3, .25, 0] }, Q = [];
  for (const d of DANG) for (let i = 0; i < n[d] * (d === 'II' ? 4 : 1); i++) Q.push({ d, p: d === 'TL' && r.tl ? r.tl[i] : r.p[d], m: d === 'TL' ? 3 : d === 'I' ? 1 + (i % 3 === 2) : [1, 1, 2, 3][i % 4] });
  const gia = () => { const t = [0, 0, 0]; let g = 0; for (const x of Q) { t[x.m - 1] += x.p; g += thich[x.d][x.m - 1]; } return g + t.reduce((s, v, i) => s + Math.abs(v - mt[i] / 10) * 10, 0); };
  for (let nay = gia(), vong = 0; vong < 200; vong++) { let tot = nay - 1e-6, lam = null; for (const x of Q) { const cu = x.m; for (const m of [1, 2, 3]) if (m !== cu) { x.m = m; const g = gia(); if (g < tot) { tot = g; lam = [x, m]; } } x.m = cu; } if (!lam) break; lam[0].m = lam[1]; nay = tot; }
  const c = { ten: 'Tự đặt số câu', p: r.p, mt: [...mt], tl: r.tl, tuy: { n: { ...n }, mt: [...mt] } };
  for (const d of DANG) c[d] = [1, 2, 3, 0].map(m => Q.filter(x => x.d === d && x.m === m).length);
  if (c.TL[2] > 1) { const k = Math.max(1, Math.round(c.TL[2] / 3)); c.TL[2] -= k; c.TL[3] = k; }
  return c;
}

let _id = 0;
const maMoi = () => 'x' + (++_id).toString(36) + Math.random().toString(36).slice(2, 6);
const tron = x => Math.round(x * 1e4) / 1e4;
const vn = (x, le) => { const s = String(+tron(x).toPrecision(6)).replace('.', ','); return le && !s.includes(',') ? s + ',0' : s; };
const cong = (a, f = x => x) => tron(a.reduce((t, x) => t + f(x), 0));

function kieuMon(mon) { return /ngữ văn/i.test(mon) ? 'van' : /tiếng (anh|pháp|trung|nhật|đức|hàn|nga)|ngoại ngữ/i.test(mon) ? 'nn' : 'bon'; }
function deTrang(mon = 'Toán', lop = '10') {
  const k = kieuMon(mon), nl = NANG_LUC[mon] || (k === 'nn' ? NANG_LUC['Tiếng Anh'] : [['N1', 'Năng lực 1'], ['N2', 'Năng lực 2'], ['N3', 'Năng lực 3']]);
  return {
    v: 1, kieu: k, truong: laSinh(mon) ? 'PHÂN HIỆU 2 TRƯỜNG THIẾU SINH QUÂN MIỀN TRUNG' : 'PHÂN HIỆU 2 - TRƯỜNG TSQ MIỀN TRUNG', khoa: mon === 'Toán' || laSinh(mon) ? 'KHOA KHOA HỌC TỰ NHIÊN' : 'KHOA ............',
    mon, lop: String(lop), ky: 'Cuối học kì I', nam: '2026 – 2027', tg: mon === 'Toán' || k === 'van' ? 90 : k === 'nn' ? 60 : 45,
    nl: nl.map(([ma, ten]) => ({ ma, ten })), diem: { I: .25, II: .25, III: .5, TL: mon === 'Toán' ? .5 : 1 },
    mt: k === 'van' ? [25, 35, 40] : mon === 'Toán' ? [37.5, 32.5, 30] : [40, 30, 30],
    cd: [], q: [],
  };
}
const donVi = S => S.cd.flatMap(c => c.dv);
const taoDV = (ten = '', tiet = 1, yc = ['', '', '']) => ({ id: maMoi(), ten, tiet, yc: [...yc] });
const themCau = (S, d, dv, nl, m, p, g) => { const c = { id: maMoi(), d, dv, nl, m, p: p ?? S.diem[d] }; if (g) c.g = g; S.q.push(c); return c; };

/* Năng lực gợi ý khi thêm câu ở một mức. Người dùng đổi lại nếu câu đo năng lực khác. */
function nlGoiY(S, m, k = 0, dv) {
  const rieng = donVi(S).find(x => x.id === dv)?.nl?.[Math.min(m, 3) - 1]; if (rieng != null && rieng < S.nl.length) return rieng;
  const n = S.nl.length - 1;
  if (S.kieu !== 'bon' || n < 1) return 0;
  const chon = m === 1 ? [0] : m === 2 ? [0, 1] : S.mon === 'Toán' ? [1, 2] : [n];
  return Math.min(chon[k % chon.length], n);
}
/* Điểm nên có của từng đơn vị, chia theo số tiết. */
function dinhMuc(S) {
  if (S.kieu !== 'bon') return new Map(donVi(S).map(x => [x.id, diemDV(S, x.id)])); /* Ngữ văn, Ngoại ngữ chia theo phần, không theo số tiết */
  const u = donVi(S), t = cong(u, x => +x.tiet || 0);
  return new Map(u.map(x => [x.id, t ? (+x.tiet || 0) / t * 10 : 0]));
}
const diemDV = (S, id) => cong(S.q.filter(x => x.dv === id), x => x.p);

/* m: một mức hoặc danh sách mức (câu Đúng – Sai có bốn ý khác mức). */
function chonDV(S, m, p) {
  const dm = dinhMuc(S);
  let tot = null, cao = -1e9;
  for (const x of donVi(S)) {
    const nghi = S.kieu === 'bon' && !(x.tiet > 0) ? 100 : 0; /* bài 0 tiết: không thi */
    const coYC = x.yc.some(Boolean), phat = coYC ? [...new Set([m].flat())].filter(k => !x.yc[Math.min(k, 3) - 1]).length * 6 : 0;
    const d = dm.get(x.id) - diemDV(S, x.id) - phat - nghi - (p > dm.get(x.id) - diemDV(S, x.id) + .5 ? .4 : 0);
    if (d > cao + 1e-9) { cao = d; tot = x; }
  }
  return tot;
}
function themNhomDS(S, dv, muc = [1, 1, 2, 3], nl) {
  const g = maMoi();
  muc.forEach((m, i) => themCau(S, 'II', dv, nl ?? nlGoiY(S, m, i, dv), m, null, g));
}
/* Tự phân bổ: câu nhiều điểm xếp trước, luôn đưa vào đơn vị đang thiếu điểm nhất. */
const demCau = S => Object.fromEntries(DANG.map(d => [d, [1, 2, 3, 4].map(m => S.q.filter(x => x.d === d && x.m === m).length)]));
function tuPhanBo(S, khoa) {
  if (S.kieu !== 'bon') { S.q = []; mauRieng(S); return; }
  const c = typeof khoa === 'string' ? CAU_TRUC[khoa] : khoa || demCau(S); /* không nêu cấu trúc: giữ số câu đang có, chỉ chia lại */
  S.q = [];
  if (khoa) { S.diem = { I: .25, II: .25, III: .5, TL: 1, ...c.p }; S.mt = [...c.mt]; S.ct = c.tuy ? 'tu' : khoa; S.tuy = c.tuy; }
  if (!donVi(S).length) return;
  const viec = [], ds = [1, 2, 3, 4].flatMap(m => Array(c.II[m - 1]).fill(m)), G = ds.length / 4;
  for (let j = 0; j < G; j++) viec.push({ d: 'II', p: 1, m: 2, muc: [0, 1, 2, 3].map(i => ds[j + i * G]) });
  for (const d of ['TL', 'III', 'I']) [4, 3, 2, 1].forEach(m => { for (let i = 0; i < c[d][m - 1]; i++) viec.push({ d, p: S.diem[d], m }); });
  if (c.tl) viec.filter(v => v.d === 'TL').sort((a, b) => a.m - b.m).forEach((v, i) => { v.p = c.tl[i]; });
  viec.sort((a, b) => b.p - a.p || b.m - a.m);
  const dem = {};
  for (const v of viec) {
    const u = chonDV(S, v.muc || v.m, v.p);
    if (v.d === 'II') themNhomDS(S, u.id, v.muc);
    else themCau(S, v.d, u.id, nlGoiY(S, v.m, dem[v.m] = (dem[v.m] ?? -1) + 1, u.id), v.m, v.p);
  }
  S.kh = demCau(S);
}
/* Ngữ văn: đọc 4 điểm, viết 6 điểm. Ngoại ngữ: bốn phần, mỗi phần 2,5 điểm. */
function mauRieng(S) {
  const u = donVi(S); if (!u.length) return;
  const o = i => u[Math.min(i, u.length - 1)].id, n = i => Math.min(i, S.nl.length - 1);
  if (S.kieu === 'van') {
    [[1, .5], [1, .5], [2, 1], [2, 1], [3, 1]].forEach(([m, p]) => themCau(S, 'TL', o(0), n(0), m, p));
    [[1, [.5, .5, 1]], [2, [1, 1, 2]]].forEach(([i, p]) => { const g = maMoi(); p.forEach((x, j) => themCau(S, 'TL', o(i), n(1), j + 1, x, g)); });
  } else {
    [[8, 2, 0], [6, 4, 0], [2, 3, 5]].forEach((c, i) => c.forEach((k, m) => { for (let j = 0; j < k; j++) themCau(S, 'I', o(i), n(i), m + 1, .25); }));
    [2, 2, 3, 3].forEach((m, i) => themCau(S, 'TL', o(3), n(3), m, i < 2 ? .5 : .75));
  }
}

/* Dựng một đề từ mẫu có sẵn trong mau.js. */
function tuMau(m) {
  const S = deTrang(m.mon, m.lop); S.tg = m.tg; S.mt = [...m.mt];
  for (const c of m.cd) S.cd.push({ ten: c.ten, dv: c.dv.map(v => taoDV(v.ten, v.tiet, v.yc)) });
  if (S.kieu !== 'bon') { mauRieng(S); return S; }
  if (m.mon === 'Toán') { S.tg = 90; tuPhanBo(S, 'toan90'); return S; }
  S.diem.TL = m.tl;
  const goc = m.cd.flatMap(c => c.dv);
  donVi(S).forEach((u, i) => DANG.forEach((d, j) => {
    const dem = goc[i].c[['nlc', 'ds', 'tln', 'tl'][j]], nl = [0, 1, 2].map(k => Math.max(0, S.nl.findIndex(n => n.ma === goc[i].nl[k]))), ds = dem.flatMap((n, k) => Array(n).fill(k));
    if (d === 'II') { for (let a = 0; a < ds.length; a += 4) { const g = maMoi(); ds.slice(a, a + 4).forEach(k => themCau(S, 'II', u.id, nl[k], k + 1, null, g)); } }
    else ds.forEach(k => themCau(S, d, u.id, nl[k], k + 1));
  }));
  const cuoi = S.q.filter(x => x.d === 'TL' && x.m === 3).at(-1); if (cuoi) cuoi.m = 4;
  return S;
}

/* Danh mục bài của một môn, một lớp, dạng [chủ đề, bài, số tiết, có trong mẫu, Biết, Hiểu, Vận dụng, năng lực]. */
const khoaMon = (mon, lop) => `${mon} ${lop}`;
function danhMuc(mon, lop) {
  if (laAnh(mon, lop)) return []; /* Tiếng Anh chia theo phần, xem tieng-anh.js */
  const k = khoaMon(mon, lop), m = MAU_MON[k];
  return THU_VIEN[k]?.ds || (m ? m.cd.flatMap(c => c.dv.map(v => [c.ten, v.ten, v.tiet, 1, ...v.yc])) : []);
}
function themBai(S, r) {
  let c = S.cd.find(x => x.ten === r[0]); if (!c) S.cd.push(c = { ten: r[0], dv: [] });
  const u = taoDV(r[1], r[2], r.slice(4, 7)); if (r[7]) u.nl = [...r[7]]; c.dv.push(u); return u;
}
/* Mở mẫu của môn. Môn chưa có danh mục thì mở đề trống một bài. */
function moMau(mon, lop) {
  if (laAnh(mon, lop)) return lapAnh(lop, 'Cuối học kì I');
  const k = khoaMon(mon, lop), t = THU_VIEN[k];
  if (MAU_MON[k]) return tuMau(MAU_MON[k]);
  const S = deTrang(mon, lop);
  if (!t) { S.cd.push({ ten: '', dv: [taoDV()] }); tuPhanBo(S, 'khongtln'); return S; }
  t.ds.filter(r => r[3]).forEach(r => themBai(S, r));
  if (t.ct) tuPhanBo(S, t.ct); else mauRieng(S);
  S.tg = t.tg; return S;
}

const LA_MA = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
/* Các phần của đề, theo thứ tự in: [số La Mã, tên phần, dạng câu hoặc thứ tự kĩ năng]. Chỉ đếm phần có câu. */
function phanDe(S) {
  const a = S.kieu === 'bon' ? DANG.filter(d => S.q.some(x => x.d === d)).map(d => [TEN_DANG[d], d]) : S.nl.map((n, i) => [n.ten.replace(/^năng lực\s+/i, '').replace(/^./, c => c.toLocaleUpperCase('vi')), i]).filter(x => S.q.some(q => q.nl === x[1]));
  return a.map(([ten, k], i) => [LA_MA[i] || String(i + 1), ten, k]);
}
/* Đọc mã câu thành lời: II.1a là Phần II, câu 1, ý a. */
const docMa = m => { const k = /^(TL|[IVX]+)\.?(\d+)([a-h]?)$/.exec(m); return !k ? m : `${k[1] === 'TL' ? 'Tự luận' : 'Phần ' + k[1]}, câu ${k[2]}${k[3] ? ', ý ' + k[3] : ''}`; };
/* Mã câu: phần (số La Mã), số câu trong phần, ý. Môn Sinh học ghi câu tự luận là TL1, TL2 theo mẫu của trường.
   lien = true: mã đánh số liền qua các dạng, để skill so-tay-giao-vien đọc được. */
function danhMa(S, lien) {
  const vt = new Map(donVi(S).map((x, i) => [x.id, i])), ma = new Map(), goc = new Map(S.q.map((x, i) => [x.id, i]));
  const nhom = new Map();
  for (const x of S.q) { const k = x.g || x.id; (nhom.get(k) || nhom.set(k, []).get(k)).push(x); }
  const ds = [...nhom.values()], so = a => S.kieu === 'bon'
    ? [DANG.indexOf(a[0].d), vt.get(a[0].dv), a[0].d === 'II' ? 0 : a[0].m, a[0].d === 'II' ? 0 : a[0].nl, goc.get(a[0].id)]
    : [a[0].nl, vt.get(a[0].dv), DANG.indexOf(a[0].d), a[0].g ? 9 : a[0].m, goc.get(a[0].id)];
  ds.sort((a, b) => { const x = so(a), y = so(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; });
  if (!lien) {
    const ph = new Map(phanDe(S).map(x => [x[2], x[0]])), so2 = {};
    ds.forEach(a => { const k = S.kieu === 'bon' ? a[0].d : a[0].nl, n = so2[k] = (so2[k] || 0) + 1; a.forEach((x, j) => ma.set(x.id, k === 'TL' && laSinh(S.mon) ? `TL${n}` : `${ph.get(k)}.${n}${k === 'II' ? 'abcdefgh'[j] : ''}`)); });
    return ma;
  }
  ds.forEach((a, i) => a.forEach((x, j) => ma.set(x.id, S.kieu !== 'bon' ? `Câu ${i + 1}` : x.d === 'TL' ? `TL${i + 1}` : `${x.d}.${i + 1}${x.d === 'II' ? 'abcdefgh'[j] : ''}`)));
  return ma;
}

/* Đổi sang tệp dữ liệu mà skill so-tay-giao-vien đọc được (lệnh ma-tran). */
function sangSkill(S) {
  const ma = danhMa(S, true), maIn = danhMa(S), tt = { NB: 0, TH: 1, VD: 2 };
  const so = x => { const k = /(\d+)(\w?)/.exec(ma.get(x.id)); return [+k[1], k[2]]; };
  const d = {
    truong: S.truong, khoa: S.khoa, mon: S.mon, lop: S.lop, ky: S.ky, nam_hoc: S.nam, thoi_gian: S.tg, nang_luc: S.nl.map(x => ({ ma: x.ma, ten: x.ten })),
    chu_de: S.cd.map(c => ({
      ten: c.ten, don_vi: c.dv.map(v => ({
        ten: v.ten, so_tiet: v.tiet, ...(v.nl ? { nl_goi_y: v.nl } : {}), ...(v.nen ? { lech_goi_y: v.nen } : {}), ...(v.mau ? { phan: v.mau } : {}), yccd: Object.fromEntries(Object.entries(tt).map(([k, i]) => [k, (v.yc[i] || '').split('\n').map(x => x.trim()).filter(Boolean)])),
        cau: S.q.filter(x => x.dv === v.id).sort((a, b) => { const x = so(a), y = so(b); return x[0] - y[0] || (x[1] < y[1] ? -1 : 1); }).map(x => ({ ma: ma.get(x.id), in: maIn.get(x.id), nl: S.nl[x.nl].ma, muc: x.m, diem: x.p, dang: x.d, ...(x.ghim ? { ghim: 1 } : {}) })),
      })),
    })),
  };
  d.phan_de = phanDe(S).map(([so, ten]) => ({ so, ten }));
  if (S.thoidiem) d.thoi_diem = S.thoidiem;
  d.cong_cu = { kieu: S.kieu, diem: S.diem, muc_tieu: S.mt, cau_truc: S.ct || '', ke_hoach: S.kh, tu_dat: S.tuy, tiet_dung: S.tietDung, phut: S.phut, khung_anh: S.khungA, unit: S.unit }; /* phần riêng của công cụ, skill bỏ qua */
  if (S.kieu !== 'bon') {
    d.bang_3 = false;
    const tl = cong(S.q.filter(x => x.d === 'TL'), x => x.p) * 10, tn = cong(S.q.filter(x => x.d !== 'TL'), x => x.p) * 10;
    d.hinh_thuc = [tn && tl ? `Hình thức: Trắc nghiệm + Tự luận (${vn(tn)}% Trắc nghiệm – ${vn(tl)}% Tự luận)` : `Hình thức: ${tl ? 'Tự luận' : 'Trắc nghiệm'} 100%`];
    if (S.phut) { d.phut = 1; d.hinh_thuc.push('Tỉ lệ các kĩ năng: ' + S.nl.map((n, i) => [n.ten, cong(S.q.filter(x => x.nl === i), x => x.p)]).filter(x => x[1]).map(([t, p]) => `${t} ${vn(p * 10)}%`).join(', '), `Phạm vi: ${S.unit.map(n => `Unit ${n} (${ANH_UNIT[S.lop][n - 1][0]})`).join(', ')}`); }
  }
  return d;
}
function tuSkill(d) {
  const S = deTrang(d.mon, d.lop), nhomDS = {}, nhomCau = {};
  Object.assign(S, { truong: d.truong ?? S.truong, khoa: d.khoa ?? S.khoa, ky: d.ky, nam: d.nam_hoc, tg: d.thoi_gian, nl: d.nang_luc.map(x => ({ ...x })), kieu: d.bang_3 === false ? (S.kieu === 'bon' ? 'nn' : S.kieu) : 'bon' });
  if (d.thoi_diem) S.thoidiem = d.thoi_diem;
  const cc = d.cong_cu; if (cc) Object.assign(S, { kieu: cc.kieu, diem: { ...cc.diem }, mt: [...cc.muc_tieu], ct: cc.cau_truc, kh: cc.ke_hoach, tuy: cc.tu_dat, tietDung: cc.tiet_dung, phut: cc.phut, khungA: cc.khung_anh, unit: cc.unit });
  const ds = y => Array.isArray(y) ? y.join('\n') : y || '';
  for (const c of d.chu_de) {
    const o = { ten: c.ten, dv: [] }; S.cd.push(o);
    for (const v of c.don_vi) {
      const y = v.yccd || {}, u = taoDV(v.ten, v.so_tiet ?? 1, [ds(y.NB), ds(y.TH), ds(y.VD)]); if (v.nl_goi_y) u.nl = v.nl_goi_y; if (v.lech_goi_y) u.nen = v.lech_goi_y; if (v.phan) u.mau = v.phan; o.dv.push(u);
      for (const x of v.cau || []) {
        const k = /^(III|II|I)\.(\d+)|^(TL)(\d+)/.exec(x.ma), dg = x.dang || (k ? k[1] || k[3] : 'TL'), i = Math.max(0, S.nl.findIndex(n => n.ma === x.nl));
        let g; if (dg === 'II') g = nhomDS[/\d+/.exec(x.ma)[0]] ??= maMoi(); else if (S.kieu !== 'bon') g = nhomCau[x.ma] ??= maMoi();
        const c = themCau(S, dg, u.id, i, x.muc, x.diem, g); if (x.ghim) c.ghim = 1;
      }
    }
  }
  return S;
}

/* Kiểm tra: cùng các phép kiểm của skill, thêm đối chiếu số tiết và tỉ lệ mức độ. */
function kiemTra(S) {
  const loi = [], nhac = [], tong = cong(S.q, x => x.p), ma = danhMa(S);
  if (!donVi(S).length) loi.push({ t: 'Chưa có bài nào.' });
  if (tong !== 10) loi.push({ t: `Tổng đang là ${vn(tong)} điểm, cần 10 điểm.` });
  for (const v of donVi(S)) {
    const ten = v.ten || 'Bài chưa đặt tên';
    if (!v.ten.trim()) loi.push({ t: 'Có một bài chưa đặt tên.', dv: v.id });
    for (const k of ['NB', 'TH', 'VD']) if (S.q.some(x => x.dv === v.id && COT_MUC[x.m] === k) && !(v.yc[{ NB: 0, TH: 1, VD: 2 }[k]] || '').trim())
      loi.push({ t: `${ten}: có câu mức ${TEN3[k]} nhưng chưa ghi yêu cầu cần đạt mức đó.`, dv: v.id, yc: 1 });
  }
  const g = {};
  S.q.filter(x => x.d === 'II' && S.kieu === 'bon').forEach(x => (g[x.g] ??= []).push(x));
  Object.values(g).forEach(a => { if (a.length !== 4) loi.push({ t: `Câu Đúng – Sai ${/\d+/.exec(ma.get(a[0].id))[0]} có ${a.length} ý, cần 4 ý.` }); });
  const dm = dinhMuc(S);
  for (const v of donVi(S)) { if (lechTiet(S, v, dm)) nhac.push({ t: `${v.ten || 'Bài chưa đặt tên'}: ${vn(diemDV(S, v.id))} điểm, theo số tiết nên khoảng ${vn(Math.round(dm.get(v.id) * 4) / 4)}.`, dv: v.id }); }
  const m = tiLe(S);
  ['Biết', 'Hiểu', 'Vận dụng'].forEach((t, i) => { if (Math.abs(m[i] * 10 - S.mt[i]) > 2.5) nhac.push({ t: `${t} đang ${vn(m[i] * 10)}%, mục tiêu ${vn(S.mt[i])}%.` }); });
  return { loi, nhac, tong };
}
/* Lệch số tiết: thiếu quá nửa điểm, hoặc thừa quá nửa điểm mà không phải do một câu lẻ nhiều điểm. */
/* nen: độ lệch còn lại ngay sau khi công cụ gợi ý (câu không chia nhỏ hơn được), không nhắc lại. */
function lechTiet(S, v, dm = dinhMuc(S)) {
  const l = tron(diemDV(S, v.id) - dm.get(v.id)); if (Math.abs(l) <= .5 + 1e-9 || v.nen && l * v.nen > 0 && Math.abs(l) <= Math.abs(v.nen) + .25) return 0;
  return l > 0 && new Set(S.q.filter(x => x.dv === v.id).map(x => x.g || x.id)).size < 2 ? 0 : l;
}
const tiLe = S => ['NB', 'TH', 'VD'].map(k => cong(S.q.filter(x => COT_MUC[x.m] === k), x => x.p));

/* ---------- Dựng hồ sơ: một danh sách khối, dùng chung cho xem trước, PDF và Word ---------- */
const RONG = 16838 - 851 * 2;
const dangCau = q => q.dang || (/^(III|II|I)\./.exec(q.ma)?.[1] ?? 'TL');
/* Mã câu trong ô: I.1, II.3a, IV.2; ba câu liền nhau trở lên ghi I.1-3 nếu vừa bề ngang của ô (rong, tính theo pt). */
const beMa = s => cong([...s], c => c === 'I' || c === '-' ? .334 : c === 'V' ? .723 : c === '.' ? .25 : .5) * 9;
function gonMa(qs, rong = 99) {
  const a = [...new Set(qs.map(q => q.in || q.ma))].map(m => /^(.*?)(\d+)([a-h]?)$/.exec(m)).sort((x, y) => x[1] === y[1] ? x[2] - y[2] || (x[3] < y[3] ? -1 : 1) : 0), ra = [];
  for (let i = 0; i < a.length;) {
    let j = i; while (!a[j][3] && a[j + 1] && a[j + 1][1] === a[i][1] && !a[j + 1][3] && +a[j + 1][2] === +a[j][2] + 1) j++;
    const s = `${a[i][0]}-${a[j][2]}`; if (j - i > 1 && beMa(s) <= rong) ra.push(s); else for (let k = i; k <= j; k++) ra.push(a[k][0]); i = j + 1;
  }
  return ra;
}
/* Làm tròn các phần mà tổng vẫn đúng bằng t. */
function chiaTron(a, t) { const s = a.map(x => Math.floor(x + 1e-9)); a.map((x, i) => [x - s[i], i]).sort((p, q) => q[0] - p[0]).slice(0, Math.round(t - cong(s))).forEach(([, i]) => { s[i]++; }); return s; }
function dungHoSo(d) {
  const K = [], nl = d.nang_luc, ds = d.chu_de.flatMap(c => c.don_vi.flatMap(v => v.cau)), b3 = d.bang_3 !== false;
  const dang = ma => dangCau({ ma });
  const r1 = (s, o = {}) => [{ s, ...o }];
  const doan = (runs, o = {}) => K.push({ k: 'p', runs, ...o });
  const o = (nd, w, x = {}) => ({ dong: (Array.isArray(nd) ? nd : String(nd).split('\n').map(s => r1(s, { b: x.b }))), w, ...x });
  const tong = cong(ds, q => q.diem), mon = d.mon, lop = String(d.lop), ky = d.ky, nam = d.nam_hoc, HOA = s => s.toLocaleUpperCase('vi');
  const c2 = [Math.floor(RONG / 2), RONG - Math.floor(RONG / 2)];
  K.push({ k: 'dau', w: c2, o: [[r1(d.truong), r1(d.khoa, { b: 1, u: 1 })], [r1('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', { b: 1 }), r1('Độc lập - Tự do - Hạnh phúc', { b: 1, u: 1 })]] });
  doan(r1(`MA TRẬN ĐỀ KIỂM TRA ${HOA(ky)} NĂM HỌC ${nam}`, { b: 1 }), { jc: 'center', truoc: 200 });
  doan(r1(`MÔN ${HOA(mon)} LỚP ${lop}`, { b: 1 }), { jc: 'center', sau: 100 });
  const J = (s, b) => doan(r1(s, { b }), { jc: 'both' });
  if (laSinh(mon)) return hoSoSinh({ d, K, ds, doan, r1, o, tong });
  const kt = ky[0].toLowerCase() + ky.slice(1), md = kt.startsWith('cuối ') ? 'kết thúc chương trình ' + kt.slice(5) : kt;
  J('I. MỤC TIÊU', 1); J('1. Năng lực', 1);
  J(`Kiểm tra các năng lực đặc thù môn ${mon} được hình thành trong quá trình học tập đến thời điểm ${d.thoi_diem || md} môn ${mon} lớp ${lop}. (Có ma trận và bảng đặc tả kèm theo)`);
  J('2. Phẩm chất', 1);
  J('+ Chăm chỉ, cẩn thận: Hoàn thành nhiệm vụ học tập mà giáo viên đưa ra. Có ý thức tìm tòi, khám phá và vận dụng sáng tạo kiến thức để giải quyết vấn đề thực tiễn.');
  J('+ Trung thực: Tự giác làm bài.'); J('+ Trách nhiệm: Có trách nhiệm khi thực hiện nhiệm vụ được giao.');
  J('II. HÌNH THỨC VÀ TỈ LỆ CÁC MỨC ĐỘ TƯ DUY', 1);
  const diem = f => cong(ds.filter(f), q => q.diem), theo = Object.keys(TEN3).map(m => [m, diem(q => COT_MUC[q.muc] === m)]);
  if (d.hinh_thuc) d.hinh_thuc.forEach(x => J('- ' + x));
  else {
    const tl = diem(q => dang(q.ma) === 'TL'), tn = tron(tong - tl), ph = [tn && `${vn(tn * 10)}% Trắc nghiệm`, tl && `${vn(tl * 10)}% Tự luận`].filter(Boolean);
    J(`- Hình thức: ${ph.map(x => x.split('% ')[1]).join(' + ')} (${ph.join(' – ')})`);
  }
  J('- Tỉ lệ các mức độ nhận thức: ' + theo.map(([m, x]) => `${TEN3[m]} ${vn(x * 10)}% (${vn(x, 1)}đ)`).join(' + '));
  const hai = n => String(n).padStart(2, '0');
  const LM = k => { const q = ds.find(x => dangCau(x) === k); return /^[IVX]+(?=\.)/.exec(q?.in || '')?.[0] || (k === 'TL' ? 'IV' : k); };
  if (b3) for (const [k, ten] of [['I', 'trắc nghiệm nhiều phương án lựa chọn'], ['II', 'trắc nghiệm Đúng/Sai'], ['III', 'trắc nghiệm trả lời ngắn'], ['TL', '']]) {
    const q = ds.filter(x => dang(x.ma) === k); if (!q.length) continue;
    const dv = k === 'II' ? 'ý ' : k === 'I' ? '' : 'câu ', p = cong(q, x => x.diem);
    const ct = Object.keys(TEN3).map(m => [q.filter(x => COT_MUC[x.muc] === m).length, m]).filter(x => x[0]).map(([n, m]) => `${n} ${dv}${TEN3[m]}`).join(', ');
    if (k === 'TL') { const moi = [...new Set(q.map(x => x.diem))]; J(`- Phần ${LM(k)}: ${hai(q.length)} câu tự luận (${vn(p, 1)} điểm: ${ct}${moi.length === 1 ? `, mỗi câu ${vn(moi[0], 1)} điểm` : ''})`); }
    else J(`- Phần ${LM(k)}: ${k === 'II' ? `${hai(new Set(q.map(x => /\d+/.exec(x.ma)[0])).size)} câu / ${q.length} ý` : `${hai(q.length)} câu`} ${ten} (${vn(p, 1)} điểm: ${ct})`);
  }
  const sz = 18, A = { giua: 1, b: 1, sz }, G = { giua: 1, sz }, XAM = 'E0E0E0', Đ = [['I', 'Nhiều lựa chọn'], ['II', '“Đúng - Sai”'], ['III', 'Trả lời ngắn'], ['TL', ' ']], M = ['NB', 'TH', 'VD'];
  const cot = Đ.flatMap(([k]) => M.map(m => [k, m])), loc = (qs, [k, m]) => qs.filter(q => dangCau(q) === k && COT_MUC[q.muc] === m), mucCua = (qs, m) => qs.filter(q => COT_MUC[q.muc] === m), P = qs => cong(qs, q => q.diem), P0 = (qs, f) => qs.length ? f(P(qs)) : ' ';
  /* Ngữ văn, Ngoại ngữ: một câu có thể tách nhiều mức, chỉ đếm một lần ở mỗi ô */
  const dem = qs => b3 ? qs.length : new Set(qs.map(q => q.ma)).size, so = n => n ? String(n) : ' ';
  const pt = x => vn(Math.round(x * 100) / 10) , hang = (dau, ...o) => ({ ...(dau ? { dau: 1 } : {}), o });
  const td = (s, ngat, sau = 80) => doan(r1(s, { b: 1 }), { jc: 'center', sau, giu: 1, ngat });
  /* bài để 0 tiết và không có câu nào thì không thi, không in */
  const CD = d.chu_de.map(c => ({ ...c, don_vi: c.don_vi.filter(v => v.cau.length || !b3 && !d.phut || +v.so_tiet > 0) })).filter(c => c.don_vi.length);
    const dauDe = (n, ten) => { td(`${n}. ${ten}`, 1, 0); doan(r1(`${ky}, môn ${mon} ${lop}, năm học ${nam}, thời gian làm bài ${d.thoi_gian} phút`), { jc: 'center', sau: 80, giu: 1 }); };

  dauDe(1, 'MA TRẬN ĐỀ KIỂM TRA ĐỊNH KÌ');
  const kc = 690, kt3 = 560, kl = 780, w = [480, 1500, 0]; w[2] = RONG - w[0] - w[1] - 12 * kc - 3 * kt3 - kl;
  const T3 = [o('Biết', kt3, A), o('Hiểu', kt3, A), o('Vận dụng', kt3, A)], muc12 = Đ.flatMap(() => ['Biết', 'Hiểu', 'Vận dụng'].map(x => o(x, kc, A)));
  const dangDau = [hang(1, o('TNKQ', kc * 9, { gop: 9, ...A }), o('Tự luận', kc * 3, { gop: 3, ...A })), hang(1, ...Đ.map(([, x]) => o([r1(x, { i: 1 })], kc * 3, { gop: 3, giua: 1, sz })))];
  const lap = ws => ws.map(x => o(' ', x, { doc: 2 }));
  let r = [hang(1, ...['TT', 'Chủ đề/Chương', 'Nội dung/đơn vị kiến thức'].map((x, i) => o(x, w[i], { doc: 1, ...A })), o('Mức độ đánh giá', kc * 12, { gop: 12, ...A }), o('Tổng', kt3 * 3, { gop: 3, ...A }), o('Tỉ lệ % điểm', kl, A)),
    hang(1, ...lap(w), ...dangDau[0].o, o(' ', kt3 * 3, { gop: 3, doc: 1 }), o(' ', kl, { doc: 1 })),
    hang(1, ...lap(w), ...dangDau[1].o, o(' ', kt3 * 3, { gop: 3, doc: 2 }), o(' ', kl, { doc: 2 })),
    hang(1, ...lap(w), ...muc12, ...T3, o(' ', kl))];
  const oMa = qs => qs.length ? [r1(String(dem(qs)), { b: 1 }), ...gonMa(qs, kc / 20 - 7).map(s => r1(s))] : ' ';
  CD.forEach((c, n) => c.don_vi.forEach((v, i) => r.push(hang(0, o(i ? ' ' : n + 1, w[0], { doc: i ? 2 : 1, ...G }), o(i ? ' ' : c.ten || ' ', w[1], { doc: i ? 2 : 1, ...G }), o(v.ten, w[2], { sz }),
    ...cot.map(k => o(oMa(loc(v.cau, k)), kc, G)), ...M.map(m => o(so(dem(mucCua(v.cau, m))), kt3, G)), o(P(v.cau) ? pt(P(v.cau)) : ' ', kl, G)))));
  const w3 = w[0] + w[1] + w[2], xam = o(' ', kl, { nen: XAM });
  r.push(hang(0, o('Tổng số câu', w3, { gop: 3, ...A }), ...cot.map(k => o(so(dem(loc(ds, k))), kc, A)), ...M.map(m => o(so(dem(mucCua(ds, m))), kt3, A)), xam));
  const cuoi = (ten, f, dau, duoi) => hang(0, dau(ten), ...Đ.map(([k]) => o(P0(ds.filter(q => dangCau(q) === k), f), kc * 3, { gop: 3, ...A })), ...duoi);
  r.push(cuoi('Tổng số điểm', x => vn(x, 1), t => o(t, w3, { gop: 3, ...A }), [...M.map(m => o(vn(P(mucCua(ds, m)), 1), kt3, A)), xam]));
  r.push(cuoi('Tỉ lệ %', pt, t => o(t, w3, { gop: 3, ...A }), [...M.map(m => o(pt(P(mucCua(ds, m))), kt3, A)), xam]));
  K.push({ k: 'bang', hang: r, cot: [...w, ...cot.map(() => kc), kt3, kt3, kt3, kl] });
  const vd = ds.find(q => dangCau(q) === 'II' && q.in && b3) || ds.find(q => q.in), ghiPhan = (d.phan_de || []).map(p => `Phần ${p.so}: ${p.ten.replace(' – ', ' - ')}`).join('; '), chu = [`Số in đậm là số câu, dòng dưới là vị trí câu trong đề, gồm phần, câu${b3 && ds.some(q => dangCau(q) === 'II') ? ', ý' : ''}.`, ghiPhan ? ghiPhan + '.' : '', vd ? `Ví dụ ${vd.in}: ${docMa(vd.in)}.` : '', b3 ? '' : 'Câu chấm theo nhiều mức độ được ghi ở từng mức.', b3 && ds.some(q => dangCau(q) === 'II') ? 'Ở dạng Đúng - Sai, mỗi câu có 4 ý (a, b, c, d) và đếm theo ý.' : ''].filter(Boolean).join(' ');
  doan(r1('Ghi chú: ' + chu, { i: 1, sz: 20 }), { truoc: 60 });

  dauDe(2, 'BẢN ĐẶC TẢ ĐỀ KIỂM TRA ĐỊNH KÌ');
  const ks = 560, u = [480, 1400, 2150, 0]; u[3] = RONG - u[0] - u[1] - u[2] - 12 * ks; const sm = x => ({ ...x, w: x.gop === 9 ? ks * 9 : x.gop === 3 ? ks * 3 : ks });
  r = [hang(1, ...['TT', 'Chủ đề/Chương', 'Nội dung/đơn vị kiến thức', 'Yêu cầu cần đạt'].map((x, i) => o(x, u[i], { doc: 1, ...A })), o('Số câu hỏi ở các mức độ đánh giá', ks * 12, { gop: 12, ...A })),
    ...dangDau.map(h => hang(1, ...lap(u), ...h.o.map(sm))), hang(1, ...lap(u), ...muc12.map(sm))];
  const oNL = qs => qs.length ? [r1(String(dem(qs)), { b: 1 }), ...[...new Set(qs.map(q => q.nl))].map(x => r1(`(${x})`)), ...gonMa(qs, ks / 20 - 7).map(s => r1(s))] : ' ';
  CD.forEach((c, n) => { let dauCD = 1; c.don_vi.forEach(v => {
    const hg = M.filter(m => (v.yccd[m] || []).length || mucCua(v.cau, m).length); if (!hg.length) hg.push('NB');
    hg.forEach((m, i) => {
      const y = v.yccd[m] || [], yc = y.length ? [r1(`- ${TEN3[m]}:`, { b: 1 }), ...y.map(z => r1('+ ' + z.replace(/^[–\-+ ]+/, '')))] : ' ';
      r.push(hang(0, o(dauCD ? n + 1 : ' ', u[0], { doc: dauCD ? 1 : 2, ...G }), o(dauCD ? c.ten || ' ' : ' ', u[1], { doc: dauCD ? 1 : 2, ...A }), o(i ? ' ' : v.ten, u[2], { doc: i ? 2 : 1, sz }), o(yc, u[3], { sz }), ...cot.map(k => o(k[1] === m ? oNL(loc(v.cau, k)) : ' ', ks, G)))); dauCD = 0;
    }); }); });
  const u3 = u[0] + u[1] + u[2], dau4 = t => o(t, u3, { gop: 3, ...A });
  r.push(hang(0, dau4('Tổng số câu'), o(' ', u[3]), ...cot.map(k => o(so(dem(loc(ds, k))), ks, A))));
  for (const [t, f] of [['Tổng số điểm', x => vn(x, 1)], ['Tỉ lệ %', pt]]) r.push(hang(0, dau4(t), o(' ', u[3]), ...Đ.map(([k]) => o(P0(ds.filter(q => dangCau(q) === k), f), ks * 3, { gop: 3, ...A }))));
  K.push({ k: 'bang', hang: r, cot: [...u, ...cot.map(() => ks)] });
  doan(r1('Năng lực: ' + nl.map(n => `${n.ma}: ${n.ten}`).join('; ') + '.', { i: 1, sz: 20 }), { truoc: 60 });

  if (d.phut) { /* Ngoại ngữ: tỉ lệ và thời gian theo kĩ năng */
    dauDe(3, 'MA TRẬN THEO KĨ NĂNG');
    const M4 = [1, 2, 3, 4], k4 = 1150, kn = 700, w4 = RONG - kn - 10 * k4, cap = f => [f('Tỉ lệ (%)'), f('Thời gian (phút)')];
    r = [hang(1, o('TT', kn, { doc: 1, ...A }), o('Kĩ năng', w4, { doc: 1, ...A }), o('Mức độ nhận thức', k4 * 8, { gop: 8, ...A }), o('Tổng', k4 * 2, { gop: 2, doc: 1, ...A })),
      hang(1, ...lap([kn, w4]), ...['Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'].map(x => o(x, k4 * 2, { gop: 2, ...A })), o(' ', k4 * 2, { gop: 2, doc: 2 })),
      hang(1, ...lap([kn, w4]), ...M4.concat(5).flatMap(() => cap(x => o(x, k4, A))))];
    const TM = [0, 0, 0, 0, 0]; let TP = 0;
    d.chu_de.forEach((c, n) => {
      const qs = c.don_vi.flatMap(v => v.cau), ph = M4.map(() => 0);
      c.don_vi.forEach(v => { const p = P(v.cau); if (p) chiaTron(M4.map(m => P(v.cau.filter(q => q.muc === m)) / p * v.so_tiet), +v.so_tiet).forEach((x, i) => { ph[i] += x; }); });
      const tp = cong(ph); ph.forEach((x, i) => { TM[i] += x; }); TP += tp;
      r.push(hang(0, o(n + 1, kn, G), o(c.ten, w4, { sz, b: 1 }), ...M4.flatMap(m => { const p = P(qs.filter(q => q.muc === m)); return [o(p ? pt(p) : ' ', k4, G), o(ph[m - 1] ? vn(ph[m - 1]) : ' ', k4, G)]; }), o(pt(P(qs)), k4, A), o(vn(tp), k4, A)));
    });
    const p4 = M4.map(m => P(ds.filter(q => q.muc === m)));
    r.push(hang(0, o('Tổng', kn + w4, { gop: 2, ...A }), ...M4.flatMap(m => [o(pt(p4[m - 1]), k4, A), o(vn(TM[m - 1]), k4, A)]), o(pt(tong), k4, A), o(vn(TP), k4, A)));
    r.push(hang(0, o('Tỉ lệ (%)', kn + w4, { gop: 2, ...A }), ...M4.map(m => o(pt(p4[m - 1]), k4 * 2, { gop: 2, ...A })), o(pt(tong), k4 * 2, { gop: 2, ...A })));
    r.push(hang(0, o('Tỉ lệ chung (%)', kn + w4, { gop: 2, ...A }), o(pt(p4[0] + p4[1]), k4 * 4, { gop: 4, ...A }), o(pt(p4[2] + p4[3]), k4 * 4, { gop: 4, ...A }), o(pt(tong), k4 * 2, { gop: 2, ...A })));
    K.push({ k: 'bang', hang: r, cot: [kn, w4, ...Array(10).fill(k4)] });
  }
  return K;
}
/* Môn Sinh học: hồ sơ theo mẫu của khoa. Chín cột mức độ chia theo ba năng lực, ô ghi mã lệnh hỏi. */
function hoSoSinh({ d, K, ds, doan, r1, o, tong }) {
  const HOA = s => s.toLocaleUpperCase('vi'), nl = d.nang_luc, M = ['NB', 'TH', 'VD'], TEN = { NB: 'Nhận biết', TH: 'Thông hiểu', VD: 'Vận dụng' }, P = qs => cong(qs, q => q.diem);
  K.length = 1; /* giữ phần tên trường, quốc hiệu */
  const dam = (s, x) => doan(r1(s, { b: 1 }), { jc: 'both', ...x }), thuong = s => doan(r1(s), { jc: 'both' });
  doan(r1(`MA TRẬN ĐỀ KIỂM TRA ${HOA(d.ky)} MÔN ${HOA(d.mon)} LỚP ${d.lop}`, { b: 1 }), { jc: 'center', truoc: 200 });
  doan(r1(`NĂM HỌC ${d.nam_hoc}`, { b: 1 }), { jc: 'center', sau: 100 });
  dam(`1. Thời điểm kiểm tra: ${(d.thoi_diem || (/^cuối học kì i$/i.test(d.ky.trim()) ? 'Tuần 17 của năm học' : 'Tuần ........ của năm học')).replace(/\.$/, '')}.`);
  dam(`2. Thời gian làm bài: ${d.thoi_gian} phút`);
  const loai = k => ds.filter(q => dangCau(q) === k), tl = P(loai('TL')), tn = tron(tong - tl);
  dam('3. Hình thức kiểm tra: ' + [tn && `${vn(tn * 10)}% Trắc nghiệm`, tl && `${vn(tl * 10)}% Tự luận`].filter(Boolean).join(', '));
  dam('4. Cấu trúc:');
  thuong('- Mức độ đề: ' + M.map(m => `${vn(P(ds.filter(q => COT_MUC[q.muc] === m)) * 10)}% ${TEN[m]}`).join('; ') + '.');
  const soCau = k => k === 'II' ? new Set(loai(k).map(q => /\d+/.exec(q.in || q.ma)[0])).size : loai(k).length, co = DANG.filter(k => loai(k).length), LM = k => LA_MA[co.indexOf(k)];
  thuong(`- Tổng điểm: ${vn(tong)} điểm, gồm ${cong(co, soCau)} câu. Trong đó:`);
  const MO = { I: ['Dạng trắc nghiệm nhiều lựa chọn = TNNLC', ' TNNLC'], II: ['Dạng trắc nghiệm Đúng/Sai = TNĐS', ''], III: ['Dạng trắc nghiệm trả lời ngắn = TNTLN', ''], TL: ['Tự luận', ''] };
  co.forEach(k => {
    dam(`+ Phần ${LM(k)}: (${MO[k][0]}) gồm ${soCau(k)} câu${MO[k][1]} = ${vn(P(loai(k)), 1)} điểm.`);
    if (k === 'II' && loai(k).every(q => q.diem === .25)) [['01', '0,1'], ['02', '0,25'], ['03', '0,5'], ['cả 04', '1,0']].forEach(([y, p]) => thuong(`- Học sinh ${y === 'cả 04' ? '' : 'chỉ '}lựa chọn chính xác ${y} ý trong 01 câu hỏi được ${p} điểm${y === 'cả 04' ? '.' : ';'}`));
  });
  const G = { giua: 1 }, A = { giua: 1, b: 1 }, hang = (dau, ...x) => ({ ...(dau ? { dau: 1 } : {}), o: x }), cot = nl.flatMap(n => M.map(m => [n.ma, m])), loc = (qs, [n, m]) => qs.filter(q => q.nl === n && COT_MUC[q.muc] === m);
  const CD = d.chu_de.map(c => ({ ...c, don_vi: c.don_vi.filter(v => v.cau.length || +v.so_tiet > 0) })).filter(c => c.don_vi.length);
  const oMa = qs => qs.length ? gonMa(qs, 0).map(s => r1(s)) : ' ';
  const lenh = qs => { const t = qs.filter(q => dangCau(q) === 'TL').length, n = qs.length - t; return !qs.length ? ' ' : [n && String(n), t && `${t} câu tự luận`].filter(Boolean).join(' + '); };
  const bang = (w, kc, kt, sz, yccd) => {
    const g = w.length, dau = ['Chủ đề', 'Nội dung/đơn vị kiến thức', 'Yêu cầu cần đạt'].slice(0, g), a = { ...A, sz }, t = { ...G, sz }, W = cong(w), lap = () => w.map(x => o(' ', x, { doc: 2 }));
    const r = [hang(1, ...dau.map((x, i) => o(x, w[i], { doc: 1, ...a })), o('Năng lực Sinh học', kc * cot.length, { gop: cot.length, ...a }), o('TỔNG', kt, { doc: 1, ...a })),
      hang(1, ...lap(), ...nl.map(n => o(n.ten, kc * 3, { gop: 3, ...a })), o(' ', kt, { doc: 2 })),
      hang(1, ...lap(), ...cot.map(([, m]) => o(m, kc, a)), o(' ', kt, { doc: 2 }))];
    CD.forEach(c => c.don_vi.forEach((v, i) => {
      const y = yccd ? M.flatMap(m => (v.yccd[m] || []).length ? [r1(TEN[m], { b: 1 }), ...v.yccd[m].map(z => r1('- ' + z.replace(/^[–\-+ ]+/, '')))] : []) : [];
      r.push(hang(0, o(i ? ' ' : c.ten || ' ', w[0], { doc: i ? 2 : 1, ...a }), o(v.ten, w[1], { sz }), ...(yccd ? [o(y.length ? y : ' ', w[2], { sz })] : []), ...cot.map(k => o(oMa(loc(v.cau, k)), kc, t)), o(P(v.cau) ? vn(P(v.cau)) : ' ', kt, t)));
    }));
    const n = ds.filter(q => dangCau(q) !== 'TL').length, tl = ds.length - n, dem = x => `${vn(x)} điểm`, pt = x => vn(Math.round(x * 100) / 10) + '%';
    r.push(hang(0, o('Tổng số lệnh hỏi', W, { gop: g, ...a }), ...cot.map(k => o(lenh(loc(ds, k)), kc, a)), o([n && `${n} lệnh`, tl && `${tl} câu tự luận`].filter(Boolean).join(' + ') || ' ', kt, a)));
    for (const [ten, f] of [['Tổng số điểm', dem], ['Tỷ lệ (giữa các cấp độ tư duy)', pt]]) r.push(hang(0, o(ten, W, { gop: g, ...a }), ...cot.map(k => { const q = loc(ds, k); return o(q.length ? f(P(q)) : ' ', kc, a); }), o(f(tong), kt, a)));
    K.push({ k: 'bang', hang: r, cot: [...w, ...cot.map(() => kc), kt] });
  };
  const chia = (w, kc, kt, i) => { const x = [...w]; x[i] = RONG - cong(w) - kc * cot.length - kt; return x; }, kc1 = Math.floor(7920 / cot.length), kc2 = Math.floor(6210 / cot.length);
  dam('Bảng ma trận:', { sau: 80, giu: 1, ngat: 1 });
  bang(chia([1800, 0], kc1, 1600, 1), kc1, 1600, 20, false);
  const mau = (k, f) => { const q = loai(k)[0]; return q ? f(q.in || q.ma) : ''; };
  const y = [mau('I', m => `${m} là câu hỏi trắc nghiệm nhiều phương án lựa chọn, lệnh hỏi 1.`), mau('II', m => `${m.replace(/[a-h]$/, '')}a là câu hỏi trắc nghiệm Đúng/Sai, lệnh hỏi 1.a.`), mau('III', m => `${m} là câu hỏi trắc nghiệm trả lời ngắn, lệnh hỏi 1.`), mau('TL', () => 'TL1 là câu hỏi tự luận 1.')].filter(Boolean).map(s => s.replace(/^(.*?)\d+(a?) là/, '$11$2 là'));
  doan(r1('Lưu ý: ' + y.join(' '), { i: 1, sz: 20 }), { truoc: 60 });
  dam('Bảng đặc tả:', { sau: 80, giu: 1, ngat: 1 });
  bang(chia([1250, 1750, 0], kc2, 900, 2), kc2, 900, 20, true);
  return K;
}
const tenTep = S => 'MaTran_' + [S.mon + S.lop, S.ky].map(x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').split(/\s+/).map(y => y && y[0].toUpperCase() + y.slice(1)).join('')).join('_').replace('HocKi', 'HK').replace(/[^\w]/g, '');
if (typeof module !== 'undefined') module.exports = { phanDe, docMa, laSinh, chiaDiem, soCauGan, khungTuDat, lechTiet, MON_LOP, danhMuc, themBai, moMau, demCau, tuMau, sangSkill, tuSkill, dungHoSo, kiemTra, tuPhanBo, deTrang, taoDV, donVi, danhMa, tenTep, NANG_LUC, CAU_TRUC, themCau, maMoi, diemDV, dinhMuc, tiLe, themNhomDS, chonDV, nlGoiY, RONG };
