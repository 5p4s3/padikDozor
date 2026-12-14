// ==========================================================================
// game.js — вся игровая логика и точка входа.
// ==========================================================================
import {
  $, clamp, LS, esc, makeRng, hashStr, pick, ri, reduceMotion, todayStr, dailyLabel,
  RULES, DAYS, ARCH, RANKS, COMMENTS_HI, COMMENTS_MID, COMMENTS_LOW, FAILS, TEMPO
} from './data.js';
import { personSVG, HERO_ART } from './art.js';
import { A, sizeCanvas, burst, confetti, drawParts, buildWindows, bgUpdate } from './effects.js';

/* ---------- иконки ---------- */
const IC = {
  key:'<circle cx="7" cy="12" r="3.2"/><path d="M10.2 12H21M17 12v3M20 12v2.4"/>',
  courier:'<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/>',
  guitar:'<path d="M14 4l6 6M17.5 6.5L11 13"/><path d="M10 12.6c-2.6-.7-5.2.8-5.8 3.1-.5 2 .9 4 3.1 4.5 2.4.5 4.7-1 5.1-3.5.3-1.7-.6-3.5-2.4-4.1z"/><circle cx="8.7" cy="16.5" r="1.2"/>',
  leaflet:'<path d="M6 3h9l3 3v15H6z"/><path d="M9 9h6M9 13h6M9 17h4"/>',
  dog:'<path d="M7 6h8l4 4-2 2v5a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V9z"/><path d="M7 6L5 10v4"/><circle cx="12.5" cy="11" r=".7" fill="currentColor"/><path d="M11 15h3"/>',
  cat:'<path d="M5 9l2-5 3 3h4l3-3 2 5v6a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5z"/><path d="M9.5 12.5h.01M14.5 12.5h.01M12 14.5v1.2M8 15.5l-3 .6M16 15.5l3 .6"/>',
  bouquet:'<path d="M12 21v-8M8.5 21h7"/><circle cx="8" cy="8" r="2.3"/><circle cx="16" cy="8" r="2.3"/><circle cx="12" cy="5" r="2.3"/><path d="M9.5 10.5L12 13l2.5-2.5"/>',
  master:'<path d="M14.5 6.5a4 4 0 0 0-5.7 4.8L3 17v4h4l5.7-5.8a4 4 0 0 0 4.8-5.7L14.7 12l-2.7-2.7z"/>',
  child:'<circle cx="12" cy="7" r="3.4"/><path d="M7 21v-3.5a5 5 0 0 1 10 0V21"/>',
  heart:'<path d="M12 21C7 16.9 2 13 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1C13.1 3.8 14.8 3 16.5 3 19.6 3 22 5.4 22 8.5c0 4.5-5 8.4-10 12.5z" fill="currentColor" stroke="none"/>',
  yes:'<path d="M4 12.5l5.5 5.5L20 6.5"/>',
  no:'<path d="M6 6l12 12M18 6L6 18"/>',
  sndOn:'<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" stroke="none"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  sndOff:'<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" stroke="none"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>',
  pause:'<rect x="6" y="4" width="4" height="16" rx="1.5" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1.5" fill="currentColor" stroke="none"/>',
  share:'<path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 13v6h14v-6"/>',
  flame:'<path d="M12 2c1.2 3.5-3.5 5.2-3.5 9.3a3.9 3.9 0 0 0 7.8.6C16.3 8 13.2 6 12 2z" fill="currentColor" stroke="none"/><path d="M12 22a6 6 0 0 1-6-6c0-2 1-3.8 2.2-5.3.4 2 1.6 3 2.8 3.3C10.4 11 11 7.5 12.6 5.6c.4 2.4 4.4 4.6 4.4 10.4a6 6 0 0 1-5 6z" fill="currentColor" stroke="none" opacity=".55"/>',
  star:'<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/>',
  vial:'<path d="M9 2.5h6M10 2.5v4.5l-3.2 5.2V19a2.5 2.5 0 0 0 2.5 2.5h5.4A2.5 2.5 0 0 0 17.2 19v-6.8L14 7V2.5"/><path d="M7.5 15h9"/><circle cx="11" cy="17.5" r=".8" fill="currentColor"/><circle cx="13.5" cy="18.5" r=".6" fill="currentColor"/>',
  inf:'<path d="M8 12c-4 4.5-6-4.5 0 0s6-4.5 0 0z" opacity="0"/><path d="M12 12c-2-3-3.5-4-5.2-4A4 4 0 0 0 3 12a4 4 0 0 0 3.8 4c1.7 0 3.2-1 5.2-4zm0 0c2 3 3.5 4 5.2 4A4 4 0 0 0 21 12a4 4 0 0 0-3.8-4c-1.7 0-3.2 1-5.2 4z"/>',
  vibOn:'<rect x="8.5" y="3" width="7" height="18" rx="2"/><path d="M4.5 8.5v7M2 10v4M19.5 8.5v7M22 10v4"/>',
  vibOff:'<rect x="8.5" y="3" width="7" height="18" rx="2"/><path d="M2.5 2.5l19 19" stroke-width="2.4"/>'
};
function icon(name, size, cls) {
  return '<svg class="' + (cls || '') + '" width="' + size + '" height="' + size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[name] + '</svg>';
}

/* ---------- Telegram ---------- */
function tg() { return (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null; }
function tgUser() {
  try { const t = tg(); return (t && t.initDataUnsafe && t.initDataUnsafe.user) ? t.initDataUnsafe.user : null; }
  catch (e) { return null; }
}
function playerName() {
  const u = tgUser();
  if (u && u.first_name) return u.first_name;
  return LS.get('nick', '') || 'Гость с лавки';
}
const H = { on: LS.get('haptics', true) };
function haptic(kind) {
  if (!H.on) return;
  try {
    const t = tg(); if (!t || !t.HapticFeedback) return;
    if (kind === 'ok') t.HapticFeedback.notificationOccurred('success');
    else if (kind === 'bad') t.HapticFeedback.notificationOccurred('error');
    else t.HapticFeedback.impactOccurred('medium');
  } catch (e) {}
}
function initTelegramBasics() {
  const t = tg(); if (!t) return null;
  try {
    t.ready(); t.expand();
    if (t.setHeaderColor) t.setHeaderColor('#0a2226');
    if (t.setBackgroundColor) t.setBackgroundColor('#0d1b1e');
    if (t.disableVerticalSwipes) t.disableVerticalSwipes();
  } catch (e) {}
  return t;
}

/* ---------- состояние ---------- */
const S = {
  screen:'menu', mode:'career', day:1, quota:8, patBase:22, extra:0,
  score:0, shownScore:0, dayStartScore:0, nerves:3, combo:0, bestCombo:0,
  served:0, ok:0, bad:0, visitor:null, locked:true, tut:0, endless:false,
  rules:DAYS[0].rules, rng:makeRng(Date.now() & 0xffffffff), lastV:[],
  tempo:LS.get('tempo','norm'), dailyDate:'', queue:[], endlessN:0, recorded:false, prevDailyBest:0
};
if (!TEMPO[S.tempo]) S.tempo = 'norm';
function schedule(ms, fn) { S.queue.push({ left: ms, fn }); }
function clearQueue() { S.queue.length = 0; }

/* ---------- правила / вердикт ---------- */
const activeRule = (t) => S.rules.indexOf(t) >= 0;
function verdictFor(traits) {
  if (traits.indexOf('cat') >= 0 && activeRule('cat')) return true;
  for (let i = 0; i < traits.length; i++)
    if (activeRule(traits[i]) && RULES[traits[i]].kind === 'deny') return false;
  for (let i = 0; i < traits.length; i++)
    if (activeRule(traits[i]) && RULES[traits[i]].kind === 'allow') return true;
  return false;
}
function reasonFor(v, playerAllowed) {
  const t = v.traits;
  if (!playerAllowed && v.should) {
    if (t.indexOf('cat') >= 0) return 'Кот — ВСЕГДА. Даже если он с листовками и наглый.';
    if (t.indexOf('key') >= 0) return 'Ключ в руке был — свой! Таких не обижать.';
    if (t.indexOf('bouquet') >= 0) return 'Цветы в руке — гость к Люсе. Пускать!';
    if (t.indexOf('master') >= 0) return 'Бейдж на шее и ящик — мастер по заявке. Трубу кто чинить будет?';
    if (t.indexOf('child') >= 0) return 'Мелкий с мячом — ребёнок жильцов, свой даже без ключа.';
    return 'Это был свой. Домком ворчит.';
  }
  for (let i = 0; i < t.length; i++) {
    if (activeRule(t[i]) && RULES[t[i]].kind === 'deny') {
      const extra = t.indexOf('key') >= 0 ? ' Ключ не спасает — запрет сильнее!' : '';
      return '«' + RULES[t[i]].chip + '» — сегодня запрет.' + extra;
    }
  }
  return 'Ключа в руках не было — чужак. Таких не пущаем.';
}
function tricky(v) {
  const hasKey = v.traits.indexOf('key') >= 0;
  if (v.traits.indexOf('cat') >= 0 && v.traits.length > 1) return true;
  for (let i = 0; i < v.traits.length; i++)
    if (hasKey && activeRule(v.traits[i]) && RULES[v.traits[i]].kind === 'deny') return true;
  return false;
}
function renderRules(allowEl, denyEl) {
  let a = '', d = '';
  for (let i = 0; i < S.rules.length; i++) {
    const t = S.rules[i], r = RULES[t];
    const chip = '<span class="rchip ' + (r.always ? 'always' : (r.kind === 'allow' ? 'ok' : 'no')) + '">' + icon(t, 12) + r.rule + '</span>';
    if (r.kind === 'allow') a += chip; else d += chip;
  }
  d += '<span class="rchip no base">' + icon('no', 12) + 'Без ключа</span>';
  allowEl.innerHTML = a; denyEl.innerHTML = d;
}

/* ---------- гости ---------- */
function genVisitor() {
  const rng = S.rng, pool = [];
  for (let i = 0; i < ARCH.length; i++) {
    const a = ARCH[i]; let fits = true;
    for (let j = 0; j < a.need.length; j++) if (!activeRule(a.need[j])) fits = false;
    if (fits) pool.push(a);
  }
  let forceV = null;
  if (S.lastV.length >= 3 &&
      S.lastV[S.lastV.length-1] === S.lastV[S.lastV.length-2] &&
      S.lastV[S.lastV.length-2] === S.lastV[S.lastV.length-3])
    forceV = !S.lastV[S.lastV.length-1];

  let arch = null, traits = null, tries = 0;
  while (tries < 40) {
    tries++;
    let total = 0; for (let i = 0; i < pool.length; i++) total += pool[i].w;
    let roll = rng() * total; arch = pool[0];
    for (let i = 0; i < pool.length; i++) { roll -= pool[i].w; if (roll <= 0) { arch = pool[i]; break; } }
    traits = arch.base.slice();
    for (let k = 0; k < arch.extraPool.length; k++) {
      const ex = arch.extraPool[k];
      if (ex === 'key') { if (rng() < .45) traits.push('key'); continue; }
      if (!activeRule(ex)) continue;
      if (ex === 'leaflet' && traits.indexOf('bouquet') >= 0) continue;
      if (ex === 'bouquet' && traits.indexOf('leaflet') >= 0) continue;
      if (rng() < S.extra * .5 && traits.length < 3) traits.push(ex);
    }
    const v = verdictFor(traits);
    if (forceV === null || v === forceV) break;
  }
  const should = verdictFor(traits);
  S.lastV.push(should); if (S.lastV.length > 6) S.lastV.shift();
  const vv = {
    traits, should, arch,
    name: pick(rng, arch.names), line: pick(rng, arch.lines),
    svg: personSVG(rng, arch, traits),
    total: 0, left: 0
  };
  vv.tricky = tricky(vv);
  return vv;
}
function spawnVisitor() {
  if (S.screen !== 'play') return;
  const v = genVisitor();
  let pat = S.patBase;
  if (S.endless) { S.endlessN++; pat = Math.max(8, 15 - S.endlessN * 0.06); }
  pat *= TEMPO[S.tempo];
  if (S.mode === 'daily') pat = 16;
  v.total = pat; v.left = pat;
  S.visitor = v; S.locked = false;

  const card = $('card');
  card.className = 'enter';
  card.innerHTML = '<div class="bubble">«' + v.line + '»</div>'
    + '<div class="art">' + v.svg + '</div>'
    + '<div class="vname">' + v.name + '</div>'
    + '<div class="patlabel"><span>ТЕРПЕНИЕ ГОСТЯ</span><span>осматривай гостя…</span></div>'
    + '<div class="pat"><i></i></div>'
    + '<div class="stamp s-allow">ПУСТИТЬ</div><div class="stamp s-deny">НЕ ПУЩАТЬ</div>';
  void card.offsetWidth;
  card.classList.remove('enter');
  $('actions').classList.remove('locked');
  A.steps();
  if (v.arch.solo) schedule(300, () => A.meow());
  renderHud(); renderTut();
}
function renderTut() {
  const hint = $('tutHint'), no = $('btnNo'), yes = $('btnYes');
  no.classList.remove('coach'); yes.classList.remove('coach');
  if (S.tut > 0 && S.visitor && !S.locked) {
    hint.classList.remove('hide');
    if (S.visitor.should) { hint.textContent = 'Видишь ключ в руке? Свой! Свайп вправо →'; yes.classList.add('coach'); }
    else { hint.textContent = 'Ключа в руках нет — чужак. Свайп влево ←'; no.classList.add('coach'); }
  } else hint.classList.add('hide');
}

/* ---------- HUD и feedback ---------- */
function renderHud() {
  $('comboVal').textContent = '×' + S.combo;
  const cw = $('comboWrap');
  cw.classList.toggle('hot', S.combo > 0);
  cw.classList.toggle('fire', S.combo >= 5);
  $('progressVal').textContent = S.endless ? ('' + S.served) : (S.served + '/' + S.quota);
  let h = '';
  for (let i = 0; i < 3; i++) h += icon('heart', 20, i < S.nerves ? '' : 'dead');
  $('nerves').innerHTML = h;
  const pill = $('dayPill');
  if (S.screen === 'play' || S.screen === 'pause')
    pill.textContent = S.mode === 'daily' ? 'ДЕЖУРСТВО' : (S.endless ? 'ВАХТА ∞' : 'СМЕНА ' + S.day + '/7');
}
function renderSoundBtn() {
  const b = $('btnSound');
  b.innerHTML = icon(A.on ? 'sndOn' : 'sndOff', 20);
  b.classList.toggle('off', !A.on);
  b.setAttribute('aria-pressed', A.on ? 'true' : 'false');
  b.title = A.on ? 'Звук включён' : 'Звук выключен';
}
function renderHapticBtn() {
  const b = $('btnHaptic');
  b.innerHTML = icon(H.on ? 'vibOn' : 'vibOff', 20);
  b.classList.toggle('off', !H.on);
  b.setAttribute('aria-pressed', H.on ? 'true' : 'false');
  b.title = H.on ? 'Вибрация включена' : 'Вибрация выключена';
}
function heartLoss() {
  const el = $('nerves').children[S.nerves];
  if (el) el.classList.add('hit');
}
function floater(text, bad) {
  const el = document.createElement('div');
  el.className = 'pop' + (bad ? ' bad' : ''); el.textContent = text;
  el.style.left = (42 + Math.random() * 16) + '%';
  $('floaters').appendChild(el);
  el.addEventListener('animationend', () => el.remove());
}
let verdictTimer = null;
function showVerdict(text, err) {
  const bar = $('verdictBar');
  bar.innerHTML = icon(err ? 'no' : 'yes', 16) + '<span>' + text + '</span>';
  bar.classList.toggle('err', !!err);
  bar.classList.add('show');
  if (verdictTimer) clearTimeout(verdictTimer);
  verdictTimer = setTimeout(() => bar.classList.remove('show'), 2200);
}
function clearVerdict() {
  $('verdictBar').classList.remove('show');
  if (verdictTimer) { clearTimeout(verdictTimer); verdictTimer = null; }
}
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  if (t._tm) clearTimeout(t._tm);
  t._tm = setTimeout(() => t.classList.remove('show'), 2400);
}

/* ---------- экраны ---------- */
const OVS = { menu:'ovMenu', brief:'ovBrief', report:'ovReport', fail:'ovFail',
              victory:'ovVictory', pause:'ovPause', board:'ovBoard' };
function show(name) {
  S.screen = name;
  if (name !== 'pause' && name !== 'play') clearQueue();
  for (const k in OVS) $(OVS[k]).classList.toggle('open', k === name);
  $('btnPause').classList.toggle('hide', name !== 'play');
  $('tutHint').classList.add('hide');
  clearVerdict();
  if (name !== 'play') $('actions').classList.add('locked');
  const pill = $('dayPill');
  if (name === 'menu') { pill.textContent = 'МЕНЮ'; refreshMenu(); }
  else if (name === 'board') pill.textContent = 'ТАБЛИЦА';
  else pill.textContent = S.mode === 'daily' ? 'ДЕЖУРСТВО' : (S.endless ? 'ВАХТА ∞' : 'СМЕНА ' + S.day + '/7');
  try { const t = tg(); if (t && t.BackButton) { if (name === 'menu') t.BackButton.hide(); else t.BackButton.show(); } } catch (e) {}
}
function rankFor(score) {
  let r = RANKS[0][1];
  for (let i = 0; i < RANKS.length; i++) if (score >= RANKS[i][0]) r = RANKS[i][1];
  return r;
}
function saveBest() {
  if (S.mode === 'daily') {
    const key = 'daily_' + S.dailyDate, old = LS.get(key, 0);
    if (S.score > old) LS.set(key, S.score);
  } else if (S.endless) {
    if (S.score > LS.get('overbest', 0)) LS.set('overbest', S.score);
  } else {
    if (S.score > LS.get('best', 0)) LS.set('best', S.score);
  }
}
function refreshMenu() {
  if (S.screen === 'menu') {
    S.dailyDate = todayStr();
    $('dailySub').textContent = dailyLabel() + ' · одинаковые гости у всех. Сравните очки!';
  }
  $('menuBest').textContent = LS.get('best', 0);
  const d = LS.get('daily_' + S.dailyDate, 0);
  $('menuDailyBest').textContent = d > 0 ? d : '—';
  $('menuOverBest').textContent = LS.get('overbest', 0);
  $('btnEndless').classList.toggle('hide', !LS.get('unlocked', false));
  const segs = [$('tempoSeg'), $('tempoSeg2')];
  for (let i = 0; i < segs.length; i++) {
    const bs = segs[i].querySelectorAll('button');
    for (let j = 0; j < bs.length; j++)
      bs[j].classList.toggle('on', bs[j].getAttribute('data-tempo') === S.tempo);
  }
}

/* ---------- таблица лидеров ---------- */
let boardMode = 'career';
const boardDate = () => S.dailyDate || todayStr();
const collFor = (mode, date) => mode === 'daily' ? 'board_daily_' + date : 'board_' + mode;
const fbReady = () => !!(window.FB && window.FB.db);
const localKey = (mode, date) => 'board_' + mode + (mode === 'daily' ? '_' + date : '');
const localBoard = (mode, date) => LS.get(localKey(mode, date), []);
const sortBoard = (list) => list.sort((a, b) => b.score - a.score);

function localSubmit(mode, date, name, score) {
  const k = localKey(mode, date), list = LS.get(k, []);
  for (let i = 0; i < list.length; i++) {
    if (list[i].name === name) {
      if (score > list[i].score) { list[i].score = score; list[i].ts = Date.now(); }
      sortBoard(list); LS.set(k, list.slice(0, 20)); return;
    }
  }
  list.push({ name, score, ts: Date.now() });
  sortBoard(list); LS.set(k, list.slice(0, 20));
}

// локальная копия + общая таблица: твои рекорды видны всегда, даже если запись отклонена
function mergeBoards(remote, local) {
  const byName = new Map();
  for (const e of remote) byName.set(e.name, { ...e });
  for (const e of local) {
    const p = byName.get(e.name);
    if (!p) byName.set(e.name, { ...e });
    else if (e.score > p.score) byName.set(e.name, { ...p, score: e.score });
  }
  return sortBoard([...byName.values()]);
}

function recordRun() {
  if (S.recorded) return; S.recorded = true;
  if (S.score <= 0) return;
  const mode = S.mode === 'daily' ? 'daily' : (S.endless ? 'endless' : 'career');
  const date = boardDate(), name = playerName().slice(0, 18);
  localSubmit(mode, date, name, S.score);           // оптимистично, всегда
  if (!fbReady()) return;
  const F = window.FB;
  F.authReady.then((uid) => {
    const ref = F.doc(F.db, collFor(mode, date), uid);
    return F.getDoc(ref).then((snap) => {
      if (snap.exists() && (snap.data().score || 0) >= S.score) return;
      return F.setDoc(ref, { name, score: S.score, ts: Date.now() });
    });
  }).catch((e) => {
    console.warn('[board] write rejected:', e && e.code, e && e.message);
  });
}

function loadBoard() {
  const listEl = $('boardList'), srcEl = $('boardSrc'), date = boardDate();
  $('boardSub').textContent = boardMode === 'daily' ? ('дежурство за ' + date)
    : (boardMode === 'endless' ? 'бесконечная вахта' : 'неделя карьеры');
  listEl.innerHTML = '<div class="bempty">Смотрю, кто тут самый бдительный…</div>';

  function done(list, src) {
    srcEl.innerHTML = src;
    if (!list || !list.length) { listEl.innerHTML = '<div class="bempty">Пока пусто. Стань первым — двор запомнит.</div>'; return; }
    const me = playerName(), myUid = window.FB && window.FB.uid;
    let html = '';
    for (let i = 0; i < list.length && i < 15; i++) {
      const e = list[i];
      const sc = Math.max(0, Math.floor(Number(e.score) || 0));
      const isMe = (myUid && e.id === myUid) || (!e.id && e.name === me) || (e.name === me);
      html += '<div class="brow' + (i===0?' top1':(i===1?' top2':(i===2?' top3':''))) + (isMe?' me':'') + '">'
        + '<span class="rk">' + (i+1) + '</span><span class="nm">' + esc(e.name) + '</span><span class="sc">' + sc + '</span></div>';
    }
    listEl.innerHTML = html;
  }

  const local = localBoard(boardMode, date);
  if (!fbReady()) { done(local, 'Источник: <b>ЭТА ЛАВКА</b> · офлайн-режим'); return; }
  const F = window.FB;
  F.getDocs(F.query(F.collection(F.db, collFor(boardMode, date)), F.orderBy('score','desc'), F.limit(20)))
    .then((qs) => {
      const remote = []; qs.forEach((d) => remote.push({ ...d.data(), id: d.id }));
      done(mergeBoards(remote, local), 'Источник: <b>ВЕСЬ ДВОР</b> · общая таблица');
    })
    .catch((e) => {
      const code = (e && e.code) || 'offline';
      console.warn('[board] read failed:', code, e && e.message);
      done(local, 'Источник: <b>ЭТА ЛАВКА</b> · нет связи (' + esc(code) + ')');
    });
}

function openBoard() {
  const u = tgUser(), inp = $('nickInput');
  if (u && u.first_name) { inp.value = u.first_name; inp.disabled = true; inp.title = 'Имя из Telegram'; }
  else { inp.value = LS.get('nick', ''); inp.disabled = false; }
  show('board');
  loadBoard();
}
function bindBoard() {
  $('btnBoardClose').addEventListener('click', () => { A.noise(0.05, 900, 0.18); haptic('tap'); show('menu'); });
  $('btnBoardRefresh').addEventListener('click', loadBoard);
  $('btnNickSave').addEventListener('click', () => {
    const v = $('nickInput').value.trim(); if (!v) return;
    LS.set('nick', v); toast('Теперь ты «' + v + '» в таблице'); loadBoard();
  });
  $('boardTabs').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    boardMode = b.getAttribute('data-bmode');
    const bs = $('boardTabs').querySelectorAll('button');
    for (let i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i] === b);
    A.noise(0.04, 1400, 0.12);
    loadBoard();
  });
}
window.addEventListener('fb-ready', () => { if (S.screen === 'board') loadBoard(); });
window.addEventListener('fb-auth', () => { if (S.screen === 'board') loadBoard(); });

/* ---------- режимы / смены / отчёт ---------- */
function startCareer() {
  S.mode='career'; S.endless=false; S.day=1; S.score=0; S.shownScore=0; S.bestCombo=0; S.lastV=[]; S.recorded=false;
  S.rng = makeRng((Date.now() ^ 0x9e3779b9) >>> 0);
  briefDay();
}
function startDaily() {
  S.mode='daily'; S.endless=false; S.dailyDate=todayStr(); S.recorded=false;
  S.rng = makeRng(hashStr('pdz_' + S.dailyDate));
  S.score=0; S.shownScore=0; S.bestCombo=0; S.lastV=[];
  S.rules=DAYS[6].rules.slice(); S.quota=15; S.patBase=16; S.extra=.7; S.tut=0;
  $('briefTitle').textContent='ДЕЖУРСТВО ДНЯ'; $('briefTitle').style.color='#c22e7d';
  $('briefSub').textContent=dailyLabel()+' · одинаковые гости у всех игроков';
  renderRules($('briefAllow'), $('briefDeny'));
  $('briefNote').textContent='«Все правила разом, 15 гостей, темп стандартный. Один заход — одна история. Хвастайся результатом в чатах. Домком.»';
  $('briefMeta').innerHTML='<span>15 ГОСТЕЙ</span><span>~16 СЕК НА ГОСТЯ</span><span>3 НЕРВА</span>';
  $('btnStart').textContent='НА ДЕЖУРСТВО';
  show('brief');
}
function startEndless() {
  S.mode='career'; S.endless=true; S.endlessN=0; S.recorded=false;
  S.rng = makeRng((Date.now() ^ 0x51ed270b) >>> 0);
  S.score=0; S.shownScore=0; S.bestCombo=0; S.lastV=[];
  S.rules=DAYS[6].rules.slice(); S.quota=Infinity; S.patBase=15; S.extra=.8; S.tut=0;
  $('briefTitle').textContent='СВЕРХУРОЧНАЯ ВАХТА'; $('briefTitle').style.color='#2b5fae';
  $('briefSub').textContent='бесконечный поток · темп нарастает с каждым гостем';
  renderRules($('briefAllow'), $('briefDeny'));
  $('briefNote').textContent='«Пенсия отменяется. Гости идут, пока ты стоишь. Сколько выдержишь — столько ты и легенда. Домком.»';
  $('briefMeta').innerHTML='<span>∞ ГОСТЕЙ</span><span>ТЕМП ↑</span><span>3 НЕРВА</span>';
  $('btnStart').textContent='НА ВАХТУ ∞';
  show('brief');
}
function briefDay() {
  const d = DAYS[S.day-1];
  S.rules=d.rules.slice(); S.quota=d.quota; S.patBase=d.pat; S.extra=d.extra;
  S.tut = (S.day === 1) ? 2 : 0;
  $('briefTitle').textContent='СМЕНА '+S.day+'/7'; $('briefTitle').style.color='';
  $('briefSub').textContent=d.title;
  renderRules($('briefAllow'), $('briefDeny'));
  $('briefNote').textContent=d.note;
  const pat = Math.round(d.pat * TEMPO[S.tempo] * 10) / 10;
  $('briefMeta').innerHTML='<span>'+d.quota+' ГОСТЕЙ</span><span>~'+pat+' СЕК НА ГОСТЯ</span><span>3 НЕРВА</span>';
  $('btnStart').textContent='НА ВАХТУ';
  show('brief');
}
function beginShift() {
  clearQueue();
  S.nerves=3; S.served=0; S.ok=0; S.bad=0; S.combo=0;
  S.dayStartScore=S.score; S.visitor=null; S.locked=true;
  renderRules($('rulesAllow'), $('rulesDeny'));
  renderRules($('pauseAllow'), $('pauseDeny'));
  $('card').className='gone';
  show('play'); S.screen='play';
  $('dayPill').textContent = S.mode==='daily'?'ДЕЖУРСТВО':(S.endless?'ВАХТА ∞':'СМЕНА '+S.day+'/7');
  renderHud();
  schedule(420, spawnVisitor);
}
function endDay() {
  if (S.mode === 'daily') { S.prevDailyBest = LS.get('daily_' + S.dailyDate, 0); recordRun(); }
  saveBest(); A.jingle();
  const st = $('stage').getBoundingClientRect();
  confetti(st.width/2, st.height*0.3, 70);
  schedule(750, () => { buildReport(); show('report'); });
}
function buildReport() {
  const daily = S.mode === 'daily';
  $('repTitle').textContent = daily ? 'ДЕЖУРСТВО СДАНО' : 'ВЕЧЕРНИЙ ОТЧЁТ';
  $('repSub').textContent = daily ? dailyLabel() : ('Смена '+S.day+'/7 · '+DAYS[S.day-1].title);
  const acc = S.served > 0 ? S.ok / S.served : 0;
  let rows = ''
    + '<div class="rrow"><span>Верных решений</span><b>'+S.ok+'/'+S.served+'</b></div>'
    + '<div class="rrow"><span>Лучший раж</span><b>×'+S.bestCombo+'</b></div>'
    + '<div class="rrow"><span>Нервы уцелели</span><b>'+S.nerves+'/3</b></div>'
    + '<div class="rrow total"><span>Авторитет за смену</span><b>+'+(S.score-S.dayStartScore)+'</b></div>'
    + '<div class="rrow total"><span>Всего авторитета</span><b>'+S.score+'</b></div>';
  if (daily) {
    const best = LS.get('daily_' + S.dailyDate, 0);
    rows += '<div class="rrow"><span>Рекорд дня</span><b>'+best+(S.score>S.prevDailyBest&&S.score>0?' 🏆':'')+'</b></div>';
  }
  $('repRows').innerHTML = rows;
  $('repComment').textContent = acc>=1 ? pick(Math.random,COMMENTS_HI) : (acc>=.75 ? pick(Math.random,COMMENTS_MID) : pick(Math.random,COMMENTS_LOW));
  let next = '';
  if (!daily && !S.endless && S.day < 7) {
    const cur = DAYS[S.day-1].rules, nxt = DAYS[S.day].rules;
    for (let i = 0; i < nxt.length; i++) {
      if (cur.indexOf(nxt[i]) < 0) {
        const r = RULES[nxt[i]];
        next += '<span class="rchip '+(r.always?'always':(r.kind==='allow'?'ok':'no'))+'">'+icon(nxt[i],12)+r.rule+'<span class="newtag">НОВОЕ</span></span> ';
      }
    }
    $('repNew').innerHTML = next ? ('<div class="nt">ЗАВТРА ДОБАВЛЯЕТСЯ:</div><div class="rcol">'+next+'</div>') : '';
    $('btnNext').textContent = 'СМЕНА '+(S.day+1)+' →';
  } else if (daily) { $('repNew').innerHTML=''; $('btnNext').textContent='ЕЩЁ ЗАХОД'; }
  else { $('repNew').innerHTML=''; $('btnNext').textContent='ФИНАЛ НЕДЕЛИ ★'; }
  $('repStamp').textContent='СДАНА'; $('repStamp').classList.remove('bad');
}
function failRun() {
  if (S.mode !== 'daily') { recordRun(); saveBest(); }
  A.sad();
  schedule(650, () => {
    $('failTitle').textContent = S.endless ? 'ВАХТА ОКОНЧЕНА' : 'НЕРВЫ СДАЛИ';
    $('failText').textContent = pick(Math.random, FAILS) + ' Итог: ' + S.score + ' авторитета, ранг «' + rankFor(S.score) + '».';
    let near = '';
    if (S.endless) { const ob = LS.get('overbest',0); if (ob > S.score) near = 'До рекорда вахты не хватило '+(ob-S.score)+'. Обидно же!'; else if (S.score>0) near='Новый рекорд вахты!'; }
    else if (S.mode !== 'daily') { const b = LS.get('best',0); if (b > S.score) near = 'До рекорда не хватило '+(b-S.score)+'. Слабо дожать?'; }
    $('failNear').textContent = near;
    $('btnRetry').textContent = S.endless?'ЕЩЁ ВАХТУ ∞':(S.mode==='daily'?'ДЕЖУРСТВО ЗАНОВО':'ПЕРЕЖИТЬ СМЕНУ ЗАНОВО');
    show('fail');
  });
}
function victory() {
  recordRun(); saveBest(); LS.set('unlocked', true);
  $('vicScore').textContent = S.score;
  $('vicRank').textContent = rankFor(S.score);
  show('victory'); A.jingle();
  const st = $('stage').getBoundingClientRect(); let n = 0;
  const iv = setInterval(() => {
    confetti(st.width*Math.random(), st.height*0.25, 26);
    if (++n > 5 || S.screen !== 'victory') clearInterval(iv);
  }, 450);
}

/* ---------- решения ---------- */
function cardCenter() {
  const st = $('stage').getBoundingClientRect(), c = $('card').getBoundingClientRect();
  return { x: c.left - st.left + c.width/2, y: c.top - st.top + c.height/2 };
}
function decide(allowed) {
  if (S.screen !== 'play' || S.locked || !S.visitor) return;
  S.locked = true; $('actions').classList.add('locked'); renderTut(); cancelDrag();
  const v = S.visitor, correct = (allowed === v.should);
  const card = $('card');
  const stamp = card.querySelector(allowed ? '.s-allow' : '.s-deny');
  if (stamp) { stamp.style.opacity = '1'; stamp.classList.add('slam'); }
  A.stamp(); haptic('tap');
  if (allowed) A.doorOpen(); else A.doorSlam();
  const c = cardCenter();
  burst(c.x, c.y, allowed ? '#3fae6a' : '#e23b2e', 12);
  if (S.tut > 0) S.tut--;
  S.served++;
  if (correct) {
    S.ok++; S.combo++; if (S.combo > S.bestCombo) S.bestCombo = S.combo;
    const speed = Math.round(50 * (v.left / v.total));
    const pts = 100 + Math.min(S.combo-1, 15)*15 + speed;
    S.score += pts;
    floater('+' + pts, false);
    A.good(S.combo); haptic('ok');
    if (speed > 35) { const w = $('cardWrap'); w.classList.remove('pulse'); void w.offsetWidth; w.classList.add('pulse'); }
    if (v.tricky) showVerdict(v.traits.indexOf('cat')>=0 ? 'Кот — всегда. Даже с поличным. Мурчит — значит свой.' : 'Запрет сильнее ключа. Правильно!', false);
  } else {
    S.bad++; S.combo = 0; S.nerves--;
    floater('−НЕРВ', true);
    A.bad(); haptic('bad');
    const st = $('stage'); st.classList.remove('shake'); void st.offsetWidth; st.classList.add('shake');
    showVerdict(reasonFor(v, allowed), true);
  }
  renderHud();
  if (!correct) heartLoss();
  schedule(170, () => card.classList.add(allowed ? 'fly-r' : 'fly-l'));
  schedule(620, () => {
    card.classList.add('gone');
    if (S.nerves <= 0) { failRun(); return; }
    if (S.served >= S.quota) { endDay(); return; }
    spawnVisitor();
  });
}
function timeoutVisitor() {
  if (S.locked || !S.visitor) return;
  S.locked = true; $('actions').classList.add('locked'); renderTut(); cancelDrag();
  if (S.tut > 0) S.tut--;
  S.served++; S.bad++; S.combo = 0; S.nerves--;
  floater('−НЕРВ', true); A.bad(); haptic('bad');
  showVerdict('Замешкалась! Нерешительность тоже жрёт нервы. Решай быстрее.', true);
  const st = $('stage'); st.classList.remove('shake'); void st.offsetWidth; st.classList.add('shake');
  $('card').classList.add('leave');
  renderHud();
  heartLoss();
  schedule(520, () => {
    $('card').classList.add('gone');
    if (S.nerves <= 0) { failRun(); return; }
    if (S.served >= S.quota) { endDay(); return; }
    spawnVisitor();
  });
}

/* ---------- шаринг ---------- */
function shareText() {
  const mode = S.mode === 'daily' ? ('Дежурство дня ' + dailyLabel())
    : (S.endless ? 'Сверхурочная вахта' : 'Карьера, смена ' + S.day + '/7');
  let txt = '👵 ПОДЪЕЗДНЫЙ ДОЗОР\n' + mode + ': ' + S.score + ' авторитета\nРанг: «' + rankFor(S.score) + '» · лучший раж ×' + S.bestCombo;
  if (S.tempo === 'turbo' && S.mode !== 'daily') txt += '\nРежим: 🔥 ТУРБО';
  txt += '\nСлабо переплюнуть Клавдию Петровну?';
  if (location.protocol === 'http:' || location.protocol === 'https:') txt += '\n' + location.href;
  return txt;
}
function legacyCopy(txt) {
  const ta = document.createElement('textarea');
  ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); toast('Скопировано! Кидай в чат 👵'); }
  catch (e) { toast('Не вышло скопировать :('); }
  ta.remove();
}
function copyText(txt) {
  if (navigator.clipboard && navigator.clipboard.writeText)
    navigator.clipboard.writeText(txt).then(() => toast('Скопировано! Кидай в чат 👵'), () => legacyCopy(txt));
  else legacyCopy(txt);
}
function doShare() {
  const txt = shareText(), t = tg();
  if (t && t.switchInlineQuery) { try { t.switchInlineQuery(txt.slice(0, 250), ['users','groups']); return; } catch (e) {} }
  if (navigator.share) { navigator.share({ text: txt }).catch(() => copyText(txt)); return; }
  copyText(txt);
}

/* ---------- свайп ---------- */
const drag = { on:false, id:null, x0:0, y0:0, t0:0, dx:0 };
const card = $('card');
function cancelDrag() {
  if (!drag.on) return;
  drag.on = false;
  try { card.releasePointerCapture(drag.id); } catch (e) {}
  card.classList.remove('drag');
  card.style.transform = '';
}
function bindDrag() {
  card.addEventListener('pointerdown', (e) => {
    if (S.screen !== 'play' || S.locked || !S.visitor) return;
    if (drag.on) return;
    drag.on = true; drag.id = e.pointerId;
    drag.x0 = e.clientX; drag.y0 = e.clientY; drag.t0 = performance.now(); drag.dx = 0;
    card.classList.add('drag');
    try { card.setPointerCapture(e.pointerId); } catch (e) {}
  });
  card.addEventListener('pointermove', (e) => {
    if (!drag.on || e.pointerId !== drag.id) return;
    if (S.locked || !S.visitor) { cancelDrag(); return; }
    drag.dx = e.clientX - drag.x0;
    const dy = (e.clientY - drag.y0) * 0.18;
    card.style.transform = 'translate(' + drag.dx + 'px,' + dy + 'px) rotate(' + (drag.dx*0.06) + 'deg)';
    const k = clamp((Math.abs(drag.dx)-18)/85, 0, 1);
    const sa = card.querySelector('.s-allow'), sd = card.querySelector('.s-deny');
    if (sa) sa.style.opacity = drag.dx > 0 ? k : 0;
    if (sd) sd.style.opacity = drag.dx < 0 ? k : 0;
  });
  function endDrag(e) {
    if (!drag.on || e.pointerId !== drag.id) return;
    drag.on = false;
    try { card.releasePointerCapture(e.pointerId); } catch (e) {}
    card.classList.remove('drag');
    const vel = Math.abs(drag.dx) / Math.max(1, performance.now() - drag.t0);
    if (Math.abs(drag.dx) > 90 || (vel > 0.55 && Math.abs(drag.dx) > 34)) {
      card.style.transform = '';
      decide(drag.dx > 0);
    } else {
      card.style.transform = '';
      const sa = card.querySelector('.s-allow'), sd = card.querySelector('.s-deny');
      if (sa) sa.style.opacity = 0;
      if (sd) sd.style.opacity = 0;
    }
  }
  card.addEventListener('pointerup', endDrag);
  card.addEventListener('pointercancel', endDrag);
}

/* ---------- ввод ---------- */
function resumePlay() {
  show('play'); S.screen = 'play';
  $('actions').classList.toggle('locked', S.locked);
  renderTut();
}
function retryCareer() {
  S.score = S.dayStartScore; S.shownScore = S.score;
  S.recorded = false; S.bestCombo = 0; S.lastV = [];
  cancelDrag(); beginShift();
}
function bindInput() {
  bindDrag();
  $('btnNo').addEventListener('click', () => decide(false));
  $('btnYes').addEventListener('click', () => decide(true));
  $('btnSound').addEventListener('click', () => { A.init(); A.setOn(!A.on); renderSoundBtn(); });
  $('btnHaptic').addEventListener('click', () => { H.on = !H.on; LS.set('haptics', H.on); renderHapticBtn(); toast(H.on ? 'Вибрация включена' : 'Вибрация выключена'); });
  $('btnPause').addEventListener('click', () => { if (S.screen === 'play') { cancelDrag(); refreshMenu(); show('pause'); } });

  $('btnCareer').addEventListener('click', startCareer);
  $('btnDaily').addEventListener('click', startDaily);
  $('btnEndless').addEventListener('click', startEndless);
  $('btnStart').addEventListener('click', () => { cancelDrag(); beginShift(); });
  $('btnNext').addEventListener('click', () => {
    if (S.mode === 'daily') { startDaily(); return; }
    if (S.day >= 7) { victory(); return; }
    S.day++; briefDay();
  });

  $('btnRepMenu').addEventListener('click', () => show('menu'));
  $('btnShareRep').addEventListener('click', doShare);
  $('btnShareFail').addEventListener('click', doShare);
  $('btnShareVic').addEventListener('click', doShare);
  $('btnRetry').addEventListener('click', () => {
    if (S.mode === 'daily') { startDaily(); return; }
    if (S.endless) { startEndless(); return; }
    retryCareer();
  });
  $('btnFailMenu').addEventListener('click', () => show('menu'));
  $('btnFailClose').addEventListener('click', () => show('menu'));
  $('btnEndlessGo').addEventListener('click', startEndless);
  $('btnVicMenu').addEventListener('click', () => show('menu'));
  $('btnBriefClose').addEventListener('click', () => { A.noise(0.05, 900, 0.18); haptic('tap'); show('menu'); });
  $('btnBoard').addEventListener('click', () => { A.noise(0.05, 900, 0.18); openBoard(); });

  $('btnResume').addEventListener('click', resumePlay);
  $('btnRestartDay').addEventListener('click', () => {
    if (S.mode === 'daily') { startDaily(); return; }
    if (S.endless) { startEndless(); return; }
    retryCareer();
  });
  $('btnPauseMenu').addEventListener('click', () => show('menu'));

  const bindTempo = (segId) => $(segId).addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    S.tempo = b.getAttribute('data-tempo'); LS.set('tempo', S.tempo);
    refreshMenu();
    toast(S.tempo === 'calm' ? 'Темп: спокойно. Пенсия.' : (S.tempo === 'turbo' ? 'Темп: ТУРБО. Валерьянку держи наготове.' : 'Темп: обычный.'));
  });
  bindTempo('tempoSeg'); bindTempo('tempoSeg2');

  document.addEventListener('keydown', (e) => {
    A.init();
    if (e.key === 'ArrowLeft') decide(false);
    else if (e.key === 'ArrowRight') decide(true);
    else if (e.key === 'Escape') {
      if (S.screen === 'play') { cancelDrag(); refreshMenu(); show('pause'); }
      else if (S.screen === 'pause') resumePlay();
      else if (S.screen !== 'menu') show('menu');
    }
  });
  document.addEventListener('pointerdown', () => A.init(), { once: false });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && S.screen === 'play') { cancelDrag(); refreshMenu(); show('pause'); }
  });
}

/* ---------- вьюпорт / Telegram / цикл ---------- */
function fit() {
  const t = tg(); let h = window.innerHeight;
  try { if (t && t.viewportStableHeight) h = t.viewportStableHeight; } catch (e) {}
  $('stage').style.height = h + 'px';
  sizeCanvas();
}
window.addEventListener('resize', fit);
window.addEventListener('orientationchange', () => setTimeout(fit, 120));

let tgInited = false;
function wireTelegram() {
  if (tgInited) return;
  const t = initTelegramBasics(); if (!t) return;
  tgInited = true;
  try {
    if (t.BackButton) t.BackButton.onClick(() => {
      if (S.screen === 'play') { cancelDrag(); refreshMenu(); show('pause'); }
      else if (S.screen !== 'menu') show('menu');
    });
    t.onEvent('viewportChanged', fit);
  } catch (e) {}
}
if (window.Telegram && window.Telegram.WebApp) wireTelegram();
else document.addEventListener('DOMContentLoaded', () => setTimeout(wireTelegram, 300));
window.addEventListener('load', () => { wireTelegram(); fit(); });

let lastT = performance.now(), scoreShown = -1;
function loop(now) {
  requestAnimationFrame(loop);
  let dt = (now - lastT) / 1000; lastT = now;
  if (dt > 0.05) dt = 0.05;
  if (document.hidden) return;

  if (S.screen === 'play') {
    for (let i = S.queue.length - 1; i >= 0; i--) {
      S.queue[i].left -= dt * 1000;
      if (S.queue[i].left <= 0) { const fn = S.queue[i].fn; S.queue.splice(i, 1); fn(); }
    }
    if (S.visitor && !S.locked && S.tut === 0) {
      const v = S.visitor, prev = v.left;
      v.left -= dt;
      const bar = $('card').querySelector('.pat i');
      if (bar) {
        const k = clamp(v.left / v.total, 0, 1);
        bar.style.width = (k * 100) + '%';
        bar.className = k < .25 ? 'danger' : (k < .55 ? 'warn' : '');
      }
      if (v.left < 4.2 && Math.ceil(prev) !== Math.ceil(v.left) && v.left > 0) A.tick();
      if (v.left <= 0) timeoutVisitor();
    }
  }

  S.shownScore += (S.score - S.shownScore) * Math.min(1, dt * 9);
  if (Math.abs(S.score - S.shownScore) < 1) S.shownScore = S.score;
  const rs = Math.round(S.shownScore);
  if (rs !== scoreShown) { scoreShown = rs; $('scoreVal').textContent = rs; }

  A.ambT -= dt;
  if (A.ambT <= 0) { A.ambT = 1.4 + Math.random() * 2.4; A.cricket(); }
  drawParts(dt);
  bgUpdate(dt, S.screen);
}

/* ---------- статичные иконки / герой / старт ---------- */
$('btnNo').innerHTML = icon('no', 22) + 'НЕ ПУЩАТЬ';
$('btnYes').innerHTML = icon('yes', 22) + 'ПУСТИТЬ';
$('btnPause').innerHTML = icon('pause', 20);
$('flameIco').innerHTML = icon('flame', 16);
$('icoCareer').innerHTML = icon('star', 22);
$('icoDaily').innerHTML = icon('vial', 22);
$('icoOver').innerHTML = icon('inf', 22);
$('failArt').innerHTML = icon('vial', 74);
$('btnBoard').innerHTML = icon('star', 18) + 'ТАБЛИЦА ЛИДЕРОВ';
$('btnBriefClose').innerHTML = icon('no', 18);
$('btnFailClose').innerHTML = icon('no', 18);
$('btnBoardClose').innerHTML = icon('no', 18);
$('heroArt').innerHTML = HERO_ART;

S.dailyDate = todayStr();
$('dailySub').textContent = dailyLabel() + ' · одинаковые гости у всех. Сравните очки!';
buildWindows();
renderSoundBtn();
renderHapticBtn();
renderRules($('rulesAllow'), $('rulesDeny'));
renderHud();
refreshMenu();
fit();
bindInput();
bindBoard();
requestAnimationFrame((t) => { lastT = t; requestAnimationFrame(loop); });
