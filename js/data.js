// ==========================================================================
// data.js — помощники + контент: правила, смены (с диалогами/жильцами/гайдами),
//           архетипы гостей, вопросы, гайды, ранги, тексты.
// ==========================================================================
export const $ = (id) => document.getElementById(id);
export const clamp = (v, a, b) => (v < a ? a : (v > b ? b : v));
export const LS = {
  get(k, d) { try { const v = localStorage.getItem('pdz_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('pdz_' + k, JSON.stringify(v)); } catch (e) {} }
};
export function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
export function makeRng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hashStr(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
export const ri = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
export const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export function todayStr() { const d = new Date(); return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2); }
export function dailyLabel() { return new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' }); }

/* ---------- правила ---------- */
export const RULES = {
  key:    { chip:'Ключ',     rule:'С ключом',        kind:'allow' },
  courier:{ chip:'Доставка', rule:'Доставка',        kind:'deny' },
  guitar: { chip:'Гитара',   rule:'С гитарой',       kind:'deny' },
  leaflet:{ chip:'Листовки', rule:'С листовками',    kind:'deny' },
  dog:    { chip:'Собака',   rule:'С собакой',       kind:'deny' },
  cat:    { chip:'Кот',      rule:'Кот — ВСЕГДА',    kind:'allow', always:true },
  bouquet:{ chip:'Букет',    rule:'Гость с букетом', kind:'allow' },
  master: { chip:'Бейдж',    rule:'Мастер с бейджем',kind:'allow' },
  child:  { chip:'Ребёнок',  rule:'Ребёнок жильцов', kind:'allow' }
};

/* ---------- вопросы допроса ---------- */
export const QUESTIONS = {
  key:  { label:'Ключ есть?',      proof:true,  cost:3 },
  who:  { label:'К кому идёте?',   proof:false, cost:2 },
  why:  { label:'Зачем пришёл?',   proof:false, cost:2 },
  apt:  { label:'Где живёшь?',     proof:false, cost:2 },
  box:  { label:'Что в сумке?',    proof:true,  cost:3 },
  badge:{ label:'Покажи бейдж',    proof:true,  cost:3 }
};

/* ---------- гайды-разговоры с бабой Зиной ---------- */
export const GUIDES = {
  g1: { title:'БАБА ЗИНА ПОДСКАЗЫВАЕТ', lines:[
    '«Глазами-то не всё увидишь, милая. Ты СПРОСИ.»',
    '«Кнопки под репликой — вопросы. Каждый вопрос злит гостя: терпение капает на пару секунд.»',
    '«А коли уверена — не спрашивай ничего. За верное решение без допроса домком платит премию за чутьё.»'] },
  g2: { title:'БАБА ЗИНА ПРО СПИСОК', lines:[
    '«Я тебе своих по квартирам выписала, вон под правилами висит.»',
    '«Назовёт гость квартиру не из списка — врёт как дышит. Сверяй, милая.»',
    '«Только своих не шмонь почём зря — обидятся, а обиженный жилец хуже курьера.»'] },
  g3: { title:'БАБА ЗИНА ПРО САМОЗВАНЦЕВ', lines:[
    '«Заведутся нынче такие: ключом машут, а сами не жильцы.»',
    '«Сверь квартиру и цель, проси показать. Ключ у чужого — не ключ, а улика.»',
    '«Проверенный гость безопаснее, да только премию за чутьё ты с ним не получишь. Думай головой.»'] }
};

/* ---------- жильцы по дням ---------- */
const RES3 = [{apt:'12',name:'Люся'},{apt:'3',name:'Михалыч'},{apt:'45',name:'Толик'}];
const RES4 = RES3.concat([{apt:'7',name:'Валентина П.'}]);
const RES6 = RES4.concat([{apt:'21',name:'Тамара'}]);
export const DAILY_RESIDENTS = RES6;

/* ---------- смены ----------
   dlg: 1 = только «ключ есть?», 2 = вопросы, 3 = +список жильцов, 4 = +скрытое/самозванцы
   mod: { liar: ключ у не-жильца не спасает, hidden: шанс скрытой приметы, impostor: шанс самозванца } */
export const DAYS = [
  { title:'ПЕРВАЯ ВАХТА', rules:['key'], quota:8, pat:22, extra:0, dlg:1, residents:[], guide:null, mod:{},
    note:'«Клавдия Петровна, всё просто: смотри на руки и спроси «ключ есть?». Признался что нет — гони. Показал — пускай. Домком.»' },
  { title:'КУРЬЕРСКИЙ НАПЛЫВ', rules:['key','courier'], quota:10, pat:20, extra:.25, dlg:2, residents:[], guide:'g1', mod:{},
    note:'«Курьеры обнаглели: короб за спиной увидел — не пущать, даже если ключом машет. И спрашивай: слова порой выдают с головой. Домком.»' },
  { title:'ТИХИЙ ЧАС', rules:['key','courier','cat','guitar'], quota:12, pat:18.5, extra:.35, dlg:3, residents:RES3, guide:'g2', mod:{},
    note:'«Гитаристов гнать, котов пускать всегда. Держи список своих: чужая квартира в ответах — повод не пущать. Домком.»' },
  { title:'БУМАЖНАЯ ЧУМА', rules:['key','courier','cat','guitar','leaflet','bouquet'], quota:13, pat:17, extra:.45, dlg:4, residents:RES4, guide:'g3', mod:{liar:true,hidden:.25,impostor:.25},
    note:'«Листовки прячут в сумках — спрашивай «что в сумке?». И заведутся самозванцы с ключами: сверяй квартиру. Домком.»' },
  { title:'СОБАЧИЙ ВОПРОС', rules:['key','courier','cat','guitar','leaflet','bouquet','dog','master'], quota:15, pat:16, extra:.55, dlg:4, residents:RES4, guide:null, mod:{liar:true,hidden:.35,impostor:.35},
    note:'«Псов не пущать, мастеров с бейджем пускать. Бейдж можно попросить показать — поддельный сам себя выдаст. Домком.»' },
  { title:'ДЕТИ МАМИНЫХ ПОДРУГ', rules:['key','courier','cat','guitar','leaflet','bouquet','dog','master','child'], quota:17, pat:15, extra:.65, dlg:4, residents:RES6, guide:null, mod:{liar:true,hidden:.45,impostor:.45},
    note:'«Мелких пускать и без ключа. Остальных сверяй по списку и словам: врут чаще, чем кажутся. Домком.»' },
  { title:'ГЕНЕРАЛЬНАЯ БДИТЕЛЬНОСТЬ', rules:['key','courier','cat','guitar','leaflet','bouquet','dog','master','child'], quota:20, pat:14, extra:.8, dlg:4, residents:RES6, guide:null, mod:{liar:true,hidden:.55,impostor:.55},
    note:'«Финал: все правила, все фокусы, самозванцы толпой. Выдержишь — ты легенда. Не выдержишь — валерьянка за твой счёт. Домком.»' }
];
export const DAILY_CFG = { dlg:4, residents:DAILY_RESIDENTS, guide:null, mod:{liar:true,hidden:.4,impostor:.4} };

/* ---------- архетипы ---------- */
export const ARCH = [
  { id:'resident', w:6, need:[], base:['key'], extraPool:['dog','guitar','bouquet','cat','leaflet'], purpose:'домой', lives:true,
    names:['Геннадий','Люся','Дядя Толик','Валентина Петровна','Игорь','Тамара'],
    lines:['Это я, открывай!','Опять домофон не работает…','Я тут живу. Честно.','Ключ заел, но я свой.','Молоко купила, пусти.','Свой я, свои!'] },
  { id:'courier', w:4, need:['courier'], base:['courier'], extraPool:[], mood:'flat', purpose:'посылка',
    names:['Виталик','Артём','Соня','Тимур'],
    lines:['Пятая попытка. Откройте!','Заказ на «Клавдию П.»… это вы?','Только подпись. И чаевые.','Я знаю, что вы дома.'] },
  { id:'guitar', w:2.5, need:['guitar'], base:['guitar'], extraPool:['key'], mood:'smile', purpose:'репетиция',
    names:['Вован','Сева','Стас'],
    lines:['Три аккорда — и я ушёл!','Цой жив, а я репетирую.','Соседи оценят. В 23:00.'] },
  { id:'ads', w:2.5, need:['leaflet'], base:['leaflet'], extraPool:[], mood:'grin', purpose:'листовки',
    names:['Кирилл','Алина','Пётр'],
    lines:['Только расклеить и уйти!','Уникальное предложение!','Скидка 90% до завтра!','Опрос населения, две минуты!'] },
  { id:'dog', w:2.5, need:['dog'], base:['dog'], extraPool:['key'], mood:'smile', purpose:'собака',
    names:['Марина','Олег','Даша'],
    lines:['Он не кусается. Почти.','Шарик тоже жилец!','Гав — это «пустите».'] },
  { id:'guest', w:2.5, need:['bouquet'], base:['bouquet'], extraPool:['key'], mood:'smile', purpose:'в гости',
    names:['Роман','Настя','Женя'],
    lines:['Я к Люсе. Она ждёт!','Это ей. Розы. Пустите?','Мы на чай. На полчасика.'] },
  { id:'master', w:2, need:['master'], base:['master'], extraPool:['key'], mood:'flat', purpose:'заявка',
    names:['Михалыч','Петрович','Саныч'],
    lines:['Трубу менять. Кто вызывал?','По заявке №404.','Щиток искрит. Пускать надо.'] },
  { id:'kid', w:2, need:['child'], base:['child'], extraPool:['key'], mood:'smile', kid:true, purpose:'мячик',
    names:['Даня','Тимка','Варя'],
    lines:['Мне только мячик забрать!','Мамка дома, пусти!','Уроки! Честно!'] },
  { id:'cat', w:1.4, need:['cat'], base:['cat'], extraPool:[], solo:true, purpose:'домой',
    names:['Барсик','Рыжий','Мурзик'],
    lines:['Мрр. Я тут живу.','Мяу. (Открой, человек)','*мурлыканье повышенного тона*'] },
  { id:'lost', w:3.5, need:[], base:[], extraPool:[], mood:'shifty', purpose:'не пойми',
    names:['Незнакомец','Прохожий','Кто-то в пиджаке'],
    lines:['Мне только спросить!','Я на секундочку.','Вы не поверите, я по делу.','Я к вашему… эээ… соседу.'] },
  { id:'impostor', w:3, need:[], base:[], extraPool:[], mood:'shifty', purpose:'влиться', impostor:true,
    names:['Тип в кепке','Женщина с сумкой','Мужчина «из 40-й»'],
    lines:['Я тут живу, чего ты…','Открой, своя я!','Сто лет тут живу, не узнала?'] }
];

export const RANKS = [
  [0,'СТАЖЁР ЛАВКИ'], [800,'СВОЯ У ПОДЪЕЗДА'], [2000,'ГРОЗА КУРЬЕРОВ'],
  [4000,'ДОМКОМ В ЗАКОНЕ'], [7000,'ЛЕГЕНДА ПОДЪЕЗДА'], [12000,'ВЕРХОВНАЯ КЛАВДИЯ']
];
export const COMMENTS_HI  = ['«Идеально. Домком плачет от гордости.»','«Ни один чужак не прошёл. Лавка гудит от уважения.»','«Такую бдительность надо в рамку и на дверь.»'];
export const COMMENTS_MID = ['«Достойно. Пара шмыгнула мимо, но подъезд стоит.»','«Хорошо сидишь. Но курьеры уже знают твоё имя.»'];
export const COMMENTS_LOW = ['«Так себе. В подъезде пахнет чужой шаурмой.»','«Слабовато. Голуби и те бдительнее.»'];
export const FAILS = ['Клавдия Петровна ушла пить валерьянку. Метла временно конфискована домкомом.','Домком объявил выговор. Соседи шепчутся. Кот разочарован.','Нервы — как домофон в дождь: не работают. Смена провалена.'];
export const TEMPO = { calm:1.3, norm:1, turbo:0.75 };
