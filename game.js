// Luồng chơi: chọn nhà -> pha vôi -> quét -> nghiệm thu. Mọi lời mắng đều đến từ thứ mô phỏng đo được.
{
const $ = id => document.getElementById(id), W3 = V3, vnd = n => Math.round(n).toLocaleString('vi-VN') + 'k';
const TILE = [['#e9dfc8', '#2f6d70', '#b4442f'], ['#ded8c8', '#7a4a34', '#c98f2d'], ['#efe7d6', '#b4442f', '#28545f'], ['#e8e4da', '#4c6a7d', '#c9a45c'], ['#eadfca', '#8c2f2a', '#d79a2b']];
const JOBS = [
  { id: 'tro', who: 'bay', title: 'Phòng trọ cô Bảy', note: 'Tường trơn, dễ làm quen tay', pay: 300, mins: 600, lime: '#fbfaf4', limeName: 'Vôi trắng', base: ['#a99c80', '#8f8264'], side: '#b7aa8e', trim: '#6b4a33', floor: TILE[0], evap: 1, sky: 'Trời mát', flakes: 1, seed: 5, objs: [{ k: 'switch', x: 2.2, y: 1.2, w: .09, h: .13 }, { k: 'outlet', x: .3, y: .38, w: .13, h: .09 }],
    marks: [{ t: 'text', v: 'KHOAN CẮT\nBÊ TÔNG\n09xx xxx xxx', s: 52, x: 1.42, y: 1.95, r: -.05, a: .8 }, { t: 'kid', x: .5, y: 1.12, c: '#b5322a' }, { t: 'tally', x: 2, y: .85, c: '#2b2b2b' }], props: [['stool', -.92, .72, .3], ['sandals', -.25, 1.3, .5]], guide: true },
  { id: 'bep', who: 'nam', title: 'Gian bếp bà Năm', note: 'Ám khói, có mèo Mướp', pay: 420, mins: 380, lime: '#f8f5e8', limeName: 'Vôi trắng ngà', base: ['#a3906c', '#7f6a49'], stain: '#2c2219', smoke: 1, side: '#a8946f', trim: '#4d3323', floor: TILE[1], evap: .72, sky: 'Trời nồm, lâu khô', flakes: 5, seed: 8, cat: true, objs: [{ k: 'window', x: 1.55, y: 1.25, w: .8, h: .95, c: '#1f6470' }, { k: 'outlet', x: .22, y: .95, w: .13, h: .09 }],
    marks: [{ t: 'tally', x: .9, y: .7, c: '#1f1f1f' }], props: [['pot', -1.02, .5], ['tea', -.35, .95], ['stool', 1.05, .55, .2]] },
  { id: 'khach', who: 'tu', title: 'Phòng khách ông Tư', note: 'Ve vàng, bình gốm quý', pay: 560, mins: 380, lime: '#eebb52', limeName: 'Ve vàng', base: ['#b7a988', '#95876a'], side: '#c9a45c', trim: '#1f5a60', floor: TILE[2], evap: 1, sky: 'Trời mát', flakes: 6, seed: 12, kid: true, objs: [{ k: 'door', x: 1.62, y: 0, w: .84, h: 2.05, c: '#1f6470', c2: '#2a7a86' }, { k: 'clock', x: .95, y: 2.1, w: .3, h: .3 }, { k: 'switch', x: 1.42, y: 1.2, w: .09, h: .13 }],
    marks: [{ t: 'ghost', x: .28, y: 1.85, w: .5, h: .68 }, { t: 'kid', x: .45, y: .72, c: '#2458a8' }], props: [['vase', -.62, .42], ['fan', -1.0, .85, .5], ['tea', -.1, 1.15]] },
  { id: 'ngu', who: 'han', title: 'Phòng ngủ chị Hân', note: 'Nắng gắt, vôi khô rất lẹ', pay: 680, mins: 330, lime: '#e9b7a4', limeName: 'Ve hồng đất', base: ['#9aa3a0', '#7e8886'], side: '#cbb3a6', trim: '#ece7dc', floor: TILE[3], evap: 1.75, sky: 'Nắng gắt, mau khô', flakes: 5, seed: 21, cat: true, objs: [{ k: 'window', x: .3, y: 1.15, w: .9, h: 1.1, c: '#f1ede3' }, { k: 'frame', x: 1.75, y: 1.45, w: .42, h: .52 }, { k: 'outlet', x: 2.2, y: .36, w: .13, h: .09 }],
    marks: [{ t: 'text', v: 'BÁN NHÀ', s: 54, x: 1.95, y: .95, c: '#3a4f8a', a: .6, r: .04 }], props: [['pot', -1.02, .6], ['box', -.35, .55, .3], ['sandals', .1, 1.35, -.4]] },
  { id: 'cuoi', who: 'phat', title: 'Nhà cưới anh Phát', note: 'Mai rước dâu, gấp lắm', pay: 900, mins: 270, lime: '#f3a3a0', limeName: 'Ve hồng cưới', base: ['#a69a7e', '#857a5e'], side: '#d9a7a0', trim: '#7a2c22', floor: TILE[4], evap: 1.1, sky: 'Trời hanh', flakes: 7, seed: 33, cat: true, kid: true, objs: [{ k: 'door', x: .12, y: 0, w: .84, h: 2.05, c: '#8c3124', c2: '#a4402f' }, { k: 'frame', x: 1.35, y: 1.5, w: .4, h: .5 }, { k: 'clock', x: 2.05, y: 1.65, w: .28, h: .28 }, { k: 'switch', x: 1.08, y: 1.2, w: .09, h: .13 }, { k: 'outlet', x: 2.1, y: .36, w: .13, h: .09 }],
    marks: [{ t: 'text', v: 'THÔNG CỐNG\n09xx xxx xxx', s: 44, x: 1.75, y: .98, r: .03, a: .7 }], props: [['gift', .32, .42, .3], ['gift', .02, .62, -.2], ['vase', 1.05, .5], ['fan', -.95, .8, .5]] },
];
const UPS = [{ id: 'choi', n: 'Chổi đót bó kỹ', d: 'Cọng đều, ít sọc, khỏi nhặt', c: 450 }, { id: 'luoi', n: 'Thùng có lưới lọc', d: 'Vôi luôn mịn, không sạn', c: 300 }, { id: 'loa', n: 'Loa kéo bolero', d: 'Chủ nhà bớt nóng 35%', c: 600 }];
const TOOLS = [['scrape', 'Sủi'], ['spray', 'Xịt ẩm'], ['broom', 'Chổi'], ['rag', 'Giẻ lau'], ['lamp', 'Đèn']];

// ---------- lưu ----------
let S = { money: 0, stars: {}, up: {}, voice: true, sound: true, prep: null };
const load = d => { if (d && typeof d === 'object') S = { ...S, ...d }; };
try { load(JSON.parse(localStorage.getItem('quetvoi') || 'null')); } catch (e) { }
if (!Number.isFinite(S.money)) S.money = 0;
const save = () => { try { localStorage.setItem('quetvoi', JSON.stringify(S)); } catch (e) { } };

// ---------- âm thanh ----------
let ac, swish, swG, swF, master;
function audio() {
  if (ac || !S.sound) return; try {
    ac = new (window.AudioContext || webkitAudioContext)(); master = ac.createGain(); master.gain.value = .8; master.connect(ac.destination);
    const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; audio.buf = b;
    swish = ac.createBufferSource(); swish.buffer = b; swish.loop = true; swF = ac.createBiquadFilter(); swF.type = 'bandpass'; swF.Q.value = .7; swG = ac.createGain(); swG.gain.value = 0; swish.connect(swF).connect(swG).connect(master); swish.start();
  } catch (e) { ac = null; }
}
const hiss = (f, g) => { if (ac && S.sound) { swF.frequency.setTargetAtTime(f, ac.currentTime, .03); swG.gain.setTargetAtTime(g, ac.currentTime, .04); } };
function tone(f0, f1, t, g = .15, type = 'sine', at = 0) { if (!ac || !S.sound) return; const o = ac.createOscillator(), a = ac.createGain(), n = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f0, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), n + t); a.gain.setValueAtTime(0, n); a.gain.linearRampToValueAtTime(g, n + .012); a.gain.exponentialRampToValueAtTime(.0008, n + t); o.connect(a).connect(master); o.start(n); o.stop(n + t + .02); }
function burst(f, t, g = .2, q = 1) { if (!ac || !S.sound) return; const s = ac.createBufferSource(), a = ac.createGain(), b = ac.createBiquadFilter(), n = ac.currentTime; s.buffer = audio.buf; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; a.gain.setValueAtTime(g, n); a.gain.exponentialRampToValueAtTime(.0008, n + t); s.connect(b).connect(a).connect(master); s.start(n, Math.random()); s.stop(n + t); }
const FX = { drop: () => { tone(rnd(700, 1100), 260, .08, .1); burst(1800, .05, .07); }, plop: () => { tone(240, 90, .16, .22); burst(700, .12, .12); }, chip: () => burst(rnd(2200, 4200), .05, .13, 3), meow: () => { tone(620, 940, .16, .12, 'sawtooth'); tone(940, 480, .34, .12, 'sawtooth', .15); }, yowl: () => { tone(700, 1500, .22, .2, 'sawtooth'); tone(1500, 500, .5, .18, 'sawtooth', .2); }, giggle: () => { for (let i = 0; i < 5; i++) tone(760 + i * 40, 980, .08, .1, 'triangle', i * .11); }, cash: () => { tone(1250, 1250, .1, .13, 'square'); tone(1660, 1660, .32, .12, 'square', .09); }, good: () => { tone(660, 660, .1, .1, 'triangle'); tone(990, 990, .18, .1, 'triangle', .08); }, bad: () => tone(190, 80, .3, .2, 'sawtooth'), tape: () => burst(3200, .5, .22, .6), star: i => tone(520 * 1.26 ** i, 520 * 1.26 ** i, .35, .16, 'triangle') };
let viVoice = null; const findVoice = () => { try { viVoice = speechSynthesis.getVoices().find(v => /^vi/i.test(v.lang)) || null; } catch (e) { } }; if ('speechSynthesis' in window) { findVoice(); try { speechSynthesis.addEventListener('voiceschanged', findVoice); } catch (e) { } }
function speak(txt, who) {
  if (!S.sound) return; const p = PEOPLE[who];
  if (S.voice && viVoice) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.voice = viVoice; u.lang = 'vi-VN'; u.pitch = p.pitch; u.rate = p.rate; speechSynthesis.speak(u); return; } catch (e) { } }
  txt.split(/\s+/).slice(0, 14).forEach((w, i) => { const f = 210 * p.pitch * rnd(.86, 1.2), rise = /[áắấéếíóốớúứý?!]/i.test(w) ? 1.35 : /[àằầèềìòồờùừỳạậ]/i.test(w) ? .72 : 1.02; tone(f, f * rise, .12, .085, 'sawtooth', i * .135); }); // không có giọng Việt thì cằn nhằn bằng tiếng "bla bla"
}

// ---------- trạng thái ----------
// Độ khó từng nhà. Màn đầu chỉ để làm quen.
// sim: cap = một lần nhúng đi được bao xa, rich = vôi che khoẻ cỡ nào, half = nửa bề rộng chổi,
//      dipMax = nhúng đầy tối đa, quick = vung nhanh cỡ nào vôi vẫn ăn
// forgive: phần lỗi bị tính điểm, hurt: mất kiên nhẫn, nag: giây giữa hai lần càu nhàu lỗi vặt (0 = không càu nhàu)
const EASE = {
  tro: { sim: { cap: 3.6, rich: 2.1, half: 28, dipMax: 1.04, quick: 9, sink: 0 }, lemFree: 320, forgive: .35, hurt: .25, nag: 0 },
  bep: { sim: { cap: 2.9, rich: 1.8, half: 25, dipMax: 1.08, quick: 8, sink: .5 }, lemFree: 150, forgive: .6, hurt: .45, nag: 24 },
  khach: { sim: { cap: 2.6, rich: 1.65, half: 23, dipMax: 1.15, quick: 7 }, lemFree: 100, forgive: .75, hurt: .6, nag: 20 },
  ngu: { sim: { cap: 2.4, rich: 1.55, half: 22, dipMax: 1.22, quick: 6.5 }, lemFree: 60, forgive: .85, hurt: .7, nag: 16 },
  cuoi: { sim: { cap: 2.2, rich: 1.5, half: 22, dipMax: 1.25, quick: 6.5 }, lemFree: 40, forgive: .95, hurt: .8, nag: 14 },
};
const ease = () => EASE[G.job.id];
const sim = new Sim(); let sc; const G = window.G = { state: 'title', tool: 'broom', job: JOBS[0], sim }; const ptr = { down: false, x: 0, y: 0, px: 0, py: 0, off: 0, bucket: false };
const wipe = f => { const w = $('wipe'); w.className = ''; void w.offsetWidth; w.className = 'go'; burst(1400, .5, .16, .5); setTimeout(f, 420); clearTimeout(wipe.t); wipe.t = setTimeout(() => w.className = '', 1100); };
let sel = 0;
const mTot = c => clamp(c, 0, 100);
function mood() { const p = G.pat; return p > 72 ? 'happy' : p > 45 ? 'ok' : p > 20 ? 'mad' : 'rage'; }
let sayT = 0; const cool = {};
function say(key, m, hold = 3.6, who = G.job.who) { const t = line(key, who); own(t, m, hold, who); return t; }
function own(t, m, hold, who = G.job.who) { const o = $('own'); if (o.dataset.w !== who) { $('face').innerHTML = faceSVG(PEOPLE[who]); o.dataset.w = who; } $('txt').textContent = t; o.className = 'on talk ' + (m || mood()); sayT = hold + t.length * .02; if (G.state === 'play' || G.state === 'break') delete o.dataset.big; else o.dataset.big = 1; clearTimeout(own.k); own.k = setTimeout(() => o.classList.remove('talk'), Math.min(3200, 500 + t.length * 52)); $('chips').hidden = true; speak(t, who); }
function scold(key, dmg, cd = 8) {
  if (G.state !== 'play' && G.state !== 'break') return; const E = ease(), minor = dmg < 3; if (minor) { dmg = Math.min(dmg, G.bud); G.bud -= dmg; } G.pat = mTot(G.pat - dmg * E.hurt * (S.up.loa ? .65 : 1)); const n = G.time;
  if (minor) { if (!E.nag || (cool.minor ?? -99) + E.nag > n) return; }
  if ((cool[key] ?? -99) + cd > n || (cool._ ?? -99) + 2.4 > n && dmg < 5) return; cool[key] = cool._ = n; if (minor) cool.minor = n;
  say(key, G.pat > 60 && minor ? 'ok' : G.pat > 25 ? 'mad' : 'rage'); if (dmg >= 4) { FX.bad(); shake = .35; }
  if (['floor', 'lem', 'run'].includes(key) && Math.random() < .5 && G.pat > 15) { G.debt = null; const me = { con: 'con', cháu: 'cháu', em: 'em' }[PEOPLE[G.job.who].m] || 'em', t = PEOPLE[G.job.who].t; $('c1').textContent = `Dạ, để ${me} sửa liền`; $('c2').textContent = `Nghệ thuật loang đó ${t}`; $('chips').hidden = false; G.about = key; sayT += 2; }
}
let shake = 0;
function pop(t, x, y, c = '') { const e = document.createElement('b'); e.className = 'pop ' + c; e.textContent = t; e.style.left = clamp(x, 110, innerWidth - 110) + 'px'; $('pops').childElementCount > 1 && $('pops').firstChild.remove(); e.style.top = Math.max(200, y + $('pops').childElementCount * 34) + 'px'; $('pops').append(e); setTimeout(() => e.remove(), 1100); }
function setTool(t) { G.tool = t; document.querySelectorAll('#tools [data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); if (sc) { for (const k in sc.tool) sc.tool[k].visible = false; sc.broom.visible = t === 'broom'; } }

function masks(j) { return [{ x: 0, y: 0, w: 2.6, h: .1, soft: true }, { x: 0, y: 2.74, w: 2.6, h: .06, soft: true }, ...j.objs]; }
function setup(job, o) {
  if (sc) { G.kidRun = null; G.shakeAt = null; G.catShake = 0; sc.hideKid(); sc.hideOwner(); sc.cat.rotation.x = 0; }
  G.job = job; G.opt = o; sim.reset({ masks: masks(job), flakes: job.flakes, evap: job.evap, mix: o.mix, filtered: o.filter || S.up.luoi, picked: o.pick || S.up.choi, tape: o.tape, goodBroom: S.up.choi, seed: job.seed + 40, ...EASE[job.id].sim }); sc.build(job, o);
}
function start(job, o) {
  audio(); setup(job, o); Object.assign(G, { state: 'play', time: 0, clock: (o.filter && !S.up.luoi ? 10 : 0) + (o.pick && !S.up.choi ? 8 : 0) + (o.tarp ? 4 : 0) + (o.tape ? 6 : 0), pat: 100, tip: 0, combo: 0, cost: (o.tarp ? 15 : 0) + (o.tape ? 10 : 0), idle: 0, lemAcc: 0, late: false, coat: 0, scraped: 0, catHit: 0, debt: null, catT: rnd(28, 50), kidT: rnd(45, 75), redo: 0, sprayed: 0, bud: 6 });
  for (const k in cool) delete cool[k]; $('title').hidden = $('prep').hidden = $('res').hidden = true; $('hf').innerHTML = faceSVG(PEOPLE[job.who]); $('hud').hidden = $('bar').hidden = false; $('jn').textContent = job.title; setTool(sim.blobs.length ? 'scrape' : 'broom'); Tut.begin(); hud(); sc.resize(); say('hello', 'happy', 5);
}

// ---------- khung hình ----------
const st = { x: 0, y: 1.3, z: .2, press: false, dip: 0, sx: 0 }; let strk = null, lastDrop = 0;
function inBucket(x, y) { const [bx, by] = sc.project(sc.bucket.position.x, .2, sc.bucket.position.z), r = Math.max(44, sc.ppm * .33); return Math.abs(x - bx) < r && Math.abs(y - by) < r * 1.15; }
function hitDrop(k, d, p) {
  if (k === 'floor') { FX.drop(); if (G.state !== 'title') scold('floor', .55, 9); } else if (k === 'tarp') FX.drop(); else if (k === 'prop') { FX.drop(); scold('prop', 3.2, 6); G.propHit = p; }
  else if (k === 'cat') { G.catHit++; if (G.catHit === 1) { FX.yowl(); G.catRun = 2.4; scold('cat', 9, 3); } if (!G.shakeAt && !(G.catShake > 0)) G.shakeAt = G.time + .7; }
}
function endStroke() {
  if (!strk) return; const s = strk; strk = null; if (G.state !== 'play' || s.d < .7) return; const v = s.d / Math.max(.05, s.t), [x, y] = [ptr.x, ptr.y - 90];
  if (s.dry > .5) { scold('dry', 1, 6); G.combo = 0; return; }
  if (s.lem < 60 && v < sim.quick && !s.run && s.l1 > .1) { G.combo++; G.pat = mTot(G.pat + .5); if (G.combo > 1) pop(G.combo > 7 ? `Tay nghề ${G.combo}` : ['Đều tay', 'Mượt', 'Phẳng lì', 'Ngọt'][G.combo % 4], x, y); if (G.combo % 6 === 0) { G.tip += 5; pop('+5k trà nước', x, y + 34, 'gold'); FX.good(); say('good', 'happy', 2.4); } } else G.combo = 0;
}
function broomStep(dt) {
  const head = sc.pick(ptr.x, ptr.y - ptr.off), hy = head.wall ? head.y : head.wy, hx = clamp((head.wall ? head.x : head.wx) * 1.07, -1.36, 1.36), mv = Math.hypot(ptr.x - ptr.px, ptr.y - ptr.py) / Math.max(dt, .004) / 420;
  const dip = ptr.down && inBucket(ptr.x, ptr.y) && (ptr.bucket || hy < -.05);
  if (dip) {
    endStroke(); if (!st.dip) { sim.newContact(); FX.plop(); G.dipT = 0; } G.dipT += dt; st.dip = 1; st.press = false; const [bx] = sc.project(sc.bucket.position.x, .2, sc.bucket.position.z); st.sx = clamp((ptr.x - bx) / sc.ppm * .8, -.07, .07);
    if (G.dipT > .12) sim.dip(dt, mv); sim.concBrush = sim.conc; hiss(500, Math.min(.12, mv * .1)); st.x = sc.bucket.position.x - .25; st.y = .75; st.z = .5; return;
  }
  st.dip = 0; ptr.bucket = ptr.bucket && ptr.down && inBucket(ptr.x, ptr.y);
  if (!ptr.down) { endStroke(); st.press = false; st.z = .2; hiss(900, 0); } else {
    st.x = hx; st.y = hy; const on = hy > -.02 && hy < 2.86 && !ptr.bucket;
    if (on) {
      const X = (hx + 1.3) / CS, Y = hy / CS; if (!strk) { strk = { x: X, y: Y, d: 0, t: 0, dry: 0, lem: 0, run: 0, l0: sim.load, first: true }; st.press = true; }
      const L0 = sim.load, o = sim.stroke(strk.first ? X : strk.x, strk.first ? Y : strk.y, X, Y, dt), m = Math.hypot(X - strk.x, Y - strk.y) * CS; strk.first = false;
      strk.d += m; if (m > .002) strk.t += dt; if (L0 < .07) strk.dry += m; strk.lem += o.lem; strk.l1 = sim.load; G.paint = (G.paint || 0) + m;
      G.lemAcc = (G.lemAcc || 0) + o.lem; if (G.lemAcc > 700) { G.lemAcc = 0; scold('lem', 1.2, 9); }
      const v = o.speed; if (v > sim.quick + .4 && L0 > .28) { // vung nhanh: văng
        const n = Math.min(3, (v - sim.quick - .4) * L0 * dt * 14 + Math.random()) | 0, ux = (X - strk.x) * CS / m || 0, uy = (Y - strk.y) * CS / m || 0; for (let i = 0; i < n; i++) { sc.drop(hx, hy, .05, ux * rnd(.4, 1.6) + rnd(-.5, .5), uy * rnd(.3, 1.3) + rnd(-.2, .7), rnd(.2, 1.7), rnd(.005, .012)); const q = rnd(16, 70); sim.blotch(X + ux * q + rnd(-22, 22), Y + uy * q + rnd(-22, 22), rnd(1, 2.4), .8, sim.concBrush); }
        if (v > sim.quick + 3) scold('fast', 1.1, 10);
      }
      if (sim.prog.wet > .1 && m > .02 && G.time - (G.tk || 0) > .5) { G.tk = G.time; let bad = 0, n = 0; for (let i = 0; i < sim.nc; i += 3) { const c = Math.round(sim.cy[i]) * NX + Math.round(sim.cx[i]); if (c >= 0 && c < N) { n++; if (sim.D[c] > .3 && sim.C[c] < .3 && sim.W[c] > 0) bad++; } } if (bad > n * .6) { G.tacky = (G.tacky || 0) + 1; if (G.tacky > 6) { G.tacky = 0; scold('tacky', 1.4, 14); } } else G.tacky = 0; }
      hiss(700 + Math.min(1, L0) * -250 + Math.min(v, 6) * 260 + (L0 < .15 ? 900 : 0), clamp(v * .05, 0, .24)); strk.x = X; strk.y = Y; st.press = true; st.z = .012;
    } else {
      if (strk && hy <= -.09 && hy > -.4 && sim.load > .1) { const x = hx; for (let i = 0; i < 2; i++) sc.splat(x + rnd(-.09, .09), rnd(.03, .15), rnd(.01, .022)); scold('floor', 1.2, 6); FX.drop(); } // quá tay xuống sàn
      endStroke(); st.press = false; st.z = .22; hiss(900, 0);
    }
  }
  const L = sim.load; if (L > 1.1 && !st.dip) { lastDrop += dt * ((L - 1) * 26 + 1); if (lastDrop > 1) { lastDrop = 0; const b = sc.bp; sc.drop(b.x + rnd(-.07, .07), b.y - .04, b.z + .04, rnd(-.12, .12), 0, rnd(0, .45), rnd(.007, .013)); const i = Math.random() * sim.nc | 0; for (let k = 0; k < sim.nc; k++) sim.L[k] *= .992; } }
  else if (L > .6 && strk && Math.random() < dt * .55) sc.drop(sc.bp.x, sc.bp.y - .03, .05, rnd(-.1, .1), 0, rnd(.05, .4), .006);
}
function toolStep(dt) {
  const t = sc.tool[G.tool], off = G.tool === 'lamp' ? ptr.off * .6 : ptr.off, h = sc.pick(ptr.x, ptr.y - off), wall = h.wall, x = clamp(h.x, -1.3, 1.3), X = (x + 1.3) / CS, Y = wall ? h.y / CS : 0; for (const k in sc.tool) sc.tool[k].visible = k === G.tool && (ptr.down || G.tool === 'lamp');
  if (wall) { t.position.set(x, Math.min(h.y, 2.8), .01); t.rotation.set(0, 0, G.tool === 'scrape' ? Math.sin(G.time * 20) * .05 : 0); } else { t.position.set(x, .012, h.z); t.rotation.set(G.tool === 'rag' ? -Math.PI / 2 : 0, 0, 0); }
  const L = sc.U.uLamp; L.value = lerp(L.value, G.tool === 'lamp' ? 1 : 0, .12); if (G.tool === 'lamp') { if (wall) sc.U.uLampP.value.set(x, h.y); hiss(900, 0); return; }
  if (!ptr.down) { hiss(900, 0); G.lt = null; return; } const p = G.lt || { x: X, y: Y }; const m = Math.hypot(X - p.x, Y - p.y) * CS;
  if (G.tool === 'scrape' && wall) { const n = sim.scrape(p.x, p.y, X, Y); if (n) { FX.chip(); sc.chip(x, h.y, Math.min(6, 1 + n / 14 | 0)); } hiss(2600, clamp(m / dt * .05, 0, .16)); }
  else if (G.tool === 'spray' && wall) { sim.spray(X, Y, 30, dt); G.sprayed += dt; hiss(5200, .1); if (Math.random() < .5) sc.drop(x + rnd(-.1, .1), h.y + rnd(-.1, .1), .1, 0, 0, -.6, .002, true); if (sim.W[(Y | 0) * NX + (X | 0)] > 1.5) scold('water', 1, 10); }
  else if (G.tool === 'rag') {
    t.rotation.z += Math.sin(G.time * 24) * .12; let got = wall ? sim.wipe(X, Y, 15, dt * (.5 + Math.min(2, m * 40))) / 60 : sc.wipeFloor(x, h.z, .12, dt * (.35 + Math.min(1.6, m * 34)));
    for (const o of sc.props) for (const s of o.spots.slice()) { s.getWorldPosition(sc.ps); const w = sc.ps.clone(), [a, b] = sc.project(w.x, w.y, w.z); if (Math.hypot(a - ptr.x, b - ptr.y + off) < 46) { s.scale.multiplyScalar(1 - dt * 7); if (s.scale.x < .003) { o.g.remove(s); o.spots.splice(o.spots.indexOf(s), 1); got += 2; } } }
    G.wiped = (G.wiped || 0) + got; if (G.wiped > 22) { G.wiped = 0; G.pat = mTot(G.pat + 2.2); if (G.debt) { G.debt = null; G.pat = mTot(G.pat + 5); say('clean', 'ok', 2.6); } pop('Sạch rồi', ptr.x, ptr.y - 80); } hiss(1500, clamp(m / dt * .06, 0, .14));
  }
  G.lt = { x: X, y: Y };
}
function simEvents() {
  for (const e of sim.ev) {
    const x = e.x * CS - 1.3, y = e.y * CS;
    if (e.t === 'run') { if (strk) strk.run = 1; scold('run', 1.1, 9); } else if (e.t === 'puddle') { const k = sc.splat(x, rnd(.025, .06), .012 + .006 * Math.min(4, e.m)); FX.drop(); if (k === 'floor') scold('floor', .7, 9); }
    else if (e.t === 'peel') { sc.chip(x, y, 22); FX.chip(); FX.bad(); scold('peel', 5, 5); } else if (e.t === 'straw') scold('straw', .9, 12); else if (e.t === 'scraped') { const [a, b] = sc.project(x, y, 0); pop('Bong sạch', a, b); FX.good(); G.scraped++; }
  } sim.ev.length = 0;
}
function catStep(dt) {
  const c = sc.cat; if (!c.visible) { if (G.job.cat && (G.catT -= dt) < 0) { c.visible = true; c.position.set(-1.6, 0, rnd(.55, 1.05)); G.catHit = 0; G.paw = 0; G.pd = 0; G.catRun = 0; FX.meow(); } return; }
  if (G.shakeAt && G.time > G.shakeAt && Math.abs(c.position.x) < 1.05) { G.shakeAt = null; catShakeStart(c); }
  if (G.catShake > 0) { G.catShake -= dt; c.rotation.x = Math.sin(G.time * 48) * .38; if ((G.shakeDrop += dt) > .03) { G.shakeDrop = 0; const sd = Math.random() < .5 ? -1 : 1; sc.drop(c.position.x + rnd(-.12, .12), .34, c.position.z, rnd(-.9, .9), rnd(.4, 1.5), sd * rnd(.45, .9), rnd(.006, .013)); } if (G.catShake <= 0) { c.rotation.x = 0; sc.shakeOffCat(); G.catRun = 1.6; } return; }
  if (G.catRun > 0) G.catRun -= dt;
  const v = G.catRun > 0 ? 1.3 : .3; c.position.x += v * dt; const a = c.position.x * 26; const ax = sc.catAxis || 'z'; sc.legs.forEach((l, i) => l.rotation[ax] = Math.sin(a + (i % 3 ? Math.PI : 0)) * .5); c.position.y = Math.abs(Math.sin(a)) * .006;
  const gx = (c.position.x + 1.3) * 50 | 0, gz = c.position.z * 50 | 0; if (gx >= 0 && gx < 130) { if (sc.FG[gz * 130 + gx] > .2) { if (!G.paw) scold('paw', 1.5, 5); G.paw = 9; } if (G.paw > 0 && (G.pd += v * dt) > .075) { G.pd = 0; G.paw--; sc.splat(c.position.x, c.position.z + (G.paw & 1 ? .035 : -.035), .009); } }
  if (c.position.x > 1.6) { c.visible = false; G.catT = rnd(45, 80); }
}
function catShakeStart(c) { // giũ lông: vôi văng cả lên tường
  G.catShake = 1.1; G.shakeDrop = 0; FX.yowl(); const cx = (c.position.x + 1.3) / CS; for (let i = 0; i < 9; i++) sim.blotch(cx + rnd(-60, 60), rnd(30, 120), rnd(3, 8), rnd(.5, 1.1));
  const [a, b] = sc.project(c.position.x, .5, c.position.z); pop('Mướp giũ vôi!', a, b, 'gold'); scold('cat', 3, 1);
}
function kidStep(dt) {
  if (!G.job.kid || (G.kidT -= dt) > 0) return; if (sim.prog.wet < .06) { G.kidT = 6; return; }
  for (let i = 0; i < 400; i++) { const x = rnd(40, NX - 60) | 0, y = rnd(100, 210) | 0, c = y * NX + x; if (!sim.K[c] && sim.W[c] > .25) { G.kidT = 999; FX.giggle(); if (sc.poseKid(1.45, 1.1, -1.9, 0, true)) { G.kidRun = { x, y, t: 0, phase: 'in', px: 1.45, pz: 1.1 }; const [a, b] = sc.project(.9, 1.1, .8); pop('Cu Tí tới! Chạm để đuổi', a, b, 'gold'); } else { $('kid').className = 'on'; setTimeout(() => $('kid').className = '', 2600); kidSlap(x, y); } return; } } G.kidT = 8;
}
function kidSlap(x, y) { sim.hand(x, y, -.25, .85); sim.hand(x + 34, y + rnd(-6, 8), .3, .85); FX.plop(); FX.giggle(); say('kid', 'mad', 3.2); const [a, b] = sc.project(x * CS - 1.3, y * CS, 0); pop('Chụt! In tay rồi', a, b); }
function kidMove(dt) { // chạy vô 1,6 s, đập tường, chạy biến
  const k = G.kidRun; if (!k) return; k.t += dt; const tx = k.x * CS - 1.3 + .08, tz = .3;
  if (k.phase === 'in') { const u = Math.min(1, k.t / 1.6); k.px = lerp(1.45, tx, u); k.pz = lerp(1.1, tz, u); sc.poseKid(k.px, k.pz, Math.atan2(tx - 1.45, tz - 1.1), k.t, true); if (u >= 1) { k.phase = 'slap'; k.t = 0; kidSlap(k.x, k.y); } }
  else if (k.phase === 'slap') { sc.poseKid(tx, tz, Math.PI, k.t, false, true); if (k.t > .5) { k.phase = 'out'; k.t = 0; k.fx = tx; k.fz = tz; FX.giggle(); } }
  else { const u = k.t / 1.1; k.px = lerp(k.fx, 1.6, u); k.pz = lerp(k.fz, 1.2, u); sc.poseKid(k.px, k.pz, Math.atan2(1.6 - k.fx, 1.2 - k.fz), k.t, true); if (u >= 1) { sc.hideKid(); G.kidRun = null; } }
}
function kidShoo(sx, sy) { // chạm trúng khi nó chưa tới tường thì đuổi được
  const k = G.kidRun; if (!k || k.phase !== 'in') return false; const [a, b] = sc.project(k.px, .6, k.pz); if (Math.hypot(sx - a, sy - b) > Math.max(48, sc.ppm * .38)) return false;
  k.phase = 'out'; k.t = 0; k.fx = k.px; k.fz = k.pz; FX.good(); G.pat = mTot(G.pat + 4); pop('Đi chỗ khác chơi!', a, b, 'gold'); own(`Ừ, đuổi nó đi giùm ${PEOPLE[G.job.who].t}.`, 'happy', 2.4); return true;
}
const GUIDE = () => {
  const L = sim.load, left = sim.blobs.filter(b => !b.gone).length, p = sim.prog;
  if (left) return G.tool === 'scrape' ? `Miết sủi lên mảng vôi rộp cho rụng hết, còn ${left} mảng` : 'Còn vôi cũ rộp. Chọn Sủi cạo trước, không thì vôi mới rụng theo';
  if (p.cover < .02 && G.sprayed < 2.2) return G.tool === 'spray' ? 'Rà vòi xịt khắp tường cho ẩm đều' : 'Chọn Xịt ẩm: tường khô hút nước nhanh, vôi dễ loang';
  if (G.tool !== 'broom' && p.cover < .6) return 'Chọn Chổi để bắt đầu quét'; if (sim.settle > .55) return 'Vôi đang lắng đáy. Khoắng chổi qua lại trong thùng cho đều';
  if (st.dip) return L < .75 ? 'Giữ yên cho chổi ngấm tới vạch xanh' : L > 1.12 ? 'Đẫm quá! Khoắng ngang để gạt bớt vào thành thùng' : 'Vừa rồi, đưa lên tường'; if (L < .22 && p.cover < .62) return 'Giữ ngón tay trên thùng vôi để nhúng chổi';
  if (p.cover < .56) return 'Lớp lót: quét ngang, tay đều, gối mép lên đường còn ướt'; if (p.cover < .7 && p.wet > .08) return 'Bấm Trà đá chờ khô. Vôi ướt nhìn trong, khô mới trắng'; if (p.cover < .8) return 'Lớp phủ: quét dọc, vuông góc lớp lót'; if (p.wet > .03) return 'Bấm Trà đá cho tường khô hẳn'; return 'Lau sàn, lau chỗ lem rồi bấm Xong';
};
function hud() {
  const j = G.job, c = 480 + Math.floor(G.clock); $('clk').textContent = `${c / 60 | 0}:${String(c % 60).padStart(2, '0')}`; const e = 480 + j.mins; $('end').textContent = `hẹn ${e / 60 | 0}:${String(e % 60).padStart(2, '0')}`; $('clk').classList.toggle('late', G.clock > j.mins);
  $('med').style.setProperty('--pp', G.pat + '%'); $('med').style.setProperty('--pc', G.pat > 60 ? '#4fd08a' : G.pat > 30 ? '#ffc531' : '#ff4a28'); $('hf').className = 'face ' + mood(); const cv = clamp(sim.prog.cover / .88); $('cov').style.width = cv * 100 + '%'; $('covn').textContent = `Độ phủ ${Math.round(cv * 100)}%`; $('patn').textContent = `${PEOPLE[j.who].name} ${G.pat > 72 ? 'vui vẻ' : G.pat > 45 ? 'hơi cau mày' : G.pat > 20 ? 'đang bực' : 'sắp đuổi thợ'}`;
  const left = sim.blobs.filter(b => !b.gone).length, help = j.guide || left && G.tool === 'scrape'; $('hint').hidden = !help || G.state !== 'play' || Tut.on; if (help) { const t = GUIDE(); if ($('hint').textContent !== t) $('hint').textContent = t; }
}
function gauge() {
  const show = G.state === 'play' && G.tool === 'broom', g = $('load'); g.hidden = !show; if (!show) return; const [x, y] = sc.project(sc.bucket.position.x, .02, sc.bucket.position.z), L = sim.load; g.style.transform = `translate(${Math.round(Math.min(x + sc.ppm * .27, sc.W - 36))}px,${Math.round(y - 122)}px)`; $('lv').style.height = clamp(L / 1.5) * 100 + '%'; g.classList.toggle('over', L > 1.02); g.classList.toggle('low', L < .2); $('set').style.opacity = clamp((sim.settle - .4) * 2.5);
}
// trình diễn ở màn chờ: tự quét
const demo = { t: 0, x: 30, y: 60, d: 1 };
function demoStep(dt) {
  if (demo.x > NX - 16) { demo.x = 30; demo.t = 0; sim.reset({ masks: masks(JOBS[0]), flakes: 0, mix: 2.2, seed: 9 }); } sim.concBrush = 1.15; for (let i = 0; i < sim.nc; i++) sim.L[i] = Math.max(sim.L[i], .85); const s = 2.1 * dt / CS, y1 = clamp(demo.y + s * demo.d, 34, NY - 32); sim.stroke(demo.x, demo.y, demo.x + .25, y1, dt); demo.x += .25; demo.y = y1; if (y1 <= 34 || y1 >= NY - 32) { demo.d *= -1; sim.stroke(demo.x, demo.y, demo.x + 14, demo.y, dt); demo.x += 14; } Object.assign(st, { x: demo.x * CS - 1.3, y: demo.y * CS, z: .012, press: true, dip: 0 });
}
let last = 0, slow = 0, hudT = 0;
function frame(t) {
  requestAnimationFrame(frame); tick(Math.min(.05, (t - last) / 1000 || .016), t); last = t;
}
function tick(dt) {
  G.time = (G.time || 0) + dt; if (!sc.lowRes && G.time > 3) { slow = dt > .036 ? slow + 1 : Math.max(0, slow - .5); if (slow > 45) { sc.lowRes = true; sc.r.shadowMap.enabled = false; sc.s.traverse(o => { if (o.material && !o.material.isShaderMaterial) o.material.needsUpdate = true; }); sc.resize(); } }
  if (G.state === 'title' || G.state === 'prep') { if (G.state === 'title') demoStep(dt); sim.step(dt); sim.ev.length = 0; }
  else if (G.state === 'play') {
    G.clock += dt; G.bud = Math.min(6, G.bud + dt * 1.1); sc.U.uHint.value = sim.blobs.some(b => !b.gone) ? .28 + .22 * Math.sin(G.time * 5) : 0; if (G.tool === 'broom') { broomStep(dt); sc.U.uLamp.value *= .85; for (const k in sc.tool) sc.tool[k].visible = false; } else toolStep(dt); sim.step(dt); simEvents(); catStep(dt); kidStep(dt); kidMove(dt);
    G.idle = ptr.down ? 0 : G.idle + dt; if (G.idle > 30) { G.idle = 0; scold('idle', 1.5, 12); } if (G.debt && G.time > G.debt) { G.debt = null; own(`Hứa rồi mà ${PEOPLE[G.job.who].m} có làm đâu!`, 'mad', 3); G.pat = mTot(G.pat - 5); }
    if (!G.late && G.clock > G.job.mins) { G.late = true; scold('late', 6, 1); } if (G.pat <= 0) fired();
  } else if (G.state === 'break') { hiss(900, 0); st.press = false; st.dip = 0; st.z = .25; for (let i = 0; i < 4; i++) sim.step(.05); simEvents(); G.clock += TeaBreak.tick(); } // ngồi bao lâu tuỳ người chơi, chủ nhà lo phần nhắc (teabreak.js)
  else if (G.state === 'inspect') inspectStep(dt);
  else if (G.state === 'help') hiss(900, 0); // đang xem bảng đồ nghề: game đứng yên
  else if (G.state === 'over') sc.poseOwner(-.35, 1.25, 0, null, (G.time || 0), 'rage', $('own').classList.contains('talk'));
  if (sayT > 0 && (sayT -= dt) <= 0) { $('own').classList.remove('on', 'talk'); $('chips').hidden = true; }
  sc.fanOn = G.state === 'break' || G.job.id === 'khach'; sc.poseBroom(st, dt); sc.stepDrops(dt, hitDrop); shake = Math.max(0, shake - dt); $('gl').style.transform = shake ? `translate(${rnd(-5, 5) * shake * 3}px,${rnd(-4, 4) * shake * 3}px)` : ''; TeaBreak.frame(dt) || sc.render(dt, G.time);
  if (G.state !== 'title') { gauge(); if ((hudT += dt) > .15 && G.state !== 'prep') { hudT = 0; hud(); } } Tut.tick(dt); ptr.px = ptr.x; ptr.py = ptr.y;
}
function goBreak() { if (G.state !== 'play') return; if (sim.prog.wet < .004) { pop('Tường khô rồi, quét tiếp', innerWidth / 2, 220); return; } endStroke(); G.state = 'break'; $('tea').hidden = false; say('tea', 'ok', 3); TeaBreak.enter(); }
function endBreak() { G.state = 'play'; G.idle = 0; $('tea').hidden = true; FX.good(); TeaBreak.leave(); }
function fired() { hiss(900, 0); G.state = 'over'; clearActors(); sc.setOwner(G.job.who); sc.broom.visible = false; own(line('quit', G.job.who), 'rage', 6); FX.bad(); shake = .6; setTimeout(() => result(null), 2600); }

// ---------- nghiệm thu ----------
function score() {
  const r = sim.inspect(), j = G.job, fl = sc.floorDirt(), k = {};
  k.cover = clamp((r.mean - .5) / .33) * (1 - Math.min(.7, r.miss * 1.6)); k.even = clamp(1 - (r.std - .045) / .2) * clamp(1 - (r.fine - .05) / .16, .3); k.runs = clamp(1 - r.runs / 14) * clamp(1 - r.crack * 4, .1) * clamp(1 - r.holes / 1100, .1); k.lem = clamp(1 - Math.max(0, r.lem - ease().lemFree) / 520); k.floor = clamp(1 - fl / 420); k.neat = clamp(1 - r.straws * .12 - sc.props.reduce((a, p) => a + p.spots.length, 0) * .06 - (r.wet > .04 ? .5 : 0));
  const F = ease().forgive; for (const x in k) k[x] = 1 - (1 - k[x]) * F;
  let s = 34 * k.cover + 22 * k.even * Math.min(1, k.cover + .15) + 14 * k.runs + 12 * k.lem + 12 * k.floor + 6 * k.neat; if (k.cover < .35) s = Math.min(s, 40); s = Math.round(s); return { r, k, fl, s, stars: s >= 86 ? 3 : s >= 73 ? 2 : s >= 56 ? 1 : 0, spots: sc.props.reduce((a, p) => a + p.spots.length, 0) };
}
function clearActors() { G.kidRun = null; G.shakeAt = null; G.catShake = 0; sc.hideKid(); sc.cat.rotation.x = 0; }
function inspect() {
  if (G.state !== 'play') return; if (sim.prog.cover < .2) { own(`Quét được mấy chổi mà kêu nghiệm thu? ${PEOPLE[G.job.who].m === 'chú em' ? 'Chú em' : 'Làm'} tiếp đi!`, 'mad', 3); return; }
  endStroke(); hiss(900, 0); if (sim.peelTape()) FX.tape(); G.res = score(); const { r, k, fl } = G.res, q = [], W = o => [o.x * CS - 1.3, o.y * CS];
  const F = ease().forgive; if (r.wet > .04 / F) q.push(['i_wet', 0, 1.3, 'mad']); if (r.miss > .02 + (1 - F) * .25) q.push(['i_miss', ...W(r.worst), 'mad']); else if (k.even < .55) q.push(['i_even', ...W(r.worst), 'mad']); if (r.runAt && r.runs > 0) q.push(['i_run', ...W(r.runAt), 'mad']); if (r.crack > .02) q.push(['i_crack', .1, 1.5, 'mad']); if (r.lem > Math.max(60 / F, ease().lemFree) && r.lemAt) q.push(['i_lem', ...W(r.lemAt), 'mad']); if (r.straws) q.push(['i_straw', ...W(sim.straws[0]), 'mad']); if (fl > 60 / F) q.push(['i_floor', 0, .25, 'mad']); if (G.res.stars === 3) { const wet = q.filter(x => x[0] === 'i_wet'); q.length = 0; q.push(...wet); } // đã xuất sắc thì đừng bắt bẻ
  if (q.length < 3) q.push(['i_ok', .2, 1.7, 'happy']);
  G.q = q.slice(0, 4); G.qi = -1; G.qt = 1.8; G.state = 'inspect'; $('hint').hidden = true;  $('bar').hidden = true; $('load').hidden = true; for (const x in sc.tool) sc.tool[x].visible = false; sc.broom.visible = false; sc.cat.visible = false; clearActors(); G.lx = -1; G.ly = 1.8; sc.setOwner(G.job.who); own(line('inspect', G.job.who), 'ok', 2.4);
}
function inspectStep(dt) {
  sim.step(dt); const U = sc.U; U.uLamp.value = lerp(U.uLamp.value, 1, .06); G.qt -= dt; const c = G.q[G.qi]; if (c) { G.lx = lerp(G.lx, c[1], .07); G.ly = lerp(G.ly, c[2], .07); } else { G.lx += dt * .9; G.ly = 1.7 + Math.sin(G.time * 2) * .3; } U.uLampP.value.set(G.lx, G.ly);
  sc.poseOwner(clamp(G.lx - .95, -1.05, -.6), .9, .45, (G.aim ??= new W3()).set(G.lx, G.ly, .02), G.time, c ? c[3] : 'ok', $('own').classList.contains('talk'));
  const m = $('ring'); if (c && c[3] === 'mad' && G.qt < 1.9) { const [x, y] = sc.project(c[1], c[2], 0); m.removeAttribute('hidden'); m.style.transform = `translate(${x}px,${y}px)`; } else m.setAttribute('hidden', '');
  if (G.qt < 0) { if (++G.qi >= G.q.length) { m.setAttribute('hidden', ''); result(G.res); return; } G.qt = 2.7; const n = G.q[G.qi]; own(line(n[0], G.job.who), n[3], 3); if (n[3] === 'mad') FX.bad(); else FX.good(); }
}
function result(R) {
  sc.hideOwner();
  const j = G.job, rows = []; G.state = 'result'; $('hud').hidden = $('bar').hidden = $('load').hidden = $('tea').hidden = true; $('own').className = ''; $('hint').hidden = true; let pay = 0, stars = 0;
  if (!R) { rows.push(['Bị đuổi giữa chừng', 'Không có tiền công', 0]); if (G.cost) rows.push(['Bạt, băng keo', 'Tiền đã bỏ ra', -G.cost]); pay = -G.cost; }
  else {
    const { r, k, fl } = R; stars = R.stars; const P = j.pay, cut = (v, m) => -Math.round(P * m * (1 - v) / 5) * 5; rows.push(['Tiền công khoán', j.limeName, P]);
    rows.push(['Độ phủ', r.miss > .02 ? `${Math.round(r.miss * 100)}% còn lòi tường cũ` : 'Kín hết', cut(k.cover, .4)], ['Đều màu', k.even > .8 ? 'Phẳng, không loang' : k.even > .5 ? 'Hơi loang' : 'Chỗ đậm chỗ nhạt', cut(k.even, .25)], ['Mặt tường', [r.runs && `${r.runs} vệt chảy`, r.crack > .01 && 'nứt chân chim', r.holes > 5 && 'tróc mảng', r.straws && `${r.straws} cọng đót`, r.wet > .04 && 'còn ướt'].filter(Boolean).join(', ') || 'Mịn', cut(k.runs * .8 + k.neat * .2, .2)], ['Lem gỗ, ổ điện', r.lem > 4 ? `${Math.round(r.lem)} cm²` : 'Sạch', cut(k.lem, .15)], ['Sàn nhà', fl > 8 ? `Dính ${Math.round(fl)} cm²` : 'Sạch bong', cut(k.floor, .18)]);
    if (R.spots) rows.push(['Dính đồ đạc', `${R.spots} vết`, -10 * Math.min(8, R.spots)]); if (G.catHit) rows.push(['Tắm cho mèo Mướp', '', -20]); const lt = G.clock - j.mins; if (lt > 1) rows.push(['Trễ hẹn', `${Math.round(lt)} phút`, -Math.min(120, Math.ceil(lt / 10) * 10)]); if (G.tip) rows.push(['Tiền trà nước', 'Quét đẹp tay', G.tip]); if (stars === 3) rows.push(['Chủ nhà thưởng', '', Math.round(P * .15 / 5) * 5]); if (G.cost) rows.push(['Bạt, băng keo', '', -G.cost]); pay = Math.max(0, rows.reduce((a, b) => a + b[2], 0));
  }
  G.payout = pay; G.rs = stars; $('rf').innerHTML = faceSVG(PEOPLE[j.who]); $('rf').className = 'face ' + (!R ? 'rage' : ['rage', 'ok', 'happy', 'happy'][stars]); const q = R ? line('end' + stars, j.who) : line('quit', j.who); $('rq').textContent = q; speak(q, j.who);
  requestAnimationFrame(fit); $('rs').textContent = R ? `${R.s} điểm` : 'Bị cho nghỉ'; $('seal').innerHTML = !R ? 'ĐUỔI<br>THỢ' : ['CHƯA<br>ĐẠT', 'TẠM<br>ĐƯỢC', 'ĐẠT', 'XUẤT<br>SẮC'][stars]; $('rst').innerHTML = [0, 1, 2].map(i => starSVG(i < stars)).join(''); $('rst').setAttribute('aria-label', `${stars} trên 3 sao`); for (let i = 0; i < stars; i++) setTimeout(() => FX.star(i), 330 + i * 250); setTimeout(() => FX.plop(), 1250);
  $('rows').innerHTML = rows.map(a => `<li><span>${a[0]}<small>${a[1]}</small></span><b class="${a[2] < 0 ? 'neg' : a[2] ? '' : 'nil'}">${a[2] < 0 ? '−' : a[2] > 0 ? '+' : ''}${a[2] ? vnd(Math.abs(a[2])) : R ? 'không trừ' : '0k'}</b></li>`).join(''); { const t0 = performance.now(), f = t => { const k = clamp((t - t0 - 500) / 900); $('sum').textContent = (pay < 0 ? '−' : '') + vnd(Math.abs(pay) * k); if (k < 1 && G.state === 'result') requestAnimationFrame(f); }; f(t0 + 1e4); if (pay > 0) requestAnimationFrame(f); } $('fix').hidden = !R || stars === 3; $('fix').textContent = stars ? 'Xin sửa thêm' : 'Quét lại'; $('take').textContent = R ? 'Nhận tiền' : 'Về nhà'; $('again').hidden = !!R; $('res').hidden = false; $('res').scrollTop = 0;
}
function fix() { sc.hideOwner(); $('res').hidden = true; $('hud').hidden = $('bar').hidden = false; G.state = 'play'; G.idle = 0; G.pat = Math.max(35, G.pat); setTool('broom'); hud(); }
function take() { S.money = Math.max(0, S.money + G.payout); S.stars[G.job.id] = Math.max(S.stars[G.job.id] || 0, G.rs); save(); if (G.payout > 0) FX.cash(); if (G.rs && sel < JOBS.length - 1 && JOBS[sel].id === G.job.id) sel++; wipe(title); }

// ---------- màn chọn nhà, pha vôi ----------
const unlocked = i => !i || (S.stars[JOBS[i - 1].id] || 0) > 0;
const fitTitle = () => { const H = innerHeight; sc.resize(Math.round(H * .1), Math.round(H * .3)); }, fitPrep = () => sc.resize(24, Math.round(innerHeight * .5));
function pickJob(i, go) { sel = clamp(i, 0, JOBS.length - 1); const L = $('jobs'), e = L.children[sel]; if (go !== false) L.scrollTo({ left: e.offsetLeft - (L.clientWidth - e.offsetWidth) / 2, behavior: go }); [...L.children].forEach((c, k) => c.classList.toggle('sel', k === sel)); $('take0').disabled = !unlocked(sel); $('take0').textContent = unlocked(sel) ? `Nhận việc ${vnd(JOBS[sel].pay)}` : 'Chưa mở'; $('prevJ').disabled = !sel; $('nextJ').disabled = sel === JOBS.length - 1; }
function shop() { $('ups').innerHTML = UPS.map(u => `<div class="paper">${ico({ choi: 'broom', luoi: 'filter', loa: 'loa' }[u.id])}<span><strong>${u.n}</strong><small>${u.d}</small></span><button class="btn gold" data-u="${u.id}" id="up-${u.id}" ${S.up[u.id] || S.money < u.c ? 'disabled' : ''}>${S.up[u.id] ? 'Đã sắm' : vnd(u.c)}</button></div>`).join(''); $('cash').innerHTML = ico('coin') + `<span>${vnd(S.money)}</span>`; }
function title() {
  G.state = 'title'; G.job = JOBS[0]; for (const i of ['prep', 'res', 'hud', 'bar', 'load', 'tea', 'hint', 'shop', 'guide']) $(i).hidden = true; $('own').className = ''; $('title').hidden = false; shop();
  $('jobs').innerHTML = JOBS.map((j, i) => { const s = S.stars[j.id] || 0, ok = unlocked(i); return `<button class="job" data-j="${i}" id="job${i}" aria-label="${j.title}"><span class="art">${cardArt(j)}</span>${ok ? '' : `<span class="lk">${ico('lock')}</span>`}<span class="ss" role="img" aria-label="${s} trên 3 sao">${[0, 1, 2].map(k => starSVG(k < s)).join('')}</span><span class="nm">${j.title}</span><span class="nt">${ok ? j.note : 'Đạt 1 sao ở nhà trước để mở'}</span></button>`; }).join('');
  sc.build({ ...JOBS[0], props: [['stool', -.98, .6, .3], ['pot', 1.0, .5]] }, { tarp: false }); sim.reset({ masks: masks(JOBS[0]), flakes: 0, mix: 2.2, seed: 9 }); demo.x = 30; demo.y = 60; demo.d = 1; setTool('broom'); fitTitle(); pickJob(sel, 'instant');
}
const MIX = m => m < 1.7 ? ['Đặc sệt', 'Che nhanh nhưng dễ sọc, khô xong nứt chân chim'] : m < 2.2 ? ['Hơi đặc', 'Che tốt, quét mỏng tay thôi'] : m <= 3.2 ? ['Vừa tay', 'Sánh như sữa, hai lớp là kín'] : m <= 4.3 ? ['Hơi loãng', 'Dễ quét, chắc phải ba lớp'] : ['Loãng như nước gạo', 'Chảy ròng ròng, quét hoài không trắng'];
function prep(j) {
  audio(); G.state = 'prep'; G.job = j; $('title').hidden = true; $('prep').hidden = false; $('prep').scrollTop = 0; const p = S.prep?.v === 2 ? S.prep : { mix: 2.6, filter: true, pick: true, tarp: false, tape: false }; $('pt').textContent = j.title; $('pn').textContent = `${j.limeName}. ${j.sky}. ${j.flakes} mảng vôi cũ bị rộp. Xong trước ${(480 + j.mins) / 60 | 0}:${String((480 + j.mins) % 60).padStart(2, '0')}.` + Tut.prepNote(j); $('mix').value = p.mix; for (const k of ['filter', 'pick', 'tarp', 'tape']) $(k).checked = p[k]; mixUI(); fit(); setup(j, { mix: 2.6 }); setTool('broom'); Object.assign(st, { x: .1, y: 1.1, z: .25, press: false, dip: 0 }); fitPrep();
}
function mixUI() { const m = +$('mix').value, [a, b] = MIX(m); $('mv').textContent = `1 vôi : ${m.toLocaleString('vi-VN')} nước`; $('md').textContent = `${a}. ${b}.`; $('limeY').setAttribute('transform', `translate(0 ${(24 + 62 * (m - 1) / 5).toFixed(1)})`); }
const readPrep = () => ({ v: 2, mix: +$('mix').value, filter: $('filter').checked, pick: $('pick').checked, tarp: $('tarp').checked, tape: $('tape').checked });

// ---------- co bảng cho vừa màn hình, khỏi phải cuộn ----------
function fit() {
  for (const [o, i, extra] of [['res', '#res .in', 0], ['shop', '#shop .board', 40], ['prep', '#prep .board', 46], ['guide', '#guide .board', 40]]) {
    const box = $(o), el = document.querySelector(i); el.style.zoom = ''; el.style.minHeight = ''; if (box.hidden) continue;
    if (o === 'res') el.style.minHeight = '0';
    const room = o === 'prep' ? innerHeight : box.clientHeight;
    for (let n = 0, z = 1; n < 3; n++) { const need = el.offsetHeight * z + extra; if (need <= room + 1) break; z *= room / need; el.style.zoom = z; }
    if (o === 'res' && !el.style.zoom) el.style.minHeight = '';
  }
}

// ---------- khởi động ----------
function boot(d) {
  load(d); if (!window.THREE) { $('err').hidden = false; $('err').textContent = 'Không tải được thư viện 3D. Kiểm tra mạng rồi mở lại trang.'; return; }
  try { sc = G.sc = new Scene3($('gl'), sim); } catch (e) { $('err').hidden = false; $('err').textContent = 'Máy này không bật được đồ hoạ 3D (WebGL), thử trình duyệt khác nhé.'; return; }
  $('tools').innerHTML = TOOLS.map(([k, n]) => `<button data-t="${k}" id="t-${k}" aria-pressed="false">${ico(k)}<span>${n}</span></button>`).join(''); document.body.insertAdjacentHTML('afterbegin', DEFS); materials(); for (const [i, k] of [['shopB', 'shop'], ['snd', S.sound ? 'on' : 'off'], ['prevJ', 'back'], ['nextJ', 'next'], ['back', 'back'], ['quit', 'back'], ['cn', 'coin']]) $(i).innerHTML = ico(k); for (const k of ['filter', 'pick', 'tarp', 'tape']) $(k).insertAdjacentHTML('afterend', ico(k)); $('teaB').innerHTML = ico('tea') + '<span>Trà đá</span>'; $('chk').innerHTML = ico('done') + '<span>Xong</span>';
  const g = $('gl'), pt = e => { ptr.x = e.clientX; ptr.y = e.clientY; };
  g.addEventListener('pointerdown', e => { audio(); if (ac?.state === 'suspended') ac.resume(); if (ptr.down && e.pointerId !== ptr.id) return; ptr.id = e.pointerId; try { g.setPointerCapture(e.pointerId); } catch (x) { } pt(e); ptr.px = ptr.x; ptr.py = ptr.y; ptr.off = e.pointerType === 'mouse' ? 22 : 62; ptr.down = true; G.lt = null; ptr.bucket = G.state === 'play' && inBucket(ptr.x, ptr.y); if (G.state === 'play' && kidShoo(ptr.x, ptr.y)) ptr.down = false; });
  g.addEventListener('pointermove', e => { if (e.pointerId === ptr.id || !ptr.down) pt(e); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) g.addEventListener(k, e => { if (e.pointerId === ptr.id) ptr.down = false; }); g.addEventListener('contextmenu', e => e.preventDefault()); g.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  $('tools').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) setTool(b.dataset.t); }); $('teaB').onclick = goBreak; $('stopTea').onclick = endBreak; $('chk').onclick = inspect; $('fix').onclick = fix; $('take').onclick = take; $('again').onclick = () => wipe(() => { $('res').hidden = true; prep(G.job); }); $('quit').onclick = () => { hiss(900, 0); wipe(title); }; $('back').onclick = () => wipe(title);
  $('take0').onclick = () => { audio(); if (unlocked(sel)) wipe(() => prep(JOBS[sel])); }; $('prevJ').onclick = () => pickJob(sel - 1, 'smooth'); $('nextJ').onclick = () => pickJob(sel + 1, 'smooth'); $('shopB').onclick = () => { audio(); shop(); $('shop').hidden = false; fit(); }; $('shopX').onclick = () => $('shop').hidden = true;
  let scT; $('jobs').addEventListener('scroll', () => { clearTimeout(scT); scT = setTimeout(() => { const L = $('jobs'), m = L.scrollLeft + L.clientWidth / 2; let b = 0, bd = 1e9; [...L.children].forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - m); if (d < bd) { bd = d; b = i; } }); if (b !== sel) pickJob(b, false); }, 60); }, { passive: true });
  $('jobs').addEventListener('click', e => { const b = e.target.closest('[data-j]'); if (b) { audio(); const i = +b.dataset.j; if (i !== sel) pickJob(i, 'smooth'); else if (unlocked(i)) wipe(() => prep(JOBS[i])); } }); $('ups').addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (!b) return; const u = UPS.find(u => u.id === b.dataset.u); if (S.money >= u.c && !S.up[u.id]) { audio(); S.money -= u.c; S.up[u.id] = true; save(); FX.cash(); shop(); } });
  $('snd').onclick = () => { S.sound = !S.sound; save(); if (S.sound) audio(); else { hiss(900, 0); if (swG) swG.gain.value = 0; try { speechSynthesis.cancel(); } catch (e) { } } $('snd').innerHTML = ico(S.sound ? 'on' : 'off'); };
  $('mix').oninput = mixUI; $('go').onclick = () => { S.prep = readPrep(); save(); wipe(() => start(G.job, S.prep)); };
  $('c1').onclick = () => { G.debt = G.time + 16; $('chips').hidden = true; say('r_lau', 'ok', 2.2); if (G.about !== 'run') setTool('rag'); }; $('c2').onclick = () => { $('chips').hidden = true; if (Math.random() < .4) { G.pat = mTot(G.pat + 7); say('r_art_ok', 'happy', 2.6); } else { G.pat = mTot(G.pat - 3); say('r_art_no', 'rage', 2.6); } };
  addEventListener('keydown', e => { if (G.state === 'title' && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); pickJob(sel + (e.key === 'ArrowLeft' ? -1 : 1), 'smooth'); } if (G.state !== 'play') return; const i = '12345'.indexOf(e.key); if (i >= 0) setTool(TOOLS[i][0]); }); addEventListener('resize', () => { fit(); if (G.state === 'title') fitTitle(); else if (G.state === 'prep') fitPrep(); else sc.resize(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { ptr.down = false; hiss(900, 0); } });
  TeaBreak.init({ G, sim, wipe, pop, say, FX, tone, burst, hurt: () => ease().hurt, loa: () => !!S.up.loa });
  Tut.init({ G, sim, save, fit, S: () => S }); $('kid').innerHTML = KID; title();
  // model Blender nap sau, xong thi dung lai phong cho dung do
  assetReady(() => { if ((G.state === 'title' || G.state === 'prep') && sc.lastJob) sc.build(sc.lastJob, sc.lastOpt); });
  loadAssets(); Object.assign(G, { FX, own, tick, start, JOBS, prep, inspect, score, ptr, setTool, title, result, S: () => S, goBreak }); if (!window.NOLOOP) requestAnimationFrame(frame);
  document.fonts?.load?.('40px "Saira Stencil One"', 'KHOAN CẮT').then(() => { if (G.state === 'title') { sc.U.tBase.value.dispose(); sc.U.tBase.value = sc.baseTex(JOBS[0]); } }).catch(() => { });
}
const hot = window.claude?.hot; hot?.snapshot?.(() => S); if (hot?.ready) hot.ready(boot); else boot(hot?.data);
}
