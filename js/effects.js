// ==========================================================================
// effects.js — синтез звука + canvas-частицы + живой фон (окна/мотылёк/кот).
// ==========================================================================
import { $, clamp, LS, makeRng, reduceMotion } from './data.js';

/* ---------- звук (WebAudio, без файлов) ---------- */
export const A = {
  ctx: null, master: null, on: LS.get('sound', true), ambT: 0,

  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.on ? 0.5 : 0;
      this.master.connect(this.ctx.destination);
      this.wind();
    } catch (e) {}
  },
  setOn(v) {
    this.on = v; LS.set('sound', v);
    if (this.master) this.master.gain.value = v ? 0.5 : 0;
  },

  tone(f, dur, type, vol, glide, delay) {
    if (!this.ctx || !this.on) return;
    const t = this.ctx.currentTime + (delay || 0);
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(glide, 1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  },
  noise(dur, freq, vol, delay) {
    if (!this.ctx || !this.on) return;
    const t = this.ctx.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(this.master); src.start(t);
  },
  wind() {
    if (!this.ctx) return;
    const len = this.ctx.sampleRate * 2, buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 240;
    const g = this.ctx.createGain(); g.gain.value = 0.016;
    const lfo = this.ctx.createOscillator(), lg = this.ctx.createGain();
    lfo.frequency.value = 0.13; lg.gain.value = 0.009;
    lfo.connect(lg); lg.connect(g.gain);
    src.connect(f); f.connect(g); g.connect(this.master); src.start(); lfo.start();
  },

  stamp()    { this.noise(0.07, 1300, 0.5); this.tone(95, 0.1, 'sine', 0.55, 55); },
  doorOpen() { this.tone(190, 0.28, 'sawtooth', 0.045, 260, 0.08); this.noise(0.05, 900, 0.2, 0.3); },
  doorSlam() { this.tone(110, 0.16, 'square', 0.11, 80, 0.05); this.noise(0.13, 500, 0.4, 0.06); },
  good(combo) {
    const scale = [523, 587, 659, 784, 880, 1046, 1174, 1318];
    const f = scale[Math.min(combo - 1, scale.length - 1)] || 523;
    this.tone(f, 0.14, 'triangle', 0.22, 0, 0.1); this.tone(f * 2, 0.1, 'sine', 0.08, 0, 0.12);
  },
  bad()   { this.tone(330, 0.16, 'triangle', 0.2, 0, 0.08); this.tone(220, 0.3, 'triangle', 0.2, 0, 0.24); this.tone(2100, 0.05, 'sine', 0.1, 0, 0.4); this.tone(2600, 0.06, 'sine', 0.07, 0, 0.45); },
  steps() { this.noise(0.05, 420, 0.16); this.noise(0.05, 380, 0.14, 0.14); },
  tick()  { this.noise(0.03, 2200, 0.12); },
  meow()  { this.tone(560, 0.2, 'sine', 0.12, 880, 0.05); this.tone(880, 0.28, 'sine', 0.12, 470, 0.24); },
  jingle(){ const n = [523, 659, 784, 1046]; for (let i = 0; i < n.length; i++) this.tone(n[i], 0.22, 'triangle', 0.18, 0, i * 0.12); this.tone(1318, 0.5, 'sine', 0.1, 0, 0.5); },
  sad()   { const n = [392, 330, 262, 196]; for (let i = 0; i < n.length; i++) this.tone(n[i], 0.3, 'triangle', 0.16, 0, i * 0.2); },
  cricket(){ if (!this.ctx || !this.on) return; const b = 0.4 + Math.random() * 2.2; for (let i = 0; i < 3; i++) this.tone(4200 + Math.random() * 400, 0.03, 'sine', 0.018, 0, b + i * 0.07); }
};

/* ---------- canvas-частицы ---------- */
const cv = $('fx'), cx = cv.getContext('2d');
let DPR = 1, motes = [], parts = [];

export function sizeCanvas() {
  const st = $('stage');
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = st.clientWidth * DPR; cv.height = st.clientHeight * DPR;
  cv.style.width = st.clientWidth + 'px'; cv.style.height = st.clientHeight + 'px';
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  initMotes();
}
function lampPos() {
  const st = $('stage');
  const sc = Math.max(st.clientWidth / 520, st.clientHeight / 900);
  const ox = (st.clientWidth - 520 * sc) / 2, oy = st.clientHeight - 900 * sc;
  return { x: ox + 92 * sc, y: oy + 308 * sc };
}
function initMotes() {
  motes.length = 0;
  const n = reduceMotion ? 8 : 26, lp = lampPos();
  for (let i = 0; i < n; i++) motes.push({
    x: lp.x + (Math.random()*2-1)*90, y: lp.y + Math.random()*260,
    r: .8 + Math.random()*1.6, a: .06 + Math.random()*.2,
    vx: (Math.random()*2-1)*6, vy: -4 - Math.random()*8, ph: Math.random()*6.28
  });
}
export function burst(x, y, color, n) {
  if (reduceMotion) n = Math.ceil(n / 3);
  for (let i = 0; i < n; i++) parts.push({
    x, y, vx:(Math.random()*2-1)*170, vy:-40-Math.random()*190, g:430,
    life:.45+Math.random()*.4, t:0, r:1.6+Math.random()*2.6,
    rot:Math.random()*6.28, vr:(Math.random()*2-1)*9, c:color, shape:0
  });
}
export function confetti(x, y, n) {
  if (reduceMotion) n = Math.ceil(n / 4);
  const cols = ['#ffb02e','#e23b2e','#3fae6a','#3f7fd9','#e0489a','#f4e8cf'];
  for (let i = 0; i < n; i++) parts.push({
    x: x+(Math.random()*2-1)*60, y, vx:(Math.random()*2-1)*230, vy:-120-Math.random()*260, g:300,
    life:1.6+Math.random()*1.6, t:0, r:2.4+Math.random()*3.4,
    rot:Math.random()*6.28, vr:(Math.random()*2-1)*12, c:cols[i%cols.length], shape:1, sway:Math.random()*6.28
  });
}
export function drawParts(dt) {
  const st = $('stage');
  cx.clearRect(0, 0, st.clientWidth, st.clientHeight);
  const lp = lampPos();
  for (let i = 0; i < motes.length; i++) {
    const m = motes[i]; m.ph += dt;
    m.x += (m.vx + Math.sin(m.ph*1.4)*5)*dt; m.y += m.vy*dt;
    if (m.y < lp.y-140 || m.x < lp.x-130 || m.x > lp.x+130) { m.x = lp.x+(Math.random()*2-1)*80; m.y = lp.y+120+Math.random()*180; }
    cx.globalAlpha = m.a * (0.7 + 0.3*Math.sin(m.ph*2));
    cx.fillStyle = '#ffcf6e';
    cx.beginPath(); cx.arc(m.x, m.y, m.r, 0, 6.283); cx.fill();
  }
  for (let i = parts.length-1; i >= 0; i--) {
    const p = parts[i]; p.t += dt;
    if (p.t >= p.life) { parts.splice(i, 1); continue; }
    p.vy += p.g*dt; p.x += p.vx*dt + (p.shape ? Math.sin(p.t*5+p.sway)*30*dt : 0); p.y += p.vy*dt; p.rot += p.vr*dt;
    cx.globalAlpha = clamp(1 - p.t/p.life, 0, 1);
    cx.fillStyle = p.c;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot);
    if (p.shape) cx.fillRect(-p.r, -p.r*.6, p.r*2, p.r*1.2);
    else { cx.beginPath(); cx.arc(0, 0, p.r, 0, 6.283); cx.fill(); }
    cx.restore();
  }
  cx.globalAlpha = 1;
}

/* ---------- живой фон ---------- */
let winEls = [], flickT = 0, mothT = 0,
    catState = { x:-80, next:8 + Math.random()*14, active:false };

export function buildWindows() {
  const g = $('wins'); let html = ''; const rng = makeRng(777);
  const buildings = [
    {x:-10,y:240,w:130,h:560},{x:120,y:310,w:100,h:500},{x:215,y:270,w:120,h:540},
    {x:330,y:330,w:95,h:480},{x:420,y:250,w:120,h:560}
  ];
  for (let b = 0; b < buildings.length; b++) {
    const B = buildings[b], cols = Math.floor((B.w-16)/22), rows = Math.floor((B.h-30)/34);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const lit = rng() < .16;
      html += '<rect class="win' + (lit ? (rng() < .5 ? ' lit' : ' lit2 lit') : '') +
        '" x="' + (B.x+10+c*22) + '" y="' + (B.y+14+r*34) + '" width="12" height="17" rx="1.5"/>';
    }
  }
  g.innerHTML = html;
  winEls = g.querySelectorAll('.win');
  let stars = ''; const srng = makeRng(42);
  for (let i = 0; i < 40; i++)
    stars += '<circle cx="' + (srng()*520) + '" cy="' + (srng()*220) + '" r="' + (0.5+srng()*1.1) +
             '" fill="#e6d7b8" opacity="' + (0.2+srng()*0.5) + '"/>';
  $('stars').innerHTML = stars;
}

// screen передаётся из игрового цикла (чтобы effects не зависел от state).
export function bgUpdate(dt, screen) {
  flickT -= dt;
  if (flickT <= 0) {
    flickT = 1.2 + Math.random()*1.6;
    if (winEls.length) {
      const w = winEls[Math.floor(Math.random()*winEls.length)];
      const on = w.classList.toggle('lit');
      w.classList.toggle('lit2', on && Math.random() < .5);
    }
  }
  mothT += dt;
  const mx = 92 + Math.cos(mothT*1.7)*22 + Math.cos(mothT*4.3)*7;
  const my = 308 + Math.sin(mothT*2.3)*16 + Math.sin(mothT*5.1)*5;
  $('moth').setAttribute('transform', 'translate(' + mx + ' ' + my + ')');
  const cs = catState;
  if (!cs.active) {
    cs.next -= dt;
    if (cs.next <= 0 && (screen === 'play' || screen === 'menu')) { cs.active = true; cs.x = -80; }
  } else {
    cs.x += 62*dt;
    $('bgcat').setAttribute('transform', 'translate(' + cs.x + ' 806)');
    $('bgCatTail').setAttribute('transform', 'rotate(' + (Math.sin(cs.x*.15)*14) + ' 4 12)');
    if (cs.x > 580) { cs.active = false; cs.next = 18 + Math.random()*22; $('bgcat').setAttribute('transform', 'translate(-80 806)'); }
  }
}