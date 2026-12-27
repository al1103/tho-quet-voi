// Phần cho vui: ăn mừng theo mốc độ phủ, thưởng tiền trà, chủ nhà khen, quét đều tay thì chủ nhà vui lại.
(() => {
  const css = document.createElement('style');
  css.textContent = `
#cheer{position:fixed;inset:0;z-index:40;pointer-events:none;overflow:hidden}
#cheer .ban{position:absolute;left:50%;top:30%;transform:translate(-50%,-50%);white-space:nowrap;font:400 clamp(34px,9vw,58px)/1 Lalezar,"Arial Black",sans-serif;color:#ffd23c;-webkit-text-stroke:9px #3a1608;paint-order:stroke fill;text-align:center;animation:ban 1.7s cubic-bezier(.2,1.5,.4,1) forwards}
#cheer .ban small{display:block;font-size:.55em;color:#fff;margin-top:6px}
#cheer i{position:absolute;width:9px;height:14px;border-radius:2px;animation:fall var(--d) cubic-bezier(.2,.6,.6,1) forwards}
@keyframes ban{0%{opacity:0;scale:.3}14%{opacity:1;scale:1.08}24%{scale:1}82%{opacity:1;translate:0 0}100%{opacity:0;translate:0 -40px}}
@keyframes fall{from{transform:translate(0,0) rotate(0)}30%{transform:translate(calc(var(--x)*.6),var(--up)) rotate(200deg)}to{transform:translate(var(--x),75vh) rotate(720deg);opacity:0}}
@keyframes xong{50%{scale:1.14;filter:brightness(1.35)}}
.cheer-go{animation:xong .7s ease-in-out infinite}`;
  document.head.append(css);
  const box = document.createElement('div'); box.id = 'cheer'; document.body.append(box);
  const COLORS = ['#ffd23c', '#ff5a3c', '#3fc8b0', '#ff7eb0', '#fff6dc', '#6aa8ff'];

  function confetti(n, y = .34) {
    for (let k = 0; k < n; k++) {
      const e = document.createElement('i'), s = e.style;
      s.left = 50 + (Math.random() - .5) * 40 + '%'; s.top = y * 100 + '%'; s.background = COLORS[k % COLORS.length];
      s.setProperty('--x', (Math.random() - .5) * 90 + 'vw'); s.setProperty('--up', -(40 + Math.random() * 160) + 'px'); s.setProperty('--d', 1.1 + Math.random() * .9 + 's');
      box.append(e); setTimeout(() => e.remove(), 2100);
    }
  }
  function banner(big, small) {
    box.querySelector('.ban')?.remove();
    const e = document.createElement('div'); e.className = 'ban'; e.textContent = big;
    if (small) { const s = document.createElement('small'); s.textContent = small; e.append(s); }
    box.append(e); setTimeout(() => e.remove(), 1750);
  }

  // m: chủ nhà gọi người chơi là gì (con, cháu, em...)
  const STEPS = [
    { at: .25, big: 'Lên tay rồi!', tip: 5, say: m => `Ừa, trắng ra thấy rõ luôn đó ${m}.` },
    { at: .5, big: 'Nửa tường!', tip: 5, say: m => `Được nửa rồi nè. ${cap(m)} quét coi bộ có nghề.` },
    { at: .75, big: 'Sắp xong!', tip: 10, say: m => `Đẹp quá ${m} ơi, ráng chút nữa thôi.` },
    { at: .97, big: 'Kín tường!', tip: 10, say: m => `Trời ơi mướt rượt! Bấm Xong đi ${m}.` },
  ];
  const cap = s => s[0].toUpperCase() + s.slice(1);
  let step = 0, job = null, lastT = 0, paint = 0, shown = false;

  function tick() {
    requestAnimationFrame(tick);
    const G = window.G; if (!G?.sim) return;
    const done = document.getElementById('chk'); // nút Xong
    if (G.state === 'result') { // được từ 2 sao trở lên thì bắn pháo giấy
      if (!shown) { shown = true; if (G.rs >= 2) { setTimeout(() => confetti(G.rs === 3 ? 110 : 60, .3), 700); } }
      done?.classList.remove('cheer-go'); return;
    }
    shown = false;
    if (G.state !== 'play') return;
    if (G.job !== job || G.time < lastT) { job = G.job; step = 0; paint = 0; done?.classList.remove('cheer-go'); }
    lastT = G.time;
    // đang quét thì chủ nhà vui dần lại; nhà đầu tiên không bao giờ đuổi người mới
    const p = G.paint || 0; if (p > paint) G.pat = Math.min(100, G.pat + (p - paint) * .7); paint = p;
    if (G.job.id === 'tro') G.pat = Math.max(G.pat, 45);
    const cover = G.sim.prog.cover / .88, s = STEPS[step];
    if (s && cover >= s.at && G.time > 1) {
      step++;
      const who = PEOPLE[G.job.who];
      G.tip += s.tip; G.pat = Math.min(100, G.pat + 8);
      banner(s.big, `+${s.tip}k tiền trà`); confetti(step === STEPS.length ? 90 : 36); G.FX?.star(Math.min(2, step - 1)); if (navigator.vibrate) navigator.vibrate(step === STEPS.length ? [40, 60, 90] : 35);
      (G.own || window.own)?.(s.say(who.m), 'happy', 2.6);
      if (step === STEPS.length) done?.classList.add('cheer-go');
    }
  }
  requestAnimationFrame(tick);
})();
