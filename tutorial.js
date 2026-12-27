// Hướng dẫn màn đầu (cô Bảy) và bảng "đồ nghề làm gì" mở được ở mọi nhà. game.js gọi Tut.init / begin / tick.
const Tut = (() => {
const $ = id => document.getElementById(id);
let G, sim, S, save, fit, i = 0, okT = 0, on = false, m = {}, back = null, pausedAt = 0;
const painted = () => sim.prog.cover >= .05, blob = () => sim.blobs.find(b => !b.gone), low = () => sim.load < .22;
const overBucket = () => { const [x, y] = G.sc.project(G.sc.bucket.position.x, .2, G.sc.bucket.position.z), r = Math.max(44, G.sc.ppm * .33); return Math.abs(G.ptr.x - x) < r && Math.abs(G.ptr.y - y) < r * 1.15; };
const holding = () => G.ptr.down && G.tool === 'broom' && overBucket();
const refill = ['Chổi cạn rồi: giữ tay trên thùng vôi để nhúng tiếp.', ['bucket', '#load']];

// say trả về [lời, chỗ cần khoanh]; done = người chơi đã làm xong; skip = vào bước mà làm rồi thì khỏi nhắc
const STEPS = [
  { next: 'Bắt đầu', say: () => ['Chào thợ mới! Quét tường cho trắng đều, rồi gọi cô Bảy nghiệm thu.', []], done: () => m.touched || G.tool !== m.tool },
  { say: () => G.tool === 'scrape' ? ['Cái sủi: miết lên mảng vàng nhấp nháy cho vôi cũ rụng hết.', ['blob', '#t-scrape']] : ['Chạm Sủi để cạo mảng vôi cũ bị rộp.', ['#t-scrape']], done: () => !blob(), skip: () => !blob() },
  { say: () => G.tool === 'spray' ? ['Rà tay khắp tường vài giây. Đừng xịt đẫm.', ['wall']] : ['Chạm Xịt ẩm: tường ẩm thì vôi đỡ loang.', ['#t-spray']], done: () => G.sprayed >= 1.2 && !G.ptr.down || painted(), skip: () => G.sprayed >= 1.2 || painted() },
  { say: () => G.tool === 'broom' ? ['Giữ tay trên thùng vôi. Cột bên thùng lên vạch xanh là đủ.', ['bucket', '#load']] : ['Chạm Chổi để lấy cây chổi đót.', ['#t-broom']], done: () => sim.load >= .72 && !holding() || painted(), skip: painted },
  { say: () => G.tool !== 'broom' ? ['Chạm Chổi để quét.', ['#t-broom']] : low() ? refill : ['Kéo chổi lên tường, chậm và đều. Cột vôi tụt tới màu vàng là sắp cạn.', ['#load']], done: () => sim.prog.cover >= .14, skip: () => sim.prog.cover >= .14 },
  { say: () => sim.prog.wet < .004 && !m.rested ? ['Trà đá là nghỉ cho tường mau khô. Giờ tường đang khô sẵn.', ['#teaB']] : ['Vôi ướt nhìn trong, khô mới trắng. Chạm Trà đá ngồi chờ.', ['#teaB']], done: () => m.rested, skip: () => m.rested },
  { next: 'Tiếp', say: () => ['Giẻ lau: chùi vôi rớt ở sàn, đồ đạc, ổ điện. Đừng lau chỗ mới quét.', ['#t-rag']] },
  { say: () => G.tool === 'lamp' ? ['Rà tay trên tường mà soi. Đèn chỉ soi, không đổi gì.', []] : ['Chạm Đèn: rọi nghiêng để thấy chỗ loang, chỗ mỏng.', ['#t-lamp']], done: () => m.lamp >= 1.2 && !G.ptr.down },
  { last: true, say: () => sim.prog.cover >= .7 ? ['Trắng rồi đó! Chạm Xong gọi cô Bảy ra nghiệm thu.', ['#chk']] : G.tool !== 'broom' ? ['Chạm Chổi, quét nốt cho kín tường.', ['#t-broom']] : low() ? refill : ['Quét nốt cho kín tường, nhìn thanh Độ phủ. Kín thì chạm Xong.', ['#tube']] },
];

function go(n) {
  i = n; while (i < STEPS.length - 1 && STEPS[i].skip?.()) i++;
  okT = 0; m.touched = false; m.lamp = 0; m.tool = G.tool;
}
function show(v) { on = v; document.body.classList.toggle('tut', v); if (!v) { $('tut').hidden = true; rings([]); } }
function begin() { show(false); if (G.job.id !== 'tro' || S().tut) return; m = {}; show(true); go(0); }
function end() { S().tut = 1; save(); show(false); }

function box(k) { // chỗ cần khoanh: [trái, trên, rộng, cao, kiểu]
  const sc = G.sc;
  if (k === 'bucket') { const [x, y] = sc.project(sc.bucket.position.x, .18, sc.bucket.position.z), r = Math.max(30, sc.ppm * .3); return [x - r, y - r, 2 * r, 2 * r, 'round']; }
  if (k === 'blob') { const b = blob(); if (!b) return; const [x, y] = sc.project(b.x * CS - 1.3, b.y * CS, 0), r = Math.max(24, b.r * 1.4 * CS * sc.ppm + 6); return [x - r, y - r, 2 * r, 2 * r, 'round']; }
  if (k === 'wall') { const [x0, y0] = sc.project(-1.3, 2.8, 0), [x1, y1] = sc.project(1.3, 0, 0); return [Math.max(4, x0), y0, Math.min(innerWidth - 4, x1) - Math.max(4, x0), y1 - y0, 'area']; }
  const e = document.querySelector(k); if (!e || !e.checkVisibility()) return; const r = e.getBoundingClientRect(); return [r.left - 3, r.top - 3, r.width + 6, r.height + 6, k === '#load' || e.closest('#bar') && r.left > innerWidth / 2 && innerWidth > innerHeight && innerHeight <= 600 ? 'bare' : '']; // đồ nghề xếp dọc bên phải thì khỏi mũi tên, kẻo đè nút trên
}
function rings(keys) {
  const els = document.querySelectorAll('.tring');
  els.forEach((e, k) => {
    const key = keys[k], b = key && !(G.ptr.down && key !== 'bucket' && key !== '#load') && box(key); e.hidden = !b; if (!b) return;
    const css = `left:${Math.round(b[0])}px;top:${Math.round(b[1])}px;width:${Math.round(b[2])}px;height:${Math.round(b[3])}px`; if (e.dataset.c !== css) { e.style.cssText = css; e.dataset.c = css; }
    const cls = 'tring ' + b[4]; if (e.className !== cls) e.className = cls;
  });
}
// đặt thẻ vào chỗ trống: ngang thấp thì dưới bảng thông tin bên trái, màn rộng thì bên trái tường, còn lại thì góc dưới trái, chừa thùng vôi
function place() {
  const c = $('tut'), sc = G.sc, W = innerWidth, H = innerHeight, wl = sc.project(-1.3, 1.4, 0)[0]; let left, bottom, width;
  if (W > H && H <= 600) { left = 6; bottom = 6; width = Math.max(168, Math.min(270, wl - 10)); }
  else if (wl >= 250) { width = Math.min(320, wl - 24); left = wl - width - 12; bottom = 112; }
  else { const bx = sc.project(sc.bucket.position.x, .18, sc.bucket.position.z)[0]; left = 8; bottom = $('bar').offsetHeight + 8; width = Math.max(200, Math.min(360, bx - Math.max(30, sc.ppm * .3) - 14)); }
  const css = `left:${Math.round(left)}px;bottom:${Math.round(bottom)}px;width:${Math.round(width)}px`; if (c.dataset.c !== css) { c.style.cssText = css; c.dataset.c = css; }
}
function tick(dt) {
  if (!on) return;
  if (G.state === 'inspect') return end(); // đã gọi chủ nhà ra: coi như học xong
  if (G.state === 'break') m.rested = true;
  const o = $('own'), scolding = o.classList.contains('on') && /\b(mad|rage)\b/.test(o.className);
  if (G.state !== 'play') { $('tut').hidden = true; rings([]); if (G.state !== 'break' && G.state !== 'help') show(false); return; }
  const p = G.ptr; if (p.down) { m.touched = true; if (G.tool === 'lamp') m.lamp += dt; }
  const s = STEPS[i]; okT = s.done?.() ? okT + dt : 0; if (okT > .6) go(i + 1);
  const cur = STEPS[i], [text, keys] = cur.say(), c = $('tut');
  c.hidden = scolding; if (scolding) return rings([]); // chủ nhà đang la thì nhường chỗ
  if ($('tt').textContent !== text) { $('tt').textContent = text; c.classList.remove('new'); void c.offsetWidth; c.classList.add('new'); }
  const n = `${i + 1}/${STEPS.length}`; if ($('tn').textContent !== n) $('tn').textContent = n;
  const label = cur.next || 'Qua bước'; if ($('tnext').textContent !== label) $('tnext').textContent = label; $('tnext').hidden = !!cur.last; $('tnext').classList.toggle('gold', !!cur.next || i === 5 && sim.prog.wet < .004);
  c.classList.toggle('dim', p.down && !holding()); place(); rings(keys);
}

// ---------- bảng đồ nghề ----------
const GAUGE = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="21" y="4" width="22" height="56" rx="10" fill="#1c2a2e" stroke="#3a1608" stroke-width="3"/><path d="M24 34h16v19q0 4-8 4t-8-4Z" fill="#fff8e2"/><rect x="15" y="20" width="34" height="14" rx="5" fill="none" stroke="#3a1608" stroke-width="8"/><rect x="15" y="20" width="34" height="14" rx="5" fill="none" stroke="#43d67c" stroke-width="4"/></svg>';
const PAIL = '<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#3a1608" stroke-width="3" stroke-linejoin="round"><path d="M14 18Q32-4 50 18" fill="none"/><path d="M9 18h46l-6 40H15Z" fill="#fff8e2"/><path d="M11 32q10-7 21 0t21 0l-4 26H15Z" fill="#5fb9d8"/></g></svg>';
const PAGES = [
  [['scrape', 'Sủi', 'Cạo vôi cũ rộp, gọt vệt chảy khô, gỡ cọng đót.'], ['spray', 'Xịt ẩm', 'Tường ẩm thì vôi đỡ loang, đỡ tốn. Xịt đẫm là chảy.'], ['broom', 'Chổi và thùng vôi', 'Giữ trên thùng để nhúng, kéo lên tường để quét. Vung nhanh là văng.'], [GAUGE, 'Cột cạnh thùng', 'Vôi trong chổi: xanh vừa, vàng sắp cạn, đỏ đẫm quá (khoắng cho bớt).'], ['rag', 'Giẻ lau', 'Chùi sàn, đồ đạc, ổ điện. Lau chỗ mới quét là mất vôi.'], ['lamp', 'Đèn', 'Rọi nghiêng soi chỗ loang, chỗ gợn. Chỉ soi thôi.'], ['tea', 'Trà đá', 'Ngồi chờ tường khô, tốn giờ. Khô rồi quét đè mới không tróc.'], ['done', 'Xong', 'Gọi chủ nhà ra soi, chấm sao, trả công.']],
  [[PAIL, 'Pha vôi', 'Để thanh ở khoảng xanh lá. Đặc quá dễ nứt, loãng quá dễ chảy.'], ['filter', 'Lọc vôi', 'Tốn 10 phút. Vôi mịn, không có sạn kéo vệt.'], ['pick', 'Nhặt cọng', 'Tốn 8 phút. Đỡ rụng cọng đót lên tường.'], ['tarp', 'Trải bạt', '15k. Vôi rớt sát chân tường dính vào bạt, không bẩn sàn.'], ['tape', 'Băng keo', '10k. Che viền ổ điện, gỗ cho đỡ lem.']],
];
const FOOT = ['Vòng quanh mặt chủ nhà là độ kiên nhẫn. Trễ giờ hẹn bị trừ tiền.', 'Lần đầu cứ để nguyên rồi bấm Vô việc cũng được.'];
function page(n) {
  document.querySelectorAll('#guide [data-tab]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.tab === n));
  $('glist').innerHTML = PAGES[n].map(([k, t, d]) => `<li>${k[0] === '<' ? k : ico(k)}<span><b>${t}</b>${d}</span></li>`).join(''); $('gfoot').textContent = FOOT[n]; fit();
}
function open() {
  if (G.state !== 'play' && G.state !== 'break') return; back = G.state; pausedAt = G.time; G.state = 'help'; G.ptr.down = false; $('gagain').hidden = G.job.id !== 'tro'; $('guide').hidden = false; page(0);
}
function close() { if ($('guide').hidden) return; $('guide').hidden = true; if (G.state !== 'help') return; G.state = back; if (G.debt) G.debt += G.time - pausedAt; }

function init(o) {
  ({ G, sim, S, save, fit } = o);
  $('help').onclick = open; $('gx').onclick = close; $('gagain').onclick = () => { close(); S().tut = 0; save(); G.start(G.job, G.opt); };
  $('guide').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) page(+b.dataset.tab); });
  $('tnext').onclick = () => go(i + 1); $('tskip').onclick = end;
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}
const prepNote = j => j.id === 'tro' && !S().tut ? ' Lần đầu cứ để nguyên, bấm Vô việc.' : '';
return { init, begin, tick, prepNote, get on() { return on; }, get step() { return on ? i : -1; } };
})();
window.Tut = Tut;
