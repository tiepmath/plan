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
  'Tiếng Anh': [['Ng', 'Nghe'], ['Nn', 'Ngôn ngữ'], ['Đ', 'Đọc'], ['V', 'Viết']],
  'Vật lí': [['Nt', 'Nhận thức vật lí'], ['Tn', 'Tìm hiểu thế giới tự nhiên dưới góc độ vật lí'], ['Vk', 'Vận dụng kiến thức, kĩ năng đã học']],
  'Hóa học': [['Nt', 'Nhận thức hóa học'], ['Tn', 'Tìm hiểu thế giới tự nhiên dưới góc độ hóa học'], ['Vk', 'Vận dụng kiến thức, kĩ năng đã học']],
  'Sinh học': [['Nt', 'Nhận thức sinh học'], ['Tn', 'Tìm hiểu thế giới sống'], ['Vk', 'Vận dụng kiến thức, kĩ năng đã học']],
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
};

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
    v: 1, kieu: k, truong: 'PHÂN HIỆU 2 - TRƯỜNG TSQ MIỀN TRUNG', khoa: mon === 'Toán' ? 'KHOA KHOA HỌC TỰ NHIÊN' : 'KHOA ............',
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
    const coYC = x.yc.some(Boolean), phat = coYC ? [...new Set([m].flat())].filter(k => !x.yc[Math.min(k, 3) - 1]).length * 6 : 0;
    const d = dm.get(x.id) - diemDV(S, x.id) - phat - (p > dm.get(x.id) - diemDV(S, x.id) + .5 ? .4 : 0);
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
  const k = khoaMon(mon, lop), m = MAU_MON[k];
  return THU_VIEN[k]?.ds || (m ? m.cd.flatMap(c => c.dv.map(v => [c.ten, v.ten, v.tiet, 1, ...v.yc])) : []);
}
function themBai(S, r) {
  let c = S.cd.find(x => x.ten === r[0]); if (!c) S.cd.push(c = { ten: r[0], dv: [] });
  const u = taoDV(r[1], r[2], r.slice(4, 7)); if (r[7]) u.nl = [...r[7]]; c.dv.push(u); return u;
}
/* Mở mẫu của môn. Môn chưa có danh mục thì mở đề trống một bài. */
function moMau(mon, lop) {
  const k = khoaMon(mon, lop), t = THU_VIEN[k];
  if (MAU_MON[k]) return tuMau(MAU_MON[k]);
  const S = deTrang(mon, lop);
  if (!t) { S.cd.push({ ten: '', dv: [taoDV()] }); tuPhanBo(S, 'khongtln'); return S; }
  t.ds.filter(r => r[3]).forEach(r => themBai(S, r));
  if (t.ct) tuPhanBo(S, t.ct); else mauRieng(S);
  S.tg = t.tg; return S;
}

/* Đánh mã câu: liên tục qua các dạng, theo thứ tự đơn vị kiến thức. */
function danhMa(S) {
  const vt = new Map(donVi(S).map((x, i) => [x.id, i])), ma = new Map(), goc = new Map(S.q.map((x, i) => [x.id, i]));
  const nhom = new Map();
  for (const x of S.q) { const k = x.g || x.id; (nhom.get(k) || nhom.set(k, []).get(k)).push(x); }
  const ds = [...nhom.values()], so = a => S.kieu === 'bon'
    ? [DANG.indexOf(a[0].d), vt.get(a[0].dv), a[0].d === 'II' ? 0 : a[0].m, a[0].d === 'II' ? 0 : a[0].nl, goc.get(a[0].id)]
    : [a[0].nl, vt.get(a[0].dv), DANG.indexOf(a[0].d), a[0].g ? 9 : a[0].m, goc.get(a[0].id)];
  ds.sort((a, b) => { const x = so(a), y = so(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; });
  ds.forEach((a, i) => a.forEach((x, j) => ma.set(x.id, S.kieu !== 'bon' ? `Câu ${i + 1}` : x.d === 'TL' ? `TL${i + 1}` : `${x.d}.${i + 1}${x.d === 'II' ? 'abcdefgh'[j] : ''}`)));
  return ma;
}

/* Đổi sang tệp dữ liệu mà skill so-tay-giao-vien đọc được (lệnh ma-tran). */
function sangSkill(S) {
  const ma = danhMa(S), tt = { NB: 0, TH: 1, VD: 2 };
  const so = x => { const k = /(\d+)(\w?)/.exec(ma.get(x.id)); return [+k[1], k[2]]; };
  const d = {
    truong: S.truong, khoa: S.khoa, mon: S.mon, lop: S.lop, ky: S.ky, nam_hoc: S.nam, thoi_gian: S.tg, nang_luc: S.nl.map(x => ({ ma: x.ma, ten: x.ten })),
    chu_de: S.cd.map(c => ({
      ten: c.ten, don_vi: c.dv.map(v => ({
        ten: v.ten, so_tiet: v.tiet, ...(v.nl ? { nl_goi_y: v.nl } : {}), ...(v.nen ? { lech_goi_y: v.nen } : {}), yccd: Object.fromEntries(Object.entries(tt).map(([k, i]) => [k, (v.yc[i] || '').split('\n').map(x => x.trim()).filter(Boolean)])),
        cau: S.q.filter(x => x.dv === v.id).sort((a, b) => { const x = so(a), y = so(b); return x[0] - y[0] || (x[1] < y[1] ? -1 : 1); }).map(x => ({ ma: ma.get(x.id), nl: S.nl[x.nl].ma, muc: x.m, diem: x.p, dang: x.d, ...(x.ghim ? { ghim: 1 } : {}) })),
      })),
    })),
  };
  if (S.thoidiem) d.thoi_diem = S.thoidiem;
  d.cong_cu = { kieu: S.kieu, diem: S.diem, muc_tieu: S.mt, cau_truc: S.ct || '', ke_hoach: S.kh, tu_dat: S.tuy, tiet_dung: S.tietDung }; /* phần riêng của công cụ, skill bỏ qua */
  if (S.kieu !== 'bon') {
    d.bang_3 = false;
    const tl = cong(S.q.filter(x => x.d === 'TL'), x => x.p) * 10, tn = cong(S.q.filter(x => x.d !== 'TL'), x => x.p) * 10;
    d.hinh_thuc = [tn && tl ? `Hình thức: Trắc nghiệm + Tự luận (${vn(tn)}% Trắc nghiệm – ${vn(tl)}% Tự luận)` : `Hình thức: ${tl ? 'Tự luận' : 'Trắc nghiệm'} 100%`];
  }
  return d;
}
function tuSkill(d) {
  const S = deTrang(d.mon, d.lop), nhomDS = {}, nhomCau = {};
  Object.assign(S, { truong: d.truong ?? S.truong, khoa: d.khoa ?? S.khoa, ky: d.ky, nam: d.nam_hoc, tg: d.thoi_gian, nl: d.nang_luc.map(x => ({ ...x })), kieu: d.bang_3 === false ? (S.kieu === 'bon' ? 'nn' : S.kieu) : 'bon' });
  if (d.thoi_diem) S.thoidiem = d.thoi_diem;
  const cc = d.cong_cu; if (cc) Object.assign(S, { kieu: cc.kieu, diem: { ...cc.diem }, mt: [...cc.muc_tieu], ct: cc.cau_truc, kh: cc.ke_hoach, tuy: cc.tu_dat, tietDung: cc.tiet_dung });
  const ds = y => Array.isArray(y) ? y.join('\n') : y || '';
  for (const c of d.chu_de) {
    const o = { ten: c.ten, dv: [] }; S.cd.push(o);
    for (const v of c.don_vi) {
      const y = v.yccd || {}, u = taoDV(v.ten, v.so_tiet ?? 1, [ds(y.NB), ds(y.TH), ds(y.VD)]); if (v.nl_goi_y) u.nl = v.nl_goi_y; if (v.lech_goi_y) u.nen = v.lech_goi_y; o.dv.push(u);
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
  S.q.filter(x => x.d === 'II').forEach(x => (g[x.g] ??= []).push(x));
  Object.values(g).forEach(a => { if (a.length !== 4) loi.push({ t: `Câu Đúng – Sai ${ma.get(a[0].id).slice(3, -1)} có ${a.length} ý, cần 4 ý.` }); });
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
function dungHoSo(d) {
  const K = [], nl = d.nang_luc, ds = d.chu_de.flatMap(c => c.don_vi.flatMap(v => v.cau)), b3 = d.bang_3 !== false;
  const dang = ma => { const k = /^(?:(III|II|I)\.\d+|(TL)\d+)/.exec(ma); return k ? k[1] || k[2] : '?'; };
  const r1 = (s, o = {}) => [{ s, ...o }];
  const doan = (runs, o = {}) => K.push({ k: 'p', runs, ...o });
  const o = (nd, w, x = {}) => ({ dong: (Array.isArray(nd) ? nd : String(nd).split('\n').map(s => r1(s, { b: x.b }))), w, ...x });
  const tong = cong(ds, q => q.diem), mon = d.mon, lop = String(d.lop), ky = d.ky, nam = d.nam_hoc, HOA = s => s.toLocaleUpperCase('vi');
  const c2 = [Math.floor(RONG / 2), RONG - Math.floor(RONG / 2)];
  K.push({ k: 'dau', w: c2, o: [[r1(d.truong), r1(d.khoa, { b: 1, u: 1 })], [r1('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', { b: 1 }), r1('Độc lập - Tự do - Hạnh phúc', { b: 1, u: 1 })]] });
  doan(r1(`MA TRẬN ĐỀ KIỂM TRA ${HOA(ky)} NĂM HỌC ${nam}`, { b: 1 }), { jc: 'center', truoc: 200 });
  doan(r1(`MÔN ${HOA(mon)} LỚP ${lop}`, { b: 1 }), { jc: 'center', sau: 100 });
  const J = (s, b) => doan(r1(s, { b }), { jc: 'both' });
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
  if (b3) for (const [k, ten] of [['I', 'trắc nghiệm nhiều phương án lựa chọn'], ['II', 'trắc nghiệm Đúng/Sai'], ['III', 'trắc nghiệm trả lời ngắn'], ['TL', '']]) {
    const q = ds.filter(x => dang(x.ma) === k); if (!q.length) continue;
    const dv = k === 'II' ? 'ý ' : k === 'I' ? '' : 'câu ', p = cong(q, x => x.diem);
    const ct = Object.keys(TEN3).map(m => [q.filter(x => COT_MUC[x.muc] === m).length, m]).filter(x => x[0]).map(([n, m]) => `${n} ${dv}${TEN3[m]}`).join(', ');
    if (k === 'TL') { const moi = [...new Set(q.map(x => x.diem))]; J(`- Tự luận: ${vn(p * 10)}% (${vn(p, 1)} điểm: ${ct}${moi.length === 1 ? `, mỗi câu ${vn(moi[0], 1)} điểm` : ''})`); }
    else J(`- Dạng thức ${k}: ${k === 'II' ? `${hai(new Set(q.map(x => /\d+/.exec(x.ma)[0])).size)} câu / ${q.length} ý` : `${hai(q.length)} câu`} ${ten} (${vn(p, 1)} điểm: ${ct})`);
  }
  const X = 'D9E2F3', Y = 'F2F2F2', sz = 20, A = { giua: 1, b: 1, sz };
  const tenNL = nl.map(n => HOA(n.ten).startsWith('NĂNG LỰC') ? HOA(n.ten) : 'NĂNG LỰC ' + HOA(n.ten));
  const oct = qs => qs.length ? [...new Set(qs.map(q => q.ma))].join('; ') + '\n' + vn(cong(qs, q => q.diem)) + 'đ' : ' ';
  const cot = nl.flatMap(n => ['NB', 'TH', 'VD'].map(m => [n.ma, m])), loc = (qs, [a, m]) => qs.filter(q => q.nl === a && COT_MUC[q.muc] === m);
  const td = (s, ngat, sau = 80) => doan(r1(s, { b: 1 }), { jc: 'center', sau, giu: 1, ngat });
  td(`KHUNG MA TRẬN ĐỀ KIỂM TRA ${d.ky_ngan || HOA(ky).replace('HỌC KÌ', 'KÌ')} - ${HOA(mon)} ${lop}`, 1, 0);
  td(`NĂM HỌC ${nam}. THỜI GIAN LÀM BÀI: ${d.thoi_gian} phút.`);
  let k9 = Math.floor((RONG - 3400 - 1100) / cot.length);
  const W = RONG - 1100 - k9 * cot.length;
  let r = [{ dau: 1, o: [o('CHỦ ĐỀ', W, { doc: 1, nen: X, ...A }), ...tenNL.map(x => o(x, k9 * 3, { gop: 3, nen: X, ...A })), o('ĐIỂM SỐ', 1100, { doc: 1, nen: X, ...A })] },
    { dau: 1, o: [o(' ', W, { doc: 2, nen: X }), ...cot.map(c => o(c[1], k9, { nen: X, ...A })), o(' ', 1100, { doc: 2, nen: X })] }];
  for (const c of d.chu_de) for (const v of c.don_vi)
    r.push({ o: [o(v.ten, W, { sz }), ...cot.map(k => o(oct(loc(v.cau, k)), k9, { giua: 1, sz })), o(vn(cong(v.cau, y => y.diem)), 1100, { giua: 1, sz })] });
  r.push({ o: [o('TỔNG LỆNH HỎI', W, { nen: Y, b: 1, sz }), ...cot.map(k => o(loc(ds, k).length, k9, { nen: Y, ...A })), o(ds.length, 1100, { nen: Y, ...A })] });
  r.push({ o: [o('TỔNG ĐIỂM THEO MĐNT', W, { nen: Y, b: 1, sz }), ...cot.map(k => o(vn(cong(loc(ds, k), q => q.diem)), k9, { nen: Y, ...A })), o(vn(tong), 1100, { nen: Y, ...A })] });
  K.push({ k: 'bang', hang: r, cot: [W, ...cot.map(() => k9), 1100] });

  td(`MA TRẬN ĐẶC TẢ ĐỀ KIỂM TRA ${HOA(ky)}, MÔN ${HOA(mon)} – LỚP ${lop}`, 1);
  k9 = cot.length >= 9 ? 860 : 1100;
  const w = [1450, 1650, RONG - 3100 - k9 * cot.length];
  if (cot.length > 9) { w[0] = 1100; w[1] = 1350; k9 = Math.min(820, Math.floor((RONG - 2450 - 2100) / cot.length)); w[2] = RONG - 2450 - k9 * cot.length; } /* bốn năng lực trở lên: thu hẹp cột cho đủ chỗ */
  r = [{ dau: 1, o: [...['CHỦ ĐỀ', 'ĐƠN VỊ KIẾN THỨC', 'MỨC ĐỘ ĐÁNH GIÁ'].map((x, i) => o(x, w[i], { doc: 1, nen: X, ...A })), ...tenNL.map(x => o(x, k9 * 3, { gop: 3, nen: X, ...A }))] },
    { dau: 1, o: [...w.map(x => o(' ', x, { doc: 2, nen: X })), ...cot.map(c => o(c[1], k9, { nen: X, ...A }))] }];
  for (const c of d.chu_de) c.don_vi.forEach((v, i) => {
    const yc = [];
    for (const [m, ten] of [['NB', 'Nhận biết:'], ['TH', 'Thông hiểu:'], ['VD', 'Vận dụng:']]) { const y = v.yccd[m]; if (y && y.length) yc.push(r1(ten, { b: 1 }), ...y.map(z => r1('– ' + z.replace(/^[–\- ]+/, '')))); }
    r.push({ o: [o(i ? ' ' : c.ten, w[0], { doc: i ? 2 : 1, sz, b: 1 }), o(v.ten, w[1], { sz }), o(yc.length ? yc : ' ', w[2], { sz }), ...cot.map(k => o(oct(loc(v.cau, k)), k9, { giua: 1, sz }))] });
  });
  K.push({ k: 'bang', hang: r, cot: [...w, ...cot.map(() => k9)] });

  if (b3) {
    td('MA TRẬN THEO DẠNG CÂU HỎI', 1);
    const mtl = [1, 2].filter(m => ds.some(q => dang(q.ma) === 'TL' && q.muc === m)).concat(3, 4), TM = { 1: 'Biết', 2: 'Hiểu', 3: 'VD', 4: 'VDC' };
    const nhom = [['I', 'DẠNG I\nTN nhiều phương án', [[1], [2], [3, 4]]], ['II', 'DẠNG II\nTN đúng sai', [[1], [2], [3, 4]]], ['III', 'DẠNG III\nTLN', [[1, 2, 3, 4]]], ['TL', 'DẠNG IV\nTự luận', mtl.map(m => [m])]];
    const co = nhom.flatMap(([k, , ms]) => ms.map(m => [k, m])), kc = Math.floor((RONG - 1800 - 2000 - 800) / co.length), w3 = [1800, RONG - 2600 - kc * co.length];
    r = [{ dau: 1, o: [o('Chủ đề', w3[0], { doc: 1, ...A }), o('Nội dung', w3[1], { doc: 1, ...A }), ...nhom.map(([, t, ms]) => o(t, kc * ms.length, { gop: ms.length, ...A })), o('Tổng điểm', 800, { doc: 1, ...A })] },
      { dau: 1, o: [...w3.map(x => o(' ', x, { doc: 2 })), ...co.map(([k, m]) => o(k === 'III' ? ' ' : k === 'TL' ? TM[m[0]] : m[0] === 3 ? 'V. D' : TM[m[0]], kc, A)), o(' ', 800, { doc: 2 })] }];
    const chon = (qs, [k, m]) => qs.filter(q => dang(q.ma) === k && m.includes(q.muc)), ten3 = q => (dang(q.ma) === 'TL' ? q.ma.slice(2) + 'TL' : q.ma) + `-${q.nl}${q.muc}`;
    d.chu_de.forEach((c, n) => c.don_vi.forEach((v, i) => r.push({ o: [o(i ? ' ' : `${n + 1}. ${c.ten.replace(/\.+$/, '')}.`, w3[0], { doc: i ? 2 : 1, sz }), o(`${i + 1}-${v.ten}`, w3[1], { sz }), ...co.map(k => o(chon(v.cau, k).map(ten3).join('\n') || ' ', kc, { giua: 1, sz })), o(vn(cong(v.cau, y => y.diem)), 800, { giua: 1, sz })] })));
    r.push({ o: [o('Tổng lệnh hỏi', w3[0] + w3[1], { gop: 2, b: 1, sz }), ...co.map(k => o(chon(ds, k).length, kc, A)), o(vn(tong), 800, A)] });
    K.push({ k: 'bang', hang: r, cot: [...w3, ...co.map(() => kc), 800] });
    doan(r1('Kí hiệu: ' + nl.map(n => `${n.ma}: ${n.ten}`).join('; ') + '. Chữ số cuối: 1 Biết, 2 Hiểu, 3 Vận dụng, 4 Vận dụng cao.', { i: 1, sz }), { truoc: 60 });
  }
  return K;
}
const tenTep = S => 'MaTran_' + [S.mon + S.lop, S.ky].map(x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').split(/\s+/).map(y => y && y[0].toUpperCase() + y.slice(1)).join('')).join('_').replace('HocKi', 'HK').replace(/[^\w]/g, '');
if (typeof module !== 'undefined') module.exports = { chiaDiem, soCauGan, khungTuDat, lechTiet, MON_LOP, danhMuc, themBai, moMau, demCau, tuMau, sangSkill, tuSkill, dungHoSo, kiemTra, tuPhanBo, deTrang, taoDV, donVi, danhMa, tenTep, NANG_LUC, CAU_TRUC, themCau, maMoi, diemDV, dinhMuc, tiLe, themNhomDS, chonDV, nlGoiY, RONG };
