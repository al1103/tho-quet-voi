// Đời người thợ: khu phố nào mở, cấp nghề theo tổng sao, thành tích. game.js gọi vào; khu và nhà lấy từ jobs.js.
const Career = (() => {
const $ = id => document.getElementById(id);
const NEED = { xomtro: 0, phoco: 6, chungcu: 13, bietthu: 20, dinhlang: 28 }; // tổng sao để mở khu; làm đều 2 sao là tới thoải mái
const RANKS = [
  { at: 0, n: 'Thợ phụ' },
  { at: 9, n: 'Thợ chính', msg: 'Bà con bắt đầu nhớ tên. Từ nay được đứng chổi chính rồi đó.' },
  { at: 22, n: 'Thợ cả', msg: 'Tay nghề cứng cựa. Đám thợ trẻ trong xóm xin theo học.' },
  { at: 40, n: 'Cai thầu', msg: 'Cả làng giao việc lớn. Từ thợ phụ lên chủ thầu, đáng nể!' },
];
const ACH = [ // [mã, tên, cách đạt, biểu tượng]
  ['dau', 'Mẻ vôi đầu tiên', 'Làm xong một nhà có sao', 'broom'],
  ['xs', 'Tường đẹp như tranh', 'Được 3 sao ở một nhà', 'cup'],
  ['san', 'Sàn sạch bong', 'Từ 2 sao, sàn không dính vôi', 'tarp'],
  ['lem', 'Không lem một ly', 'Từ 2 sao, gỗ và ổ điện sạch trơn', 'tape'],
  ['som', 'Nhanh tay lẹ mắt', 'Từ 2 sao, xong trước hẹn 90 phút', 'done'],
  ['deu', 'Tay đều như máy', 'Quét đẹp 10 đường liền', 'spray'],
  ['ti', 'Cao thủ giữ trẻ', 'Đuổi cu Tí trước khi nó in tay', 'rag'],
  ['tra', 'Mối ruột trà đá', 'Ngồi quán trà đá 5 lần', 'tea'],
  ['duoi', 'Bài học nhớ đời', 'Bị cho nghỉ một lần, không sao cả', 'lamp'],
  ['do', 'Đủ đồ hành nghề', 'Sắm đủ 3 món đồ nghề', 'shop'],
  ['khu', 'Cả khu khen', 'Mọi nhà trong một khu từ 2 sao', 'done'],
  ['lang', 'Tiếng lành đồn xa', 'Làm xong tất cả các nhà', 'loa'],
];
let G, S, save, showing = false;
const queue = [];

// ---------- sao, khu, nhà ----------
const st = j => clamp(S().stars[j.id] | 0, 0, 3);
const total = () => JOBS.reduce((a, j) => a + st(j), 0);
const inArea = id => JOBS.map((j, i) => i).filter(i => JOBS[i].area === id);
const isOpen = id => total() >= (NEED[id] || 0);
const enterable = id => isOpen(id) || inArea(id).some(i => st(JOBS[i]) > 0); // đã có sao thì vẫn vào được dù chưa đủ mức mới
function canPlay(i) {
  const j = JOBS[i]; if (st(j) > 0) return true; if (!isOpen(j.area)) return false;
  const h = inArea(j.area), k = h.indexOf(i); return !k || st(JOBS[h[k - 1]]) > 0;
}
const fresh = i => canPlay(i) && !st(JOBS[i]);
const why = i => isOpen(JOBS[i].area) ? 'Đạt 1 sao ở nhà trước để mở' : `Đủ ${NEED[JOBS[i].area]} sao để mở khu này`;
function pickIn(id) { const h = inArea(id), l = h.find(i => JOBS[i].id === S().last); return l !== undefined && fresh(l) ? l : h.find(fresh) ?? l ?? h.find(canPlay) ?? h[0]; }
function home() { // nhà nên mở sẵn khi vào game: khu đang làm dở, hết việc thì khu kế
  const a = S().area, going = id => inArea(id).some(fresh), known = AREAS.some(x => x.id === a) && enterable(a);
  return pickIn(known && going(a) ? a : AREAS.find(x => going(x.id))?.id ?? (known ? a : 'xomtro'));
}
function after(i, stars) { // nhận tiền xong thì trỏ sang nhà nào
  if (!stars) return i; const h = inArea(JOBS[i].area), n = h[h.indexOf(i) + 1]; if (n !== undefined) return canPlay(n) ? n : i;
  const k = AREAS.findIndex(a => a.id === JOBS[i].area), nx = AREAS.slice(k + 1).find(a => inArea(a.id).some(fresh)); return nx ? pickIn(nx.id) : i;
}

// ---------- cấp nghề ----------
const rankOf = t => RANKS.reduce((a, r, k) => t >= r.at ? k : a, 0);

// ---------- thành tích ----------
function grant(id, quiet) {
  const s = S(); if (s.ach[id]) return; s.ach[id] = 1; if (quiet) return; save(); const a = ACH.find(a => a[0] === id); toast(a[3], 'Thành tích mới', a[1]);
}
function check(quiet) { // những thứ đọc thẳng được từ bản lưu
  const s = S(), v = JOBS.map(st);
  if (v.some(x => x > 0)) grant('dau', quiet); if (v.some(x => x === 3)) grant('xs', quiet);
  if (s.up.choi && s.up.luoi && s.up.loa) grant('do', quiet); if ((s.teas | 0) >= 5) grant('tra', quiet);
  if (AREAS.some(a => inArea(a.id).every(i => v[i] >= 2))) grant('khu', quiet); if (v.every(x => x > 0)) grant('lang', quiet);
}
function result(R) { if (!R) grant('duoi'); }
function take(R, was) { // gọi sau khi đã ghi sao; was = tổng sao trước đó
  for (const a of AREAS) if (was < NEED[a.id] && total() >= NEED[a.id]) toast('lock', 'Mở khu mới', a.title);
  if (R && R.stars >= 2) { if (R.fl <= 8) grant('san'); if (R.r.lem <= 4) grant('lem'); if (G.clock <= G.job.mins - 90) grant('som'); }
  check();
}
function event(k) { if (k === 'tra') { S().teas = (S().teas | 0) + 1; save(); check(); } else grant(k); }

// ---------- thông báo nhỏ, hiện lần lượt ----------
function toast(icon, head, name) { queue.push([icon, head, name]); if (!showing) pump(); }
function pump() {
  showing = queue.length > 0; if (!showing) return; if (!$('promo').hidden) return setTimeout(pump, 300);
  const [icon, head, name] = queue.shift(), e = $('toast'); e.innerHTML = `${ico(icon)}<span><small>${head}</small>${name}</span>`; e.className = 'paper ' + (G.state === 'play' || G.state === 'break' ? 'low' : ''); void e.offsetWidth; e.classList.add('on'); G.FX?.good();
  setTimeout(() => { e.classList.remove('on'); setTimeout(pump, 260); }, 2300);
}

// ---------- màn chọn nhà ----------
function render(cur) {
  const t = total(), k = rankOf(t), r = RANKS[k], n = RANKS[k + 1];
  $('rank').innerHTML = `<b>${r.n}</b><span class="bar"><i style="width:${n ? clamp((t - r.at) / (n.at - r.at)) * 100 : 100}%"></i><em>${starSVG(true)}${n ? `${t}/${n.at} lên ${n.n}` : `${t} sao, cấp cao nhất`}</em></span>`;
  $('areas').innerHTML = AREAS.map(a => {
    const h = inArea(a.id), got = h.reduce((x, i) => x + st(JOBS[i]), 0), lock = !enterable(a.id);
    return `<button role="tab" data-a="${a.id}" id="area-${a.id}" aria-selected="${a.id === cur}" class="ar${lock ? ' shut' : ''}" aria-label="${a.title}, ${lock ? `khoá, cần ${NEED[a.id]} sao` : `${got} trên ${h.length * 3} sao`}"><strong>${a.title}</strong><small>${lock ? `Cần ${NEED[a.id]} sao để mở` : a.note}</small><span>${lock ? `${ico('lock')}${NEED[a.id]}${starSVG(true)}` : `${starSVG(true)}${got}/${h.length * 3}`}</span></button>`;
  }).join('') + `<p id="ainfo">${info(cur)}</p>`;
}
function info(id) {
  const a = AREAS.find(a => a.id === id), left = NEED[id] - total();
  return left <= 0 ? a.note : enterable(id) ? `Còn ${left} sao nữa là mở cả khu` : `Mở khi đủ ${NEED[id]} sao, còn thiếu ${left}`;
}
function title() { // vừa về màn chính: có lên chức thì ăn mừng
  const s = S(), k = rankOf(total()); if (k <= s.rank) return false; s.rank = k; save();
  $('prn').textContent = RANKS[k].n; $('prm').textContent = RANKS[k].msg; $('promo').hidden = false; G.FX?.cash(); [0, 1, 2].forEach(i => setTimeout(() => G.FX?.star(i), 200 + i * 220)); confetti(70); return true;
}
function confetti(n) {
  const C = ['#ffd23c', '#ff5a3c', '#3fc8b0', '#ff7eb0', '#fff6dc', '#6aa8ff'];
  for (let k = 0; k < n; k++) { const e = document.createElement('i'), s = e.style; e.className = 'conf'; s.left = Math.random() * 100 + '%'; s.background = C[k % C.length]; s.animationDelay = Math.random() * .7 + 's'; s.animationDuration = 1.4 + Math.random() + 's'; document.body.append(e); setTimeout(() => e.remove(), 3300); }
}
function open() {
  const s = S(), n = ACH.filter(a => s.ach[a[0]]).length;
  $('achn').textContent = `Đã đạt ${n}/${ACH.length}`;
  $('achl').innerHTML = ACH.map(([id, name, how, icon]) => `<li class="paper${s.ach[id] ? ' got' : ''}" data-k="${id}">${ico(s.ach[id] ? icon : 'lock')}<span><b>${name}</b>${how}</span></li>`).join('');
  $('ach').hidden = false;
}

function init(o) {
  ({ G, S, save } = o); const s = S();
  if (!s.ach || typeof s.ach !== 'object') { s.ach = {}; check(true); } // người chơi cũ: tính luôn thành tích đã có, khỏi báo dồn
  if (!Number.isInteger(s.rank)) s.rank = rankOf(total());
  $('achx').onclick = () => $('ach').hidden = true; $('prx').onclick = () => $('promo').hidden = true;
  addEventListener('keydown', e => { if (e.key === 'Escape') $('ach').hidden = $('promo').hidden = true; });
  setInterval(() => { if (G.state === 'play' && G.combo >= 10) grant('deu'); }, 400);
}
return { init, check, inArea, canPlay, why, pickIn, home, after, total, result, take, event, render, title, open, NEED, RANKS, ACH };
})();
window.Career = Career;
