import {
  $, clamp, LS, esc, makeRng, hashStr, pick, ri, reduceMotion, todayStr, dailyLabel,
  RULES, DAYS, DAILY_CFG, ARCH, QUESTIONS, GUIDES, RANKS,
  COMMENTS_HI, COMMENTS_MID, COMMENTS_LOW, FAILS, TEMPO, CAT_ANSWERS, NAME_POOL, RESIDENT_CLAIMS
} from './data.js';
import { personSVG, HERO_ART, GUIDE_ART } from './art.js';
import { A, sizeCanvas, burst, confetti, drawParts, buildWindows, bgUpdate } from './effects.js';

const SHIFT_DURATION = 30; // секунд на обычную смену (career/daily)

const IC = {
  key:'<circle cx="7" cy="12" r="3.2"/><path d="M10.2 12H21M17 12v3M20 12v2.4"/>',
  courier:'<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/>',
  guitar:'<path d="M14 4l6 6M17.5 6.5L11 13"/><path d="M10 12.6c-2.6-.7-5.2.8-5.8 3.1-.5 2 .9 4 3.1 4.5 2.4.5 4.7-1 5.1-3.5.3-1.7-.6-3.5-2.4-4.1z"/>',
  leaflet:'<path d="M6 3h9l3 3v15H6z"/><path d="M9 9h6M9 13h6M9 17h4"/>',
  dog:'<path d="M7 6h8l4 4-2 2v5a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V9z"/><path d="M7 6L5 10v4"/>',
  cat:'<path d="M5 9l2-5 3 3h4l3-3 2 5v6a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5z"/>',
  bouquet:'<path d="M12 21v-8M8.5 21h7"/><circle cx="8" cy="8" r="2.3"/><circle cx="16" cy="8" r="2.3"/><circle cx="12" cy="5" r="2.3"/>',
  master:'<path d="M14.5 6.5a4 4 0 0 0-5.7 4.8L3 17v4h4l5.7-5.8a4 4 0 0 0 4.8-5.7L14.7 12l-2.7-2.7z"/>',
  child:'<circle cx="12" cy="7" r="3.4"/><path d="M7 21v-3.5a5 5 0 0 1 10 0V21"/>',
  heart:'<path d="M12 21C7 16.9 2 13 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1C13.1 3.8 14.8 3 16.5 3 19.6 3 22 5.4 22 8.5c0 4.5-5 8.4-10 12.5z" fill="currentColor" stroke="none"/>',
  yes:'<path d="M4 12.5l5.5 5.5L20 6.5"/>',
  no:'<path d="M6 6l12 12M18 6L6 18"/>',
  sndOn:'<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" stroke="none"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  sndOff:'<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" stroke="none"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>',
  pause:'<rect x="6" y="4" width="4" height="16" rx="1.5" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1.5" fill="currentColor" stroke="none"/>',
  share:'<path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 13v6h14v-6"/>',
  flame:'<path d="M12 2c1.2 3.5-3.5 5.2-3.5 9.3a3.9 3.9 0 0 0 7.8.6C16.3 8 13.2 6 12 2z" fill="currentColor" stroke="none"/>',
  star:'<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/>',
  vial:'<path d="M9 2.5h6M10 2.5v4.5l-3.2 5.2V19a2.5 2.5 0 0 0 2.5 2.5h5.4A2.5 2.5 0 0 0 17.2 19v-6.8L14 7V2.5"/><path d="M7.5 15h9"/>',
  inf:'<path d="M12 12c-2-3-3.5-4-5.2-4A4 4 0 0 0 3 12a4 4 0 0 0 3.8 4c1.7 0 3.2-1 5.2-4zm0 0c2 3 3.5 4 5.2 4A4 4 0 0 0 21 12a4 4 0 0 0-3.8-4c-1.7 0-3.2 1-5.2 4z"/>',
  eye:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.6"/>',
  home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  vibOn:'<rect x="8.5" y="3" width="7" height="18" rx="2"/><path d="M4.5 8.5v7M2 10v4M19.5 8.5v7M22 10v4"/>',
  vibOff:'<rect x="8.5" y="3" width="7" height="18" rx="2"/><path d="M2.5 2.5l19 19" stroke-width="2.4"/>'
};
function icon(n, s, c) { return '<svg class="' + (c||'') + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>'; }

function tg() { return (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null; }
function tgUser() { try { const t = tg(); return (t && t.initDataUnsafe && t.initDataUnsafe.user) ? t.initDataUnsafe.user : null; } catch (e) { return null; } }
function playerName() { const u = tgUser(); if (u && u.first_name) return u.first_name; return LS.get('nick','') || 'Гость с лавки'; }
const H = { on: LS.get('haptics', true) };
function haptic(k) { if (!H.on) return; try { const t = tg(); if (!t || !t.HapticFeedback) return;
  if (k==='ok') t.HapticFeedback.notificationOccurred('success'); else if (k==='bad') t.HapticFeedback.notificationOccurred('error'); else t.HapticFeedback.impactOccurred('medium'); } catch (e) {} }
function initTelegramBasics() { const t = tg(); if (!t) return null; try { t.ready(); t.expand();
  if (t.setHeaderColor) t.setHeaderColor('#0a2226'); if (t.setBackgroundColor) t.setBackgroundColor('#0d1b1e');
  if (t.disableVerticalSwipes) t.disableVerticalSwipes(); } catch (e) {} return t; }

const S = {
  screen:'menu', mode:'career', day:1, extra:0,
  score:0, shownScore:0, dayStartScore:0, nerves:3, combo:0, bestCombo:0,
  served:0, ok:0, bad:0, visitor:null, locked:true, tut:0, endless:false,
  rules:DAYS[0].rules, rng:makeRng(Date.now() & 0xffffffff), lastV:[],
  tempo:LS.get('tempo','norm'), dailyDate:'', queue:[], endlessN:0, recorded:false, prevDailyBest:0,
  pendingGuide:null, intuition:0, opinion:50, opDelta:0, opCount:{},
  shiftLeft: SHIFT_DURATION, ending: false
};
if (!TEMPO[S.tempo]) S.tempo = 'norm';

function schedule(ms, fn) { S.queue.push({ left: ms, fn }); }
function clearQueue() { S.queue.length = 0; }
function cfg() { return (S.mode === 'career' && !S.endless) ? DAYS[S.day-1] : DAILY_CFG; }
function mod() { return cfg().mod || {}; }
const residents = () => cfg().residents || [];

const activeRule = (t) => S.rules.indexOf(t) >= 0;
const DENY = ['guitar','leaflet','dog'];
const ALLOW = ['bouquet','master','child'];

function verdictForV(v) {
  const T = v.truthTraits;
  if (T.indexOf('cat') >= 0 && activeRule('cat')) return { should:true, flex:false };
  for (const d of DENY) if (activeRule(d) && T.indexOf(d) >= 0) return { should:false, flex:false };
  if (v.arch.courier && activeRule('courier')) return { should:false, flex:!!v.courierReal };
  if (v.livesHere) return { should:true, flex:false };
  for (const a of ALLOW) if (activeRule(a) && T.indexOf(a) >= 0) return { should:true, flex:false };
  return { should:false, flex:false };
}
function reasonFor(v, playerAllowed) {
  const T = v.truthTraits;
  if (!playerAllowed && v.should) {
    if (T.indexOf('cat') >= 0) return 'Кот — ВСЕГДА. Даже если он с листовками и наглый.';
    if (v.livesHere && v.keyState === 'forgot') return 'Ключ забыла, но квартира из списка — своя! Обидела жильца.';
    if (v.livesHere) return 'Это жилец из ' + v.claimApt + '-й! Своих не узнала?';
    if (T.indexOf('bouquet') >= 0) return 'Цветы в руке — гость к Люсе. Пускать!';
    if (T.indexOf('master') >= 0) return 'Бейдж настоящий, мастер по заявке. Трубу кто чинить будет?';
    if (T.indexOf('child') >= 0) return 'Мелкий с мячом — ребёнок жильцов, свой даже без ключа.';
    return 'Это был свой. Домком ворчит.';
  }
  if (playerAllowed && v.keyState === 'fake') return 'Ключ мутный да гнутый — поддельный. Это чужак.';
  if (playerAllowed && v.arch.impostor) return 'Ключ есть, а квартиры нет в списке. Самозванец.';
  if (playerAllowed && v.arch.courier && !v.courierReal) return 'Курьер шифровался в чужую квартиру. Обманщик.';
  for (const d of DENY) if (activeRule(d) && T.indexOf(d) >= 0) return '«' + RULES[d].chip + '» — сегодня запрет.';
  if (playerAllowed && !v.livesHere) return 'Ни ключа настоящего, ни квартиры в списке — чужак.';
  return 'Чужак. Таких не пущаем.';
}
function tricky(v) { return !!v.hidden || v.arch.impostor || (v.arch.courier && v.courierReal) || v.keyState === 'forgot' || (v.keyState === 'fake'); }

function renderRules(allowEl, denyEl) {
  let a = '', d = '';
  for (const t of S.rules) {
    const r = RULES[t];
    if (t === 'resident') { a += '<span class="rchip ok">' + icon('home',12) + 'Жилец (ключ / список)</span>'; continue; }
    if (t === 'courier') { d += '<span class="rchip no">' + icon('courier',12) + 'Курьер — не пущать</span><span class="rchip base">' + icon('yes',12) + '…кроме квартиры из списка</span>'; continue; }
    const chip = '<span class="rchip ' + (r.always ? 'always' : (r.kind === 'allow' ? 'ok' : 'no')) + '">' + icon(t,12) + r.rule + '</span>';
    if (r.kind === 'allow') a += chip; else d += chip;
  }
  d += '<span class="rchip no base">' + icon('no',12) + 'Чужак без ключа и не из списка</span>';
  allowEl.innerHTML = a; denyEl.innerHTML = d;
}
function renderResidents() {
  const list = residents();
  const html = list.length ? '<span class="rl">СВОИ:</span>' + list.map((r) => '<span class="reschip">' + r.apt + ' · ' + esc(r.name) + '</span>').join('') : '';
  for (const id of ['resRow','briefRes']) { const el = $(id); if (list.length) { el.classList.remove('hide'); el.innerHTML = html; } else { el.classList.add('hide'); el.innerHTML = ''; } }
}

function falseApt(rng, list) { for (let i = 0; i < 24; i++) { const a = String(ri(rng, 1, 60)); if (!list.some((r) => r.apt === a)) return a; } return '61'; }

function genVisitor() {
  const rng = S.rng, m = mod(), pool = [];
  for (const a of ARCH) {
    if (a.impostor && !(m.impostor > 0)) continue;
    let fits = true;
    for (const n of a.need) if (!activeRule(n)) fits = false;
    if (fits) pool.push(a);
  }
  let forceV = null;
  if (S.lastV.length >= 3 && S.lastV[2] === S.lastV[1] && S.lastV[1] === S.lastV[0]) forceV = !S.lastV[2];
  let arch = null, traits = null, tries = 0;
  while (tries < 40) {
    tries++;
    let total = 0; for (const p of pool) total += p.w;
    let roll = rng() * total; arch = pool[0];
    for (const p of pool) { roll -= p.w; if (roll <= 0) { arch = p; break; } }
    traits = arch.base.slice();
    for (const ex of arch.extraPool) {
      if (!activeRule(ex)) continue;
      if (ex === 'leaflet' && traits.indexOf('bouquet') >= 0) continue;
      if (ex === 'bouquet' && traits.indexOf('leaflet') >= 0) continue;
      if (rng() < S.extra * .5 && traits.length < 3) traits.push(ex);
    }
    const probe = verdictForV({ truthTraits: traits, arch, livesHere: !!arch.lives, courierReal: false });
    if (forceV === null || probe.should === forceV) break;
  }

  const list = residents();
  const hasList = list.length > 0;
  let livesHere = !!arch.lives;
  if (arch.lostMaybe && rng() < (m.lostResident || 0)) livesHere = true;
  if (arch.impostor) livesHere = false;

  let claimName, claimApt, keyState, courierReal = false;

  if (livesHere) {
    if (hasList) { const e = pick(rng, list); claimName = e.name; claimApt = e.apt; }
    else { claimName = pick(rng, NAME_POOL); claimApt = String(ri(rng, 1, 60)); }
    keyState = (hasList && m.forgot && rng() < m.forgot) ? 'forgot' : 'real';
  } else if (arch.courier && activeRule('courier')) {
    claimName = pick(rng, NAME_POOL);
    courierReal = hasList && rng() < (m.courierLegit || 0);
    claimApt = courierReal ? pick(rng, list).apt : falseApt(rng, list);
    keyState = 'none';
  } else if (arch.impostor || arch.lostMaybe) {
    if (hasList) {
      const lie = pick(rng, ['apt','name','pair']);
      if (lie === 'apt') { claimApt = falseApt(rng, list); claimName = pick(rng, NAME_POOL); keyState = pick(rng, ['none','fake','forgot']); }
      else if (lie === 'name') { const e = pick(rng, list); claimApt = e.apt; claimName = pick(rng, NAME_POOL.filter(n => n !== e.name)); keyState = pick(rng, ['none','fake','forgot']); }
      else { const e = pick(rng, list); claimApt = e.apt; claimName = e.name; keyState = 'fake'; }
    } else { claimName = pick(rng, NAME_POOL); claimApt = String(ri(rng, 1, 60)); keyState = rng() < .5 ? 'fake' : 'none'; }
  } else {
    claimName = pick(rng, NAME_POOL);
    claimApt = hasList ? pick(rng, list).apt : String(ri(rng, 1, 60));
    keyState = 'none';
  }

  let hidden = null;
  if (m.hidden && rng() < m.hidden) {
    const cand = ['leaflet','master'].filter(t => activeRule(t) && traits.indexOf(t) < 0);
    for (const h of cand) {
      const w = verdictForV({ truthTraits: traits.concat([h]), arch, livesHere, courierReal });
      const wo = verdictForV({ truthTraits: traits, arch, livesHere, courierReal });
      if (w.should !== wo.should) { hidden = h; break; }
    }
  }
  const truthTraits = traits.concat(hidden ? [hidden] : []);
  const vv = {
    arch, visibleTraits: traits.slice(), truthTraits, hidden, revealedHidden:false,
    livesHere, keyState, courierReal, claimName, claimApt, nameKnown:false,
    line: pick(rng, arch.lines),
    asked:{}, log:[], verified:false, artSeed:(rng()*1e9)|0
  };
  const vd = verdictForV(vv);
  vv.should = vd.should; vv.flex = vd.flex;
  S.lastV.push(vv.should); if (S.lastV.length > 6) S.lastV.shift();
  vv.tricky = tricky(vv);
  return vv;
}
function questionsFor(v) {
  if (v.arch.solo) return ['cat1','cat2','cat3'];
  if (v.arch.courier && activeRule('courier')) return ['name','apt','toWhom'];
  const lvl = cfg().dlg || 1;
  let q = lvl === 1 ? ['key'] : lvl === 2 ? ['name','key','who','why'] : ['name','key','who','why','apt'];
  if (lvl >= 4) q = q.concat(['box','badge']);
  return q.filter(id => {
    if (id === 'box') return activeRule('courier') || activeRule('leaflet');
    if (id === 'badge') return activeRule('master');
    if (id === 'apt') return residents().length > 0;
    return true;
  });
}
function answerFor(v, qid) {
  if (qid === 'cat1' || qid === 'cat2' || qid === 'cat3') return { line: pick(S.rng, CAT_ANSWERS), reveal: null };
  if (qid === 'name') return { line: v.claimName + '.', reveal: null, name: true };
  if (qid === 'toWhom') {
    if (v.arch.courier) {
      const r = residents().find(x => x.apt === v.claimApt);
      return { line: 'Для ' + (r ? r.name : 'хозяина') + ', в ' + v.claimApt + '-ю.', reveal: null };
    }
    return { line: 'Какая посылка? Нет у меня посылки.', reveal: null };
  }
  const T = v.truthTraits, has = t => T.indexOf(t) >= 0;
  if (qid === 'key') {
    if (v.keyState === 'real') return { line: 'Вот, гляди, ключ как ключ.', reveal: 'key' };
    if (v.keyState === 'fake') return { line: 'Ну вот же… (мутный какой-то).', reveal: 'fakekey' };
    if (v.keyState === 'forgot') return { line: 'Забыл ключ, вот те крест.', reveal: null };
    return { line: 'Нет ключа, чего уж врать.', reveal: null };
  }
  if (qid === 'box') {
    if (v.hidden === 'leaflet') return { line: 'Там… листовки. Не говори домкому!', reveal: 'leaflet' };
    if (v.hidden === 'master') return { line: 'Инструмент, по заявке.', reveal: 'master' };
    if (has('courier')) return { line: 'Посылки, чего уж. В ' + v.claimApt + '-ю.', reveal: null };
    return { line: 'Сумка? Авоська, молоко да хлеб.', reveal: null };
  }
  if (qid === 'badge') {
    if (has('master')) return { line: 'Вот бейдж. Щиток искрит, пускай.', reveal: null };
    return { line: 'Какой бейдж? Я так, по-соседски…', reveal: null };
  }
  if (qid === 'who') {
    if (v.livesHere || v.arch.impostor || v.arch.lostMaybe) return { line: pick(S.rng, RESIDENT_CLAIMS), reveal: null };
    if (v.arch.courier) return { line: 'Заказ в ' + v.claimApt + '-ю, подпишите.', reveal: null };
    if (has('bouquet')) return { line: 'К Люсе, на чай.', reveal: null };
    if (has('master')) return { line: 'По заявке, труба.', reveal: null };
    if (has('child')) return { line: 'Мячик забрать.', reveal: null };
    return { line: 'Да к соседям я, не шуми.', reveal: null };
  }
  if (qid === 'why') {
    if (v.livesHere || v.arch.impostor || v.arch.lostMaybe) return { line: 'Домой.', reveal: null };
    return { line: 'По делу: ' + (v.arch.purpose || 'так') + '.', reveal: null };
  }
  if (qid === 'apt') return { line: 'В ' + v.claimApt + '-й.', reveal: null };
  return { line: '…', reveal: null };
}
function spawnVisitor() {
  if (S.screen !== 'play' || S.ending) return;
  const v = genVisitor();
  S.visitor = v; S.locked = false;
  const card = $('card');
  card.className = 'enter';
  card.innerHTML =
      '<div class="tell' + (v.hidden ? '' : ' gone') + '">?</div>'
    + '<div class="bubble">«' + v.line + '»</div>'
    + '<div class="art">' + personSVG(makeRng(v.artSeed), v.arch, v.visibleTraits) + '</div>'
    + '<div class="vname unknown">???</div>'
    + '<div class="dlg"></div><div class="dlglog"></div>'
    + '<div class="stamp s-allow">ПУСТИТЬ</div><div class="stamp s-deny">НЕ ПУЩАТЬ</div>';
  void card.offsetWidth;
  card.classList.remove('enter');
  $('actions').classList.remove('locked');
  updateDialogue(v);
  A.steps();
  if (v.arch.solo) schedule(300, () => A.meow());
  renderHud(); renderTut();
}
function updateArt(v) { const art = $('card').querySelector('.art'); if (art) art.innerHTML = personSVG(makeRng(v.artSeed), v.arch, v.visibleTraits); }
function updateName(v) { const el = $('card').querySelector('.vname'); if (el && v.nameKnown) { el.textContent = v.claimName; el.classList.remove('unknown'); } }

function updateDialogue(v) {
  const card = $('card');
  const dlg = card.querySelector('.dlg'), log = card.querySelector('.dlglog'), tell = card.querySelector('.tell');
  if (tell) tell.classList.toggle('gone', !v.hidden || v.revealedHidden);
  let html = '';
  if (!S.locked && !S.ending) for (const id of questionsFor(v)) {
    if (v.asked[id]) continue;
    const q = QUESTIONS[id];
    html += '<button class="qchip' + (q.proof ? ' proof' : '') + '" data-q="' + id + '">' + q.label.replace('{name}', v.claimName) + '</button>';
  }
  dlg.innerHTML = html || '<span class="dline" style="border-style:solid;opacity:.6">больше не о чем спрашивать</span>';
  log.innerHTML = v.log.map((l) => '<div class="dline">— ' + esc(l) + '</div>').join('');
}
function ask(qid) {
  if (S.screen !== 'play' || S.locked || !S.visitor || S.ending) return;
  const v = S.visitor;
  if (v.asked[qid]) return;
  const q = QUESTIONS[qid];
  v.asked[qid] = true;
  if (q.cost > 0 && !S.endless) S.shiftLeft -= q.cost;
  const res = answerFor(v, qid);
  if (q.proof) v.verified = true;
  if (res.name) v.nameKnown = true;
  if (res.reveal) {
    if (v.visibleTraits.indexOf(res.reveal) < 0) v.visibleTraits.push(res.reveal);
    if (v.hidden === res.reveal) v.revealedHidden = true;
    A.reveal();
  } else A.blip();
  v.log.push(res.line);
  updateArt(v); updateName(v); updateDialogue(v);
  haptic('tap');
}
function renderTut() {
  const hint = $('tutHint'), no = $('btnNo'), yes = $('btnYes');
  no.classList.remove('coach'); yes.classList.remove('coach');
  if (S.tut > 0 && S.visitor && !S.locked && !S.ending) {
    hint.classList.remove('hide');
    if (S.visitor.should) { hint.textContent = 'Показал настоящий ключ — свой! Свайп вправо →'; yes.classList.add('coach'); }
    else { hint.textContent = 'Ключа нет или мутный — чужак. Свайп влево ←'; no.classList.add('coach'); }
  } else hint.classList.add('hide');
}

function renderHud() {
  $('comboVal').textContent = '×' + S.combo;
  const cw = $('comboWrap');
  cw.classList.toggle('hot', S.combo > 0); cw.classList.toggle('fire', S.combo >= 5);
  $('progressVal').textContent = S.served;
  let h = '';
  for (let i = 0; i < 3; i++) h += icon('heart', 20, i < S.nerves ? '' : 'dead');
  $('nerves').innerHTML = h;
  renderShiftTimer();
  const pill = $('dayPill');
  if (S.screen === 'play' || S.screen === 'pause') pill.textContent = S.mode === 'daily' ? 'ДЕЖУРСТВО' : (S.endless ? 'ВАХТА ∞' : 'СМЕНА ' + S.day + '/7');
}
function renderShiftTimer() {
  const el = $('shiftTimer');
  if (S.endless) { el.textContent = '∞'; el.classList.remove('danger','warn'); return; }
  const t = Math.max(0, Math.ceil(S.shiftLeft));
  const m = Math.floor(t/60), s = t%60;
  el.textContent = m + ':' + String(s).padStart(2,'0');
  el.classList.toggle('danger', t <= 10);
  el.classList.toggle('warn', t > 10 && t <= 20);
}
function renderSoundBtn() { const b = $('btnSound'); b.innerHTML = icon(A.on?'sndOn':'sndOff',20); b.classList.toggle('off',!A.on); b.setAttribute('aria-pressed',A.on?'true':'false'); b.title = A.on?'Звук включён':'Звук выключен'; }
function renderHapticBtn() { const b = $('btnHaptic'); b.innerHTML = icon(H.on?'vibOn':'vibOff',20); b.classList.toggle('off',!H.on); b.setAttribute('aria-pressed',H.on?'true':'false'); b.title = H.on?'Вибрация включена':'Вибрация выключена'; }
function heartLoss() { const el = $('nerves').children[S.nerves]; if (el) el.classList.add('hit'); }
function floater(text, bad) { const el = document.createElement('div'); el.className = 'pop' + (bad?' bad':''); el.textContent = text; el.style.left = (42+Math.random()*16)+'%'; $('floaters').appendChild(el); el.addEventListener('animationend', () => el.remove()); }
let verdictTimer = null;
function showVerdict(text, err) { const bar = $('verdictBar'); bar.innerHTML = icon(err?'no':'yes',16) + '<span>' + text + '</span>'; bar.classList.toggle('err', !!err); bar.classList.add('show');
  if (verdictTimer) clearTimeout(verdictTimer); verdictTimer = setTimeout(() => bar.classList.remove('show'), 2200); }
function clearVerdict() { $('verdictBar').classList.remove('show'); if (verdictTimer) { clearTimeout(verdictTimer); verdictTimer = null; } }
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); if (t._tm) clearTimeout(t._tm); t._tm = setTimeout(() => t.classList.remove('show'), 2400); }

function opinionEvent(v, allowed) {
  const T = v.truthTraits;
  const hasDeny = DENY.some((d) => activeRule(d) && T.indexOf(d) >= 0);
  if (v.arch.courier && activeRule('courier')) {
    if (v.courierReal) return allowed ? { d:+1, k:'legitOk' } : { d:-1, k:'legitNo' };
    return allowed ? { d:-2, k:'liarMiss' } : { d:+2, k:'liarCatch' };
  }
  if (hasDeny) return allowed ? { d:-1, k:'ruleMiss' } : { d:+1, k:'ruleOk' };
  if (v.livesHere) return allowed ? { d:+1, k:'resOk' } : { d:-2, k:'resNo' };
  if (T.indexOf('cat') >= 0 || ALLOW.some((a) => activeRule(a) && T.indexOf(a) >= 0))
    return allowed ? { d:+1, k:'guestOk' } : { d:-1, k:'guestNo' };
  return allowed ? { d:-2, k:'strMiss' } : { d:+1, k:'strOk' };
}
const OP_TEXT = {
  resOk:'своих пустила по делу', resNo:'своих обидела', liarCatch:'обманщиков поймала', liarMiss:'обманщиков пропустила',
  legitOk:'курьеров в свои квартиры пустила', legitNo:'курьеров в свои квартиры завернула',
  ruleOk:'нарушителей завернула', ruleMiss:'нарушителей пропустила',
  guestOk:'гостей пустила', guestNo:'гостей обидела', strOk:'чужаков завернула', strMiss:'чужаков пропустила'
};
function applyOpinion(v, allowed) {
  const ev = opinionEvent(v, allowed);
  S.opinion = clamp(S.opinion + ev.d, 0, 100);
  S.opDelta += ev.d;
  S.opCount[ev.k] = (S.opCount[ev.k] || 0) + 1;
  return ev;
}

const OVS = { menu:'ovMenu', guide:'ovGuide', brief:'ovBrief', report:'ovReport', fail:'ovFail', victory:'ovVictory', pause:'ovPause', board:'ovBoard' };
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
function showGuide(id) { const g = GUIDES[id]; if (!g) { beginShift(); return; }
  $('guideArt').innerHTML = GUIDE_ART; $('guideTitle').textContent = g.title;
  $('guideLines').innerHTML = g.lines.map((l) => '<div class="gline">' + esc(l) + '</div>').join('');
  A.guide(); show('guide'); }
function rankFor(score) { let r = RANKS[0][1]; for (let i = 0; i < RANKS.length; i++) if (score >= RANKS[i][0]) r = RANKS[i][1]; return r; }
function saveBest() {
  if (S.mode === 'daily') { const k = 'daily_' + S.dailyDate, o = LS.get(k, 0); if (S.score > o) LS.set(k, S.score); }
  else if (S.endless) { if (S.score > LS.get('overbest', 0)) LS.set('overbest', S.score); }
  else { if (S.score > LS.get('best', 0)) LS.set('best', S.score); }
}
function refreshMenu() {
  if (S.screen === 'menu') { S.dailyDate = todayStr(); $('dailySub').textContent = dailyLabel() + ' · одинаковые гости у всех. Сравните очки!'; }
  $('menuBest').textContent = LS.get('best', 0);
  const d = LS.get('daily_' + S.dailyDate, 0);
  $('menuDailyBest').textContent = d > 0 ? d : '—';
  $('menuOverBest').textContent = LS.get('overbest', 0);
  $('btnEndless').classList.toggle('hide', !LS.get('unlocked', false));
  const segs = [$('tempoSeg'), $('tempoSeg2')];
  for (const s of segs) { const bs = s.querySelectorAll('button'); for (const b of bs) b.classList.toggle('on', b.getAttribute('data-tempo') === S.tempo); }
}

let boardMode = 'career';
const boardDate = () => S.dailyDate || todayStr();
const collFor = (m, d) => m === 'daily' ? 'board_daily_' + d : 'board_' + m;
const fbReady = () => !!(window.FB && window.FB.db);
const localKey = (m, d) => 'board_' + m + (m === 'daily' ? '_' + d : '');
const localBoard = (m, d) => LS.get(localKey(m, d), []);
const sortBoard = (l) => l.sort((a, b) => b.score - a.score);
function localSubmit(m, d, name, score) {
  const k = localKey(m, d), list = LS.get(k, []);
  for (let i = 0; i < list.length; i++) if (list[i].name === name) { if (score > list[i].score) { list[i].score = score; list[i].ts = Date.now(); } sortBoard(list); LS.set(k, list.slice(0,20)); return; }
  list.push({ name, score, ts: Date.now() }); sortBoard(list); LS.set(k, list.slice(0,20));
}
function mergeBoards(remote, local) {
  const by = new Map();
  for (const e of remote) by.set(e.name, { ...e });
  for (const e of local) { const p = by.get(e.name); if (!p) by.set(e.name, { ...e }); else if (e.score > p.score) by.set(e.name, { ...p, score: e.score }); }
  return sortBoard([...by.values()]);
}
function recordRun() {
  if (S.recorded) return; S.recorded = true;
  if (S.score <= 0) return;
  const mode = S.mode === 'daily' ? 'daily' : (S.endless ? 'endless' : 'career');
  const date = boardDate(), name = playerName().slice(0, 18);
  localSubmit(mode, date, name, S.score);
  if (!fbReady()) return;
  const F = window.FB;
  F.authReady.then((uid) => { const ref = F.doc(F.db, collFor(mode, date), uid);
    return F.getDoc(ref).then((s) => { if (s.exists() && (s.data().score||0) >= S.score) return; return F.setDoc(ref, { name, score: S.score, ts: Date.now() }); });
  }).catch((e) => console.warn('[board] write:', e && e.code));
}
function loadBoard() {
  const listEl = $('boardList'), srcEl = $('boardSrc'), date = boardDate();
  $('boardSub').textContent = boardMode === 'daily' ? ('дежурство за ' + date) : (boardMode === 'endless' ? 'бесконечная вахта' : 'неделя карьеры');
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
      html += '<div class="brow' + (i===0?' top1':(i===1?' top2':(i===2?' top3':''))) + (isMe?' me':'') + '"><span class="rk">' + (i+1) + '</span><span class="nm">' + esc(e.name) + '</span><span class="sc">' + sc + '</span></div>';
    }
    listEl.innerHTML = html;
  }
  const local = localBoard(boardMode, date);
  if (!fbReady()) { done(local, 'Источник: <b>ЭТА ЛАВКА</b> · офлайн-режим'); return; }
  const F = window.FB;
  F.getDocs(F.query(F.collection(F.db, collFor(boardMode, date)), F.orderBy('score','desc'), F.limit(20)))
    .then((qs) => { const r = []; qs.forEach((d) => r.push({ ...d.data(), id: d.id })); done(mergeBoards(r, local), 'Источник: <b>ВЕСЬ ДВОР</b> · общая таблица'); })
    .catch((e) => done(local, 'Источник: <b>ЭТА ЛАВКА</b> · нет связи (' + esc((e && e.code) || 'offline') + ')'));
}
function openBoard() { const u = tgUser(), inp = $('nickInput');
  if (u && u.first_name) { inp.value = u.first_name; inp.disabled = true; inp.title = 'Имя из Telegram'; } else { inp.value = LS.get('nick',''); inp.disabled = false; }
  show('board'); loadBoard(); }
function bindBoard() {
  $('btnBoardClose').addEventListener('click', () => { A.noise(0.05,900,0.18); haptic('tap'); show('menu'); });
  $('btnBoardRefresh').addEventListener('click', loadBoard);
  $('btnNickSave').addEventListener('click', () => { const v = $('nickInput').value.trim(); if (!v) return; LS.set('nick', v); toast('Теперь ты «' + v + '» в таблице'); loadBoard(); });
  $('boardTabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; boardMode = b.getAttribute('data-bmode');
    const bs = $('boardTabs').querySelectorAll('button'); for (let i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i] === b); A.noise(0.04,1400,0.12); loadBoard(); });
}
window.addEventListener('fb-ready', () => { if (S.screen === 'board') loadBoard(); });
window.addEventListener('fb-auth', () => { if (S.screen === 'board') loadBoard(); });

function resetRun() { S.score=0; S.shownScore=0; S.bestCombo=0; S.lastV=[]; S.recorded=false; S.intuition=0; S.opinion=50; }
function resetDay() { S.opDelta = 0; S.opCount = {}; }
function startCareer() { S.mode='career'; S.endless=false; S.day=1; resetRun(); S.rng = makeRng((Date.now() ^ 0x9e3779b9) >>> 0); briefDay(); }
function startDaily() { S.mode='daily'; S.endless=false; S.dailyDate=todayStr(); resetRun(); S.rng = makeRng(hashStr('pdz_' + S.dailyDate));
  S.rules=DAYS[6].rules.slice(); S.extra=.7; S.tut=0;
  $('briefTitle').textContent='ДЕЖУРСТВО ДНЯ'; $('briefTitle').style.color='#c22e7d';
  $('briefSub').textContent=dailyLabel()+' · одинаковые гости у всех игроков';
  renderRules($('briefAllow'), $('briefDeny')); renderResidents();
  $('briefNote').textContent='«Все правила разом, самозванцы на месте. 30 секунд. Домком.»';
  $('briefMeta').innerHTML='<span>'+SHIFT_DURATION+' СЕК</span><span>3 НЕРВА</span><span>МНЕНИЕ '+S.opinion+'/100</span>';
  $('btnStart').textContent='НА ДЕЖУРСТВО'; S.pendingGuide=null; show('brief'); }
function startEndless() { S.mode='career'; S.endless=true; S.endlessN=0; resetRun(); S.rng = makeRng((Date.now() ^ 0x51ed270b) >>> 0);
  S.rules=DAYS[6].rules.slice(); S.extra=.8; S.tut=0;
  $('briefTitle').textContent='СВЕРХУРОЧНАЯ ВАХТА'; $('briefTitle').style.color='#2b5fae';
  $('briefSub').textContent='бесконечный поток · без таймера';
  renderRules($('briefAllow'), $('briefDeny')); renderResidents();
  $('briefNote').textContent='«Пенсия отменяется. Гости идут, пока ты стоишь. Три ошибки — всё. Домком.»';
  $('briefMeta').innerHTML='<span>БЕЗ ЛИМИТА</span><span>ДО 3 ОШИБОК</span><span>МНЕНИЕ '+S.opinion+'/100</span>';
  $('btnStart').textContent='НА ВАХТУ ∞'; S.pendingGuide=null; show('brief'); }
function briefDay() {
  const d = DAYS[S.day-1];
  S.rules=d.rules.slice(); S.extra=d.extra;
  S.tut = (S.day === 1) ? 2 : 0;
  S.pendingGuide = d.guide || null;
  $('briefTitle').textContent='СМЕНА '+S.day+'/7'; $('briefTitle').style.color='';
  $('briefSub').textContent=d.title;
  renderRules($('briefAllow'), $('briefDeny')); renderResidents();
  $('briefNote').textContent=d.note;
  $('briefMeta').innerHTML='<span>'+SHIFT_DURATION+' СЕК</span><span>3 НЕРВА</span><span>МНЕНИЕ '+S.opinion+'/100</span>';
  $('btnStart').textContent='НА ВАХТУ';
  show('brief');
}
function beginShift() {
  clearQueue(); resetDay();
  S.nerves=3; S.served=0; S.ok=0; S.bad=0; S.combo=0;
  S.dayStartScore=S.score; S.visitor=null; S.locked=true;
  S.ending = false;
  S.shiftLeft = S.endless ? Infinity : SHIFT_DURATION;
  renderRules($('rulesAllow'), $('rulesDeny')); renderRules($('pauseAllow'), $('pauseDeny')); renderResidents();
  $('card').className='gone';
  show('play'); S.screen='play';
  $('dayPill').textContent = S.mode==='daily'?'ДЕЖУРСТВО':(S.endless?'ВАХТА ∞':'СМЕНА '+S.day+'/7');
  renderHud();
  schedule(420, spawnVisitor);
}

function endShift() {
  if (S.ending || S.screen !== 'play') return;
  S.ending = true;
  S.locked = true;
  $('actions').classList.add('locked');
  clearVerdict();
  cancelDrag();
  if (S.visitor) {
    const card = $('card');
    card.classList.add('leave');
    schedule(450, () => { card.classList.add('gone'); S.visitor = null; finishShift(); });
  } else finishShift();
}
function finishShift() {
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
  $('repRows').innerHTML = ''
    + '<div class="rrow"><span>Обработано гостей</span><b>'+S.served+'</b></div>'
    + '<div class="rrow"><span>Верных решений</span><b>'+S.ok+'</b></div>'
    + '<div class="rrow"><span>Ошибок</span><b>'+S.bad+'</b></div>'
    + '<div class="rrow"><span>Лучший раж</span><b>×'+S.bestCombo+'</b></div>'
    + '<div class="rrow"><span>Премий за чутьё</span><b>'+S.intuition+'</b></div>'
    + '<div class="rrow"><span>Нервы уцелели</span><b>'+S.nerves+'/3</b></div>'
    + '<div class="rrow total"><span>Авторитет за смену</span><b>+'+(S.score-S.dayStartScore)+'</b></div>'
    + '<div class="rrow total"><span>Всего авторитета</span><b>'+S.score+'</b></div>';
  const lines = Object.keys(S.opCount).filter((k) => S.opCount[k] > 0 && OP_TEXT[k])
    .slice(0, 5).map((k) => '<div class="opline">· ' + OP_TEXT[k] + ': ' + S.opCount[k] + '</div>').join('');
  const op = $('repOpinion');
  op.classList.remove('hide');
  op.innerHTML = '<div class="ot">МНЕНИЕ ЖИЛЬЦОВ О ТЕБЕ</div>'
    + '<div class="ov2' + (S.opDelta < 0 ? ' bad' : '') + '">' + S.opinion + '/100 (' + (S.opDelta >= 0 ? '+' : '') + S.opDelta + ' за смену)</div>'
    + (lines || '<div class="opline">· смена прошла тихо, жильцы присматриваются.</div>');
  $('repComment').textContent = acc>=1 ? pick(Math.random,COMMENTS_HI) : (acc>=.75 ? pick(Math.random,COMMENTS_MID) : pick(Math.random,COMMENTS_LOW));
  let next = '';
  if (!daily && !S.endless && S.day < 7) {
    const cur = DAYS[S.day-1].rules, nxt = DAYS[S.day].rules;
    for (const t of nxt) if (cur.indexOf(t) < 0) { const r = RULES[t];
      next += '<span class="rchip '+(r.always?'always':(r.kind==='allow'?'ok':'no'))+'">'+icon(t,12)+r.rule+'<span class="newtag">НОВОЕ</span></span> '; }
    $('repNew').innerHTML = next ? ('<div class="nt">ЗАВТРА ДОБАВЛЯЕТСЯ:</div><div class="rcol">'+next+'</div>') : '';
    $('btnNext').textContent = 'СМЕНА '+(S.day+1)+' →';
  } else if (daily) { $('repNew').innerHTML=''; $('btnNext').textContent='ЕЩЁ ЗАХОД'; }
  else { $('repNew').innerHTML=''; $('btnNext').textContent='ФИНАЛ НЕДЕЛИ ★'; }
  $('repStamp').textContent='СДАНА';
}
function failRun() {
  if (S.mode !== 'daily') { recordRun(); saveBest(); }
  A.sad();
  schedule(650, () => {
    $('failTitle').textContent = S.endless ? 'ВАХТА ОКОНЧЕНА' : 'НЕРВЫ СДАЛИ';
    $('failText').textContent = pick(Math.random, FAILS) + ' Итог: ' + S.score + ' авторитета, мнение жильцов ' + S.opinion + '/100.';
    let near = '';
    if (S.endless) { const ob = LS.get('overbest',0); if (ob > S.score) near = 'До рекорда вахты не хватило '+(ob-S.score)+'.'; else if (S.score>0) near='Новый рекорд вахты!'; }
    else if (S.mode !== 'daily') { const b = LS.get('best',0); if (b > S.score) near = 'До рекорда не хватило '+(b-S.score)+'.'; }
    $('failNear').textContent = near;
    $('btnRetry').textContent = S.endless?'ЕЩЁ ВАХТУ ∞':(S.mode==='daily'?'ДЕЖУРСТВО ЗАНОВО':'ПЕРЕЖИТЬ СМЕНУ ЗАНОВО');
    show('fail');
  });
}
function victory() {
  recordRun(); saveBest(); LS.set('unlocked', true);
  $('vicScore').textContent = S.score; $('vicRank').textContent = rankFor(S.score);
  show('victory'); A.jingle();
  const st = $('stage').getBoundingClientRect(); let n = 0;
  const iv = setInterval(() => { confetti(st.width*Math.random(), st.height*0.25, 26); if (++n > 5 || S.screen !== 'victory') clearInterval(iv); }, 450);
}

function cardCenter() { const st = $('stage').getBoundingClientRect(), c = $('card').getBoundingClientRect(); return { x: c.left-st.left+c.width/2, y: c.top-st.top+c.height/2 }; }
function decide(allowed) {
  if (S.screen !== 'play' || S.locked || !S.visitor || S.ending) return;
  S.locked = true; $('actions').classList.add('locked'); renderTut(); cancelDrag();
  const v = S.visitor, correct = v.flex ? true : (allowed === v.should);
  const card = $('card');
  const stamp = card.querySelector(allowed ? '.s-allow' : '.s-deny');
  if (stamp) { stamp.style.opacity = '1'; stamp.classList.add('slam'); }
  updateDialogue(v);
  A.stamp(); haptic('tap');
  if (allowed) A.doorOpen(); else A.doorSlam();
  const c = cardCenter();
  burst(c.x, c.y, allowed ? '#3fae6a' : '#e23b2e', 12);
  if (S.tut > 0) S.tut--;
  S.served++;
  const ev = applyOpinion(v, allowed);
  if (correct) {
    S.ok++; S.combo++; if (S.combo > S.bestCombo) S.bestCombo = S.combo;
    let pts = 100 + Math.min(S.combo-1, 15)*15;
    if (!v.verified && !v.arch.solo) { pts += 50; S.intuition++; floater('ЧУТЬЁ +50', false); }
    S.score += pts;
    floater('+' + pts, false);
    A.good(S.combo); haptic('ok');
    if (v.flex) showVerdict(allowed ? 'Курьер в свою квартиру — ну пусть, житель с посылкой.' : 'Курьера завернула: порядок, но житель остался без посылки.', false);
    else if (v.tricky) showVerdict(v.arch.impostor ? 'Самозванец распознан. Лавка аплодирует.' : (v.keyState === 'fake' ? 'Поддельный ключ не провёл тебя. Правильно!' : (v.keyState === 'forgot' ? 'Свой без ключа — распознала по списку. Правильно!' : 'Скрытое не укрылось. Правильно!')), false);
  } else {
    S.bad++; S.combo = 0; S.nerves--;
    floater('−НЕРВ', true);
    A.bad(); haptic('bad'); A.grunt();
    const st = $('stage'); st.classList.remove('shake'); void st.offsetWidth; st.classList.add('shake');
    showVerdict(reasonFor(v, allowed), true);
  }
  if (ev.d !== 0) floater((ev.d > 0 ? 'МНЕНИЕ +' : 'МНЕНИЕ ') + ev.d, ev.d < 0);
  renderHud();
  if (!correct) heartLoss();
  schedule(170, () => card.classList.add(allowed ? 'fly-r' : 'fly-l'));
  schedule(620, () => {
    card.classList.add('gone');
    S.visitor = null;
    if (S.nerves <= 0) { failRun(); return; }
    if (!S.endless && S.shiftLeft <= 0) { endShift(); return; }
    spawnVisitor();
  });
}

function shareText() {
  const mode = S.mode === 'daily' ? ('Дежурство дня ' + dailyLabel()) : (S.endless ? 'Сверхурочная вахта' : 'Карьера, смена ' + S.day + '/7');
  let txt = '👵 ПОДЪЕЗДНЫЙ ДОЗОР\n' + mode + ': ' + S.score + ' авторитета · ' + S.served + ' гостей\nРанг: «' + rankFor(S.score) + '» · мнение жильцов ' + S.opinion + '/100';
  if (S.tempo === 'turbo' && S.mode !== 'daily') txt += '\nРежим: 🔥 ТУРБО';
  txt += '\nСлабо переплюнуть Клавдию Петровну?';
  if (location.protocol === 'http:' || location.protocol === 'https:') txt += '\n' + location.href;
  return txt;
}
function legacyCopy(txt) { const ta = document.createElement('textarea'); ta.value = txt; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); toast('Скопировано! Кидай в чат 👵'); } catch (e) { toast('Не вышло скопировать :('); } ta.remove(); }
function copyText(txt) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => toast('Скопировано! Кидай в чат 👵'), () => legacyCopy(txt)); else legacyCopy(txt); }
function doShare() { const txt = shareText(), t = tg();
  if (t && t.switchInlineQuery) { try { t.switchInlineQuery(txt.slice(0,250), ['users','groups']); return; } catch (e) {} }
  if (navigator.share) { navigator.share({ text: txt }).catch(() => copyText(txt)); return; } copyText(txt); }

const drag = { on:false, id:null, x0:0, y0:0, t0:0, dx:0 };
const card = $('card');
function cancelDrag() { if (!drag.on) return; drag.on = false; try { card.releasePointerCapture(drag.id); } catch (e) {} card.classList.remove('drag'); card.style.transform = ''; }
function bindDrag() {
  card.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.dlg')) return;
    if (S.screen !== 'play' || S.locked || !S.visitor || S.ending) return;
    if (drag.on) return;
    drag.on = true; drag.id = e.pointerId; drag.x0 = e.clientX; drag.y0 = e.clientY; drag.t0 = performance.now(); drag.dx = 0;
    card.classList.add('drag');
    try { card.setPointerCapture(e.pointerId); } catch (e) {}
  });
  card.addEventListener('pointermove', (e) => {
    if (!drag.on || e.pointerId !== drag.id) return;
    if (S.locked || !S.visitor || S.ending) { cancelDrag(); return; }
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
    card.style.transform = '';
    if (Math.abs(drag.dx) > 90 || (vel > 0.55 && Math.abs(drag.dx) > 34)) decide(drag.dx > 0);
    else { const sa = card.querySelector('.s-allow'), sd = card.querySelector('.s-deny'); if (sa) sa.style.opacity = 0; if (sd) sd.style.opacity = 0; }
  }
  card.addEventListener('pointerup', endDrag);
  card.addEventListener('pointercancel', endDrag);
  card.addEventListener('click', (e) => { const b = e.target.closest('.qchip'); if (!b) return; ask(b.getAttribute('data-q')); });
}

function resumePlay() { show('play'); S.screen = 'play'; $('actions').classList.toggle('locked', S.locked); renderTut(); }
function retryCareer() { S.score = S.dayStartScore; S.shownScore = S.score; S.recorded = false; S.bestCombo = 0; S.lastV = []; S.intuition = 0; cancelDrag(); beginShift(); }
function bindInput() {
  bindDrag();
  $('btnNo').addEventListener('click', () => decide(false));
  $('btnYes').addEventListener('click', () => decide(true));
  $('btnSound').addEventListener('click', () => { A.init(); A.setOn(!A.on); renderSoundBtn(); });
  $('btnHaptic').addEventListener('click', () => { H.on = !H.on; LS.set('haptics', H.on); renderHapticBtn(); toast(H.on?'Вибрация включена':'Вибрация выключена'); });
  $('btnPause').addEventListener('click', () => { if (S.screen === 'play') { cancelDrag(); refreshMenu(); show('pause'); } });
  $('btnCareer').addEventListener('click', startCareer);
  $('btnDaily').addEventListener('click', startDaily);
  $('btnEndless').addEventListener('click', startEndless);
  $('btnStart').addEventListener('click', () => { cancelDrag(); if (S.pendingGuide) { const g = S.pendingGuide; S.pendingGuide = null; showGuide(g); } else beginShift(); });
  $('btnGuideOk').addEventListener('click', () => { cancelDrag(); beginShift(); });
  $('btnNext').addEventListener('click', () => { if (S.mode === 'daily') { startDaily(); return; } if (S.day >= 7) { victory(); return; } S.day++; briefDay(); });
  $('btnRepMenu').addEventListener('click', () => show('menu'));
  $('btnShareRep').addEventListener('click', doShare);
  $('btnShareFail').addEventListener('click', doShare);
  $('btnShareVic').addEventListener('click', doShare);
  $('btnRetry').addEventListener('click', () => { if (S.mode === 'daily') { startDaily(); return; } if (S.endless) { startEndless(); return; } retryCareer(); });
  $('btnFailMenu').addEventListener('click', () => show('menu'));
  $('btnFailClose').addEventListener('click', () => show('menu'));
  $('btnEndlessGo').addEventListener('click', startEndless);
  $('btnVicMenu').addEventListener('click', () => show('menu'));
  $('btnBriefClose').addEventListener('click', () => { A.noise(0.05,900,0.18); haptic('tap'); show('menu'); });
  $('btnBoard').addEventListener('click', () => { A.noise(0.05,900,0.18); openBoard(); });
  $('btnResume').addEventListener('click', resumePlay);
  $('btnRestartDay').addEventListener('click', () => { if (S.mode === 'daily') { startDaily(); return; } if (S.endless) { startEndless(); return; } retryCareer(); });
  $('btnPauseMenu').addEventListener('click', () => show('menu'));
  const bindTempo = (id) => $(id).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return;
    S.tempo = b.getAttribute('data-tempo'); LS.set('tempo', S.tempo); refreshMenu();
    toast(S.tempo==='calm'?'Темп: спокойно. Пенсия.':(S.tempo==='turbo'?'Темп: ТУРБО. Валерьянку держи наготове.':'Темп: обычный.')); });
  bindTempo('tempoSeg'); bindTempo('tempoSeg2');
  document.addEventListener('keydown', (e) => {
    A.init();
    if (e.key === 'ArrowLeft') decide(false);
    else if (e.key === 'ArrowRight') decide(true);
    else if (e.key === 'Escape') {
      if (S.screen === 'play') { cancelDrag(); refreshMenu(); show('pause'); }
      else if (S.screen === 'pause') resumePlay();
      else if (S.screen === 'guide') beginShift();
      else if (S.screen !== 'menu') show('menu');
    }
  });
  document.addEventListener('pointerdown', () => A.init(), { once:false });
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.screen === 'play') { cancelDrag(); refreshMenu(); show('pause'); } });
}

function fit() { const t = tg(); let h = window.innerHeight; try { if (t && t.viewportStableHeight) h = t.viewportStableHeight; } catch (e) {} $('stage').style.height = h + 'px'; sizeCanvas(); }
window.addEventListener('resize', fit);
window.addEventListener('orientationchange', () => setTimeout(fit, 120));
let tgInited = false;
function wireTelegram() { if (tgInited) return; const t = initTelegramBasics(); if (!t) return; tgInited = true;
  try { if (t.BackButton) t.BackButton.onClick(() => { if (S.screen === 'play') { cancelDrag(); refreshMenu(); show('pause'); } else if (S.screen === 'guide') beginShift(); else if (S.screen !== 'menu') show('menu'); }); t.onEvent('viewportChanged', fit); } catch (e) {} }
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
    for (let i = S.queue.length - 1; i >= 0; i--) { S.queue[i].left -= dt*1000; if (S.queue[i].left <= 0) { const fn = S.queue[i].fn; S.queue.splice(i,1); fn(); } }
    // тикаем общий таймер (только в не-бесконечных режимах и пока не в процессе завершения)
    if (!S.endless && !S.ending) {
      S.shiftLeft -= dt;
      if (S.shiftLeft <= 0) { S.shiftLeft = 0; endShift(); }
    }
    renderShiftTimer();
  }
  S.shownScore += (S.score - S.shownScore) * Math.min(1, dt*9);
  if (Math.abs(S.score - S.shownScore) < 1) S.shownScore = S.score;
  const rs = Math.round(S.shownScore);
  if (rs !== scoreShown) { scoreShown = rs; $('scoreVal').textContent = rs; }
  A.ambT -= dt;
  if (A.ambT <= 0) { A.ambT = 1.4 + Math.random()*2.4; A.cricket(); }
  drawParts(dt);
  bgUpdate(dt, S.screen);
}

$('btnNo').innerHTML = icon('no',22) + 'НЕ ПУЩАТЬ';
$('btnYes').innerHTML = icon('yes',22) + 'ПУСТИТЬ';
$('btnPause').innerHTML = icon('pause',20);
$('flameIco').innerHTML = icon('flame',16);
$('icoCareer').innerHTML = icon('star',22);
$('icoDaily').innerHTML = icon('vial',22);
$('icoOver').innerHTML = icon('inf',22);
$('failArt').innerHTML = icon('vial',74);
$('btnBoard').innerHTML = icon('star',18) + 'ТАБЛИЦА ЛИДЕРОВ';
$('btnBriefClose').innerHTML = icon('no',18);
$('btnFailClose').innerHTML = icon('no',18);
$('btnBoardClose').innerHTML = icon('no',18);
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
