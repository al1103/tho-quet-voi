// Lõi vật lý màng vôi trên tường. Mỗi ô ~5.5 mm. Đơn vị độ dày: 1.0 = một lớp vôi ướt chuẩn tay.
// W nước vôi ướt, P phần vôi trong màng ướt, D vôi đã khô bám tường, M độ ẩm tường,
// C độ "chín" của lớp vừa khô (chưa chín mà quét đè thì kéo tróc), F vôi cũ bong rộp.
const NX = 468, NY = 504, N = NX * NY, WALL_W = 2.6, WALL_H = 2.8, CS = WALL_W / NX;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const COVER = 1.7;                        // độ che phủ khi khô: 1 - exp(-COVER * D)
const cover = d => 1 - Math.exp(-COVER * d);

function makeNoise(seed) {
  const g = new Float32Array(4096); let s = seed * 9301 + 49297;
  for (let i = 0; i < 4096; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; g[i] = (s >> 8 & 0xffff) / 0xffff; }
  const h = (x, y) => g[((x & 63) + ((y & 63) << 6))];
  const n = (x, y) => {
    const X = Math.floor(x), Y = Math.floor(y); let u = x - X, v = y - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    return (h(X, Y) * (1 - u) + h(X + 1, Y) * u) * (1 - v) + (h(X, Y + 1) * (1 - u) + h(X + 1, Y + 1) * u) * v;
  };
  return (x, y) => n(x, y) * .55 + n(x * 2.1 + 9, y * 2.1 + 5) * .3 + n(x * 4.3 + 3, y * 4.3 + 17) * .15;
}

class Sim {
  constructor() {
    for (const k of ['W', 'P', 'D', 'M', 'C', 'F', 'A']) this[k] = new Float32Array(N);
    this.K = new Uint8Array(N);           // 0 tường, 1 đồ gỗ / ổ điện, 2 phào chân tường / mép trần (lem không sao)
    this.T = new Uint8Array(N);           // có dán băng keo
    this.R = new Uint8Array(N);           // vệt chảy: 1 còn ướt, 2 đã khô chết
    this.B = new Uint8Array(N);           // thuộc mảng bong số mấy
    this.H = new Uint8Array(N);           // lỗ tróc
    this.ta = new Uint8Array(N * 4); this.tb = new Uint8Array(N * 4);
    this.nc = 42; this.L = new Float32Array(this.nc); this.cf = new Float32Array(this.nc);
    this.ox = new Float32Array(this.nc); this.oa = new Float32Array(this.nc);
    this.cx = new Float32Array(this.nc); this.cy = new Float32Array(this.nc);
    this.half = 18;                       // nửa bề rộng chổi (ô) ≈ 10 cm
    for (let i = 0; i < this.nc; i++) { this.ox[i] = (i / (this.nc - 1) * 2 - 1) * this.half; this.oa[i] = (Math.random() - .5) * 7; }
    this.reset({});
  }
  reset({ masks = [], flakes = 0, evap = 1, mix = 2.6, filtered = true, picked = true, tape = false, goodBroom = false, seed = 3, cap = 1, rich = 1, half = 18, dipMax = 1.55, quick = 4.2, sink = 1 }) {
    // độ dễ: cap = một lần nhúng đi được bao xa, rich = vôi che khoẻ cỡ nào, half = nửa bề rộng chổi, dipMax = nhúng đầy tối đa
    this.cap = cap; this.quick = quick; this.sink = sink; this.rich = rich; this.dipMax = dipMax; this.half = half;
    for (let i = 0; i < this.nc; i++) this.ox[i] = (i / (this.nc - 1) * 2 - 1) * half;
    for (const k of ['W', 'P', 'D', 'M', 'C', 'F', 'K', 'T', 'R', 'B', 'H']) this[k].fill(0);
    this.evap = evap; this.setMix(mix); this.filtered = filtered; this.picked = picked; this.vari = goodBroom ? .11 : .2;
    this.settle = 0; this.drips = []; this.ev = []; this.phase = 0; this.ang = 0; this.L.fill(0); this.straws = [];
    this.prog = { cover: 0, wet: 0, lem: 0 }; this.acc = { c: 0, n: 0, w: 0, l: 0 };
    const ns = makeNoise(seed); for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) this.A[y * NX + x] = clamp(.35 + 1.3 * (ns(x / 30, y / 30) - .28) / .44, .3, 1.7);
    for (const m of masks) {
      const x0 = Math.round(m.x / CS), x1 = Math.round((m.x + m.w) / CS), y0 = Math.round(m.y / CS), y1 = Math.round((m.y + m.h) / CS);
      for (let y = Math.max(0, y0); y < Math.min(NY, y1); y++) for (let x = Math.max(0, x0); x < Math.min(NX, x1); x++) {
        const c = y * NX + x; this.K[c] = m.soft ? 2 : 1;
        if (tape && Math.min(x - x0, x1 - 1 - x, y - y0, y1 - 1 - y) < 14) this.T[c] = 1;
      }
    }
    this.blobs = [];
    let guard = 0;
    while (this.blobs.length < flakes && guard++ < 400) {
      const bx = 30 + Math.random() * (NX - 60), by = 50 + Math.random() * (NY * .7 - 50), r = 11 + Math.random() * 17;
      if (this.K[(by | 0) * NX + (bx | 0)] || this.blobs.some(b => Math.hypot(b.x - bx, b.y - by) < b.r + r + 12)) continue;
      const b = { x: bx, y: by, r, n: 0, left: 0, paint: 0, t: 0, gone: false }, id = this.blobs.length + 1, a1 = Math.random() * 6, a2 = Math.random() * 6;
      for (let y = by - r * 1.4 | 0; y < by + r * 1.4; y++) for (let x = bx - r * 1.4 | 0; x < bx + r * 1.4; x++) {
        if (x < 0 || y < 0 || x >= NX || y >= NY) continue; const c = y * NX + x; if (this.K[c]) continue;
        const a = Math.atan2(y - by, x - bx), rr = r * (1 + .22 * Math.sin(a * 3 + a1) + .13 * Math.sin(a * 7 + a2));
        if (Math.hypot(x - bx, y - by) < rr) { this.F[c] = 1; this.B[c] = id; b.n++; }
      }
      b.left = b.n; this.blobs.push(b);
    }
    this.newContact(); for (let p = 0; p < 4; p++) this.sweep(0);
  }
  // mix = số phần nước cho 1 phần vôi nhuyễn. Khoảng 2.2 - 3.2 là vừa tay.
  setMix(m) { this.mix = m; this.conc0 = clamp(2.8 / (m + .2), .35, 2.3); }
  get conc() { return this.conc0 * (1 - .6 * this.settle); }
  get yieldW() { return 1.32 + .46 * Math.min(1.6, this.conc0); } // độ dày tối đa trước khi trọng lực thắng ứng suất chảy
  get load() { let s = 0; for (const l of this.L) s += l; return s / this.nc; }
  newContact() { // mỗi lần nhúng, các túm cọng đót xoè một kiểu khác
    const v = this.vari * (.6 + .4 * this.conc0); let p = Math.random() * 9;
    for (let i = 0; i < this.nc; i++) {
      const e = Math.abs(i / (this.nc - 1) * 2 - 1);
      this.cf[i] = (1 + v * (Math.sin(i * 1.7 + p) * .5 + (Math.random() - .5) * 1.3)) * (e > .86 ? .72 : 1);
      this.oa[i] = (Math.random() - .5) * 7;
    }
    if (this.vari > .15) for (let k = 0; k < 2; k++) this.cf[3 + Math.random() * (this.nc - 6) | 0] *= .5;
  }
  // chổi trong thùng: đứng yên thì ngấm, khoắng thì vôi đều lên và gạt bớt nước thừa vào thành thùng
  dip(dt, move) {
    if (move > .25) {
      this.settle = Math.max(0, this.settle - dt * .75);
      for (let i = 0; i < this.nc; i++) if (this.L[i] > .92) this.L[i] += (.92 - this.L[i]) * Math.min(1, dt * 5);
    }
    if (this.load < this.dipMax - .01) for (let i = 0; i < this.nc; i++) this.L[i] = Math.max(this.L[i], Math.min(this.dipMax, this.L[i] + dt * (move > .25 ? (this.L[i] < .85 ? 1.3 : 0) : 1.4)));
  }
  // kéo chổi từ (x0,y0) tới (x1,y1) tính bằng ô, trong dt giây
  stroke(x0, y0, x1, y1, dt) {
    const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy), out = { lem: 0, painted: 0, over: 0, speed: d * CS / Math.max(dt, .004) };
    if (d > .4) {
      let a = Math.atan2(dy, dx) + Math.PI / 2, df = a - this.ang; df -= Math.PI * Math.round(df / Math.PI);
      this.ang += df * Math.min(1, d / 14);
    }
    const n = Math.max(1, Math.ceil(d / .85)), q = (d < .4 ? .12 : .5) / (1 + (out.speed / this.quick) ** 2), ca = Math.cos(this.ang), sa = Math.sin(this.ang);
    const conc = this.concBrush ?? this.conc;
    for (let s = 1; s <= n; s++) {
      const px = x0 + dx * s / n, py = y0 + dy * s / n;
      for (let i = 0; i < this.nc; i++) {
        const X = this.cx[i] = px + ca * this.ox[i] - sa * this.oa[i], Y = this.cy[i] = py + sa * this.ox[i] + ca * this.oa[i];
        const ix = Math.round(X), iy = Math.round(Y);
        this.touch(ix, iy, i, q, conc, out); this.touch(ix + (i & 1 ? 1 : -1), iy, i, q * .5, conc, out); this.touch(ix, iy + (s & 1 ? 1 : -1), i, q * .5, conc, out);
      }
      if (!(s & 7)) for (let i = 1; i < this.nc; i++) { const m = (this.L[i] - this.L[i - 1]) * .06; this.L[i] -= m; this.L[i - 1] += m; }
    }
    if (d < .4 && this.load > .55) for (let i = 0; i < this.nc; i++) { // ấn chổi đứng yên: nước vôi ứa ra
      const ix = Math.round(this.cx[i]), iy = Math.round(this.cy[i]); if (ix < 1 || iy < 1 || ix >= NX - 1 || iy >= NY - 1) continue;
      const c = iy * NX + ix, w = dt * 1.6 * this.L[i]; this.W[c] += w; this.P[c] += w * conc * .8 * this.rich; this.L[i] -= w / (60 * this.cap);
    }
    const mid = this.nc >> 1;
    if (out.painted) {
      if (!this.picked && Math.random() < d * .00075) this.addStraw(this.cx[mid] + (Math.random() - .5) * 20, this.cy[mid] + (Math.random() - .5) * 16);
      if (!this.filtered && Math.random() < d * .012) { // sạn vôi: cục nhỏ kéo thành vệt
        const i = Math.random() * this.nc | 0; this.cf[i] = .25; this.blotch(this.cx[i], this.cy[i], 1.7, 1.5, conc * 1.8);
      }
    }
    return out;
  }
  touch(x, y, i, q, conc, out) {
    if (x < 0 || y < 0 || x >= NX || y >= NY) { out.over++; return; }
    const c = y * NX + x, L = this.L[i], W = this.W[c];
    if (this.K[c] === 1 && !this.T[c] && L > .05) out.lem++;
    const tgt = this.cf[i] * (1.5 * L / (.35 + L) + 1.95 * Math.max(0, L - 1)) * (this.K[c] ? 1 : 1 + .55 * (1 - this.M[c]) * (this.A[c] - 1));
    if (this.R[c] === 1) this.R[c] = 0;                     // còn ướt thì quét lại là tan vệt chảy
    if (W < .28 && this.P[c] > .03 && L < 1.2) {            // màng đang se mặt: chổi kéo lôi đi
      const t = this.P[c] * q * .3 * this.cf[i]; this.P[c] -= t; this.L[i] += t / (900 * this.cap);
    }
    if (this.D[c] > .1 && this.C[c] < .55) this.D[c] -= this.D[c] * q * .22 * (1 - this.C[c]) * this.cf[i]; // lớp dưới chưa chín
    if (W < tgt) {
      const dw = Math.min((tgt - W) * q * .8, L * 5); if (dw <= 0) return;
      this.W[c] += dw; const pig = dw * conc * .8 * this.rich, grab = this.K[c] ? 0 : .42 * (1 - this.M[c]) * Math.min(1, this.A[c]);
      this.D[c] += pig * grab; this.P[c] += pig * (1 - grab); this.L[i] = Math.max(0, L - dw * (1.6 - .6 * this.M[c]) / (900 * this.cap)); out.painted++ // tường khô hút nước, chổi cạn nhanh hơn;
    } else if (W > 0) {
      const dw = (W - tgt) * q * .55, pf = this.P[c] / W; this.W[c] -= dw; this.P[c] -= dw * pf; if (L < 1.4) this.L[i] += dw / (900 * this.cap);
      if (L > .08) out.painted++;
    }
  }
  blotch(x, y, r, w, conc = this.conc) {
    let lem = 0;
    for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) {
      if (i < 0 || j < 0 || i >= NX || j >= NY) continue; const d = Math.hypot(i - x, j - y); if (d > r) continue;
      const c = j * NX + i, a = w * (1 - d / r * .6); this.W[c] += a; this.P[c] += a * conc * .8 * this.rich; if (this.K[c] === 1 && !this.T[c]) lem++;
    }
    return lem;
  }
  addStraw(x, y) { if (x > 6 && y > 6 && x < NX - 6 && y < NY - 6 && this.straws.length < 14) { this.straws.push({ x, y, a: Math.random() * 3.14, l: 8 + Math.random() * 10 }); this.ev.push({ t: 'straw', x, y }); } }
  spray(x, y, r, dt) {
    for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) {
      if (i < 0 || j < 0 || i >= NX || j >= NY) continue; const d = Math.hypot(i - x, j - y) / r; if (d > 1) continue;
      const c = j * NX + i, a = dt * 2.4 * (1 - d * d) * (.4 + Math.random()); if (this.K[c]) continue;
      this.M[c] += a; if (this.M[c] > 1) { this.W[c] += (this.M[c] - 1) * .55; this.M[c] = 1; }
    }
  }
  scrape(x0, y0, x1, y1) {
    let chips = 0; const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d));
    for (let s = 0; s <= n; s++) {
      const X = x0 + (x1 - x0) * s / n | 0, Y = y0 + (y1 - y0) * s / n | 0;
      for (let i = -11; i <= 11; i++) for (let j = -2; j <= 2; j++) {
        const x = X + i, y = Y + j; if (x < 0 || y < 0 || x >= NX || y >= NY) continue; const c = y * NX + x; if (this.K[c]) continue;
        if (this.F[c]) { this.F[c] = 0; chips++; const b = this.blobs[this.B[c] - 1]; if (b) { b.left--; if (b.left < b.n * .15 && !b.gone) { b.gone = true; this.ev.push({ t: 'scraped', x: b.x, y: b.y }); } } }
        if (this.R[c]) { this.R[c] = 0; this.D[c] = Math.min(this.D[c], .9); chips++; }
        if (this.W[c] > .05) { this.W[c] *= .8; this.P[c] *= .8; } if (this.C[c] < .5 && this.D[c] > 0) this.D[c] *= .93;
        if (this.D[c] > 1.9 * this.rich) { this.D[c] = 1.7 * this.rich; chips++; }
      }
    }
    this.pickStraw(x1, y1, 14); return chips;
  }
  pickStraw(x, y, r) { const n = this.straws.length; this.straws = this.straws.filter(s => Math.hypot(s.x - x, s.y - y) > r); return n - this.straws.length; }
  wipe(x, y, r, dt) { // giẻ ẩm: vôi còn ướt lau một phát sạch, khô rồi phải kỳ
    let got = 0; const k = 1 - Math.exp(-dt * 16), kd = 1 - Math.exp(-dt * 3.2);
    for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) {
      if (i < 0 || j < 0 || i >= NX || j >= NY || Math.hypot(i - x, j - y) > r) continue; const c = j * NX + i;
      const a = this.P[c] * k, b = this.D[c] * (this.K[c] ? kd : this.C[c] < .4 ? kd * .6 : 0); this.W[c] -= this.W[c] * k; this.P[c] -= a; this.D[c] -= b; got += a + b;
      if (this.D[c] < .03) this.D[c] = 0;
    }
    got += this.pickStraw(x, y, r) * 5; return got;
  }
  hand(x, y, a = 0, k = 1) { // bàn tay in lên vôi ướt
    let hit = 0; const f = [[0, 0, 8, 7], [-7, 10, 2.4, 6], [-2.5, 13, 2.4, 7], [2.5, 13, 2.4, 7], [7, 10, 2.4, 6], [11, 0, 5, 2.6]];
    for (let j = -14; j < 24; j++) for (let i = -16; i < 20; i++) for (const [fx, fy, rx, ry] of f) if (((i / k - fx) / rx) ** 2 + ((j / k - fy) / ry) ** 2 < 1) {
      const X = Math.round(x + i * Math.cos(a) - j * Math.sin(a)), Y = Math.round(y + i * Math.sin(a) + j * Math.cos(a));
      if (X < 0 || Y < 0 || X >= NX || Y >= NY) break; const c = Y * NX + X; if (this.W[c] > .05 || this.C[c] < .3 && this.D[c] > .05) hit++;
      this.W[c] *= .15; this.P[c] *= .15; if (this.C[c] < .5) this.D[c] *= .35; break;
    }
    return hit;
  }
  sweep(dt) { // mỗi khung hình tính 1/4 số hàng
    const { W, P, D, M, C, F, A, K, T, R, H, B, ta, tb, acc } = this, ph = this.phase, h = dt * 4;
    const E = this.evap / 26 * h, S = h / 13, Em = this.evap / 60 * h, yw = this.yieldW, lev = Math.min(.24, h * 1.5);
    for (let y = ph; y < NY; y += 4) for (let x = 0, c = y * NX; x < NX; x++, c++) {
      let w = W[c];
      if (w > 0) {
        if (w > .45 && x > 0 && x < NX - 1 && y > 0 && y < NY - 1 && lev) { // sức căng mặt ngoài san phẳng màng dày
          for (const o of [c + 1, c + NX]) { const f = (w - W[o]); if (W[o] > .3 && f) { const m = f * lev * .5, pf = m > 0 ? P[c] / w : P[o] / W[o]; W[o] += m; w -= m; P[o] += m * pf; P[c] -= m * pf; } }
        }
        const suck = K[c] ? 0 : S * (1 - M[c]) * A[c]; w -= E + suck; M[c] = Math.min(1, M[c] + suck * .45);
        if (w > yw && !K[c] && Math.random() < (w - yw) * 1.5 * h) { W[c] = w; this.spawnDrip(x, y); w = W[c]; }
        if (w <= .02) {
          w = 0; if (P[c] > 0) { D[c] += P[c]; P[c] = 0; C[c] = 0; if (F[c] && !K[c]) { const b = this.blobs[B[c] - 1]; if (b) b.paint++; } }
          if (R[c] === 1) R[c] = 2;
        }
        W[c] = w;
      } else { if (C[c] < 1) C[c] = Math.min(1, C[c] + h / 16); if (M[c] > 0) M[c] = Math.max(0, M[c] - Em * (1 + A[c]) * .6); }
      const k = c * 4; ta[k] = D[c] * 72; ta[k + 1] = Math.min(255, w * 85); ta[k + 2] = Math.min(255, P[c] * 85); ta[k + 3] = M[c] * 255;
      tb[k] = F[c] * 255; tb[k + 1] = C[c] * 255; tb[k + 2] = T[c] * 255; tb[k + 3] = H[c] * 255;
      if (D[c] > 3.5) D[c] = 3.5;
      if (!K[c]) { acc.n++; acc.c += cover(D[c] + P[c]); if (w > .05) acc.w++; } else if (K[c] === 1 && !T[c] && D[c] + P[c] > .12) acc.l++;
    }
    this.phase = (ph + 1) & 3;
    if (!this.phase) { this.prog = { cover: acc.c / Math.max(1, acc.n), wet: acc.w / Math.max(1, acc.n), lem: acc.l }; this.acc = { c: 0, n: 0, w: 0, l: 0 }; }
  }
  spawnDrip(x, y) {
    if (this.drips.length > 40 || this.drips.some(d => Math.abs(d.x - x) < 9 && Math.abs(d.y - y) < 60)) return;
    let m = 0, p = 0;
    for (let j = -4; j <= 3; j++) for (let i = -4; i <= 4; i++) {
      const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= NX || Y >= NY) continue; const c = Y * NX + X, e = this.W[c] - 1.15;
      if (e > 0) { const t = e * .6, pf = this.P[c] / this.W[c]; this.W[c] -= t; this.P[c] -= t * pf; m += t; p += t * pf; }
    }
    if (m > 1.2) { this.drips.push({ x: x + .5, y, m: Math.min(m, 14), pf: p / m, len: 0, wob: Math.random() * 9, told: false }); }
  }
  runDrips(dt) {
    for (const d of this.drips) {
      let go = (12 + 10 * Math.min(8, d.m)) * dt; d.f = (d.f || 0) + go;
      while (d.f >= 1 && d.m > .55 && d.y > -1) {
        d.f--; d.y--; d.len++; d.x += Math.sin(d.y * .13 + d.wob) * .09;
        const Y = d.y | 0, X0 = Math.round(d.x); if (Y < 0) break;
        const rad = d.m > 4 ? 2 : 1;
        for (let i = -rad; i <= rad; i++) {
          const X = X0 + i; if (X < 0 || X >= NX) continue; const c = Y * NX + X, W = this.W[c];
          if (W > 1.05) { const t = (W - 1.05) * .3; this.W[c] -= t; this.P[c] -= t * this.P[c] / W; d.m += t; }
          const lay = (i ? .5 : 1) * (.55 + .09 * d.m); if (W < lay) { const t = (lay - W) * .5; this.W[c] += t; this.P[c] += t * d.pf; d.m -= t * .16 * (1.6 - this.M[c] * .8); }
          this.R[c] = 1;
        }
      }
      if (d.len > 16 && !d.told) { d.told = true; this.ev.push({ t: 'run', x: d.x, y: d.y }); }
      if (d.y <= 0) { this.ev.push({ t: 'puddle', x: d.x, m: d.m }); d.dead = true; }
      else if (d.m <= .55) { this.blotch(d.x, d.y, 2, .5); d.dead = true; }
    }
    this.drips = this.drips.filter(d => !d.dead);
  }
  step(dt) {
    this.settle = Math.min(1, this.settle + dt * this.sink / 75); this.sweep(dt); if (this.drips.length) this.runDrips(dt);
    for (const b of this.blobs) if (!b.gone && b.paint > b.left * .45 && b.left > 0) { // quét đè lên vôi bong: khô xong nó rủ nhau rụng
      b.t += dt; if (b.t > 5) {
        b.gone = true; const id = this.blobs.indexOf(b) + 1, r = b.r * 1.45 | 0;
        for (let y = b.y - r | 0; y < b.y + r; y++) for (let x = b.x - r | 0; x < b.x + r; x++) { if (x < 0 || y < 0 || x >= NX || y >= NY) continue; const c = y * NX + x; if (this.B[c] === id && this.F[c]) { this.F[c] = this.D[c] = this.W[c] = this.P[c] = 0; this.H[c] = 1; } }
        this.ev.push({ t: 'peel', x: b.x, y: b.y, r: b.r });
      }
    }
  }
  // chủ nhà soi: chia tường thành ô ~5 cm rồi so độ che phủ
  inspect() {
    const S = 9, bl = []; let lem = 0, runs = 0, crack = 0, hole = 0, wet = 0, nWall = 0, fine = 0;
    for (let c = 0; c < N; c++) { if (this.K[c]) { if (this.K[c] === 1 && !this.T[c] && this.D[c] + this.P[c] > .12) lem++; continue; } nWall++; if (this.R[c]) runs++; if (this.D[c] > Math.min(3.4, 2.35 * this.rich)) crack++; if (this.H[c] && this.D[c] < .5) hole++; if (this.W[c] > .08) wet++; }
    for (let by = 0; by < NY / S | 0; by++) for (let bx = 1; bx < (NX / S | 0) - 1; bx++) { // chừa 5 cm sát góc: thợ giỏi cũng khó
      let s = 0, s2 = 0, n = 0; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const c = (by * S + j) * NX + bx * S + i; if (!this.K[c]) { const v = cover(this.D[c] + this.P[c]); s += v; s2 += v * v; n++; } }
      if (n > 50) { const m = s / n; fine += Math.sqrt(Math.max(0, s2 / n - m * m)); bl.push({ x: bx * S + 4, y: by * S + 4, v: m }); }
    }
    const mean = bl.reduce((a, b) => a + b.v, 0) / bl.length, std = Math.sqrt(bl.reduce((a, b) => a + (b.v - mean) ** 2, 0) / bl.length);
    const miss = bl.filter(b => b.v < .66).length / bl.length, worst = bl.slice().sort((a, b) => a.v - b.v)[0], cm2 = (CS * 100) ** 2;
    let lemAt = null, runAt = null; for (let c = 0; c < N && !(lemAt && runAt); c++) { const p = { x: c % NX, y: c / NX | 0 }; if (!lemAt && this.K[c] === 1 && !this.T[c] && this.D[c] + this.P[c] > .3) lemAt = p; if (!runAt && this.R[c]) runAt = p; }
    return { mean, std, fine: fine / bl.length, miss, worst, lemAt, runAt, lem: lem * cm2, runs: Math.round(runs / 90), crack: crack / nWall, holes: hole * cm2, wet: wet / nWall, straws: this.straws.length };
  }
  peelTape() { let n = 0; for (let c = 0; c < N; c++) if (this.T[c]) { this.T[c] = 0; this.W[c] = this.P[c] = this.D[c] = 0; n++; } return n; }
}
if (typeof module !== 'undefined') module.exports = { Sim, NX, NY, CS, cover };
