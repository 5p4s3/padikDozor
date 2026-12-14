// ==========================================================================
// data.js — общие помощники + игровой контент (правила, смены, гости, тексты).
// ==========================================================================

/* ---------- помощники ---------- */
export const $ = (id) => document.getElementById(id);
export const clamp = (v, a, b) => (v < a ? a : (v > b ? b : v));

export const LS = {
  get(k, d) {
    try { const v = localStorage.getItem('pdz_' + k); return v === null ? d : JSON.parse(v); }
    catch (e) { return d; }
  },
  set(k, v) {
    try { localStorage.setItem('pdz_' + k, JSON.stringify(v)); } catch (e) {}
  }
};

export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Детерминированный RNG (mulberry32) — одинаковые гости в daily.
export function makeRng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
export const ri = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));

export const reduceMotion =
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Дата daily по UTC — одинакова у всех часовых поясов.
export function todayStr() {
  const d = new Date();
  return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2);
}
export function dailyLabel() {
  return new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' });
}

/* ---------- контент ---------- */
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

export const DAYS = [
  { title:'ПЕРВАЯ ВАХТА', rules:['key'], quota:8, pat:22, extra:0,
    note:'«Клавдия Петровна, всё просто: смотри на руки. Ключ в руке — свой, нет — чужак. Подписей не будет, глаза разуй. Домком.»' },
  { title:'КУРЬЕРСКИЙ НАПЛЫВ', rules:['key','courier'], quota:10, pat:20, extra:.25,
    note:'«Курьеры обнаглели: звонят в домофон по 40 раз. Короб за спиной увидел — не пущать, даже если ключом машет. Домком.»' },
  { title:'ТИХИЙ ЧАС', rules:['key','courier','cat','guitar'], quota:12, pat:18.5, extra:.35,
    note:'«Гитаристы репетируют в 23:00. Гриф из-за плеча торчит — гнать. А котов пускать всегда — они мышей ловят. Даже если кот подозрительный. Домком.»' },
  { title:'БУМАЖНАЯ ЧУМА', rules:['key','courier','cat','guitar','leaflet','bouquet'], quota:13, pat:17, extra:.45,
    note:'«Листовки «Окна-Люкс» уже на моей двери. Бумажный веер в руке — не пущать. Цветы в руке — пускать: люди к Люсе на чай идут. Домком.»' },
  { title:'СОБАЧИЙ ВОПРОС', rules:['key','courier','cat','guitar','leaflet','bouquet','dog','master'], quota:15, pat:16, extra:.55,
    note:'«Собаки гадят у лифта. Пёс на поводке — не пускать, ключ не оправдание. Бейдж на шее и ящик с инструментом — мастер, пускать: трубу рвёт. Домком.»' },
  { title:'ДЕТИ МАМИНЫХ ПОДРУГ', rules:['key','courier','cat','guitar','leaflet','bouquet','dog','master','child'], quota:17, pat:15, extra:.65,
    note:'«Мелкие с мячом ключи теряют вечно. Ребёнка пускать и без ключа. Остальное — по списку. Домком.»' },
  { title:'ГЕНЕРАЛЬНАЯ БДИТЕЛЬНОСТЬ', rules:['key','courier','cat','guitar','leaflet','bouquet','dog','master','child'], quota:20, pat:14, extra:.8,
    note:'«Финальная проверка. Все правила разом, гости толпой, времени в обрез. Выдержишь — ты легенда. Не выдержишь — валерьянка за твой счёт. Домком.»' }
];

export const ARCH = [
  { id:'resident', w:6, need:[], base:['key'], extraPool:['dog','guitar','bouquet','cat','leaflet'],
    names:['Геннадий','Люся','Дядя Толик','Валентина Петровна','Игорь','Тамара'],
    lines:['Это я, открывай!','Опять домофон не работает…','Я тут живу. Честно.','Ключ заел, но я свой.','Молоко купила, пусти.','Свой я, свои!'] },
  { id:'courier', w:4, need:['courier'], base:['courier'], extraPool:[], mood:'flat',
    names:['Виталик','Артём','Соня','Тимур'],
    lines:['Пятая попытка. Откройте!','Заказ на «Клавдию П.»… это вы?','Только подпись. И чаевые.','Я знаю, что вы дома.'] },
  { id:'guitar', w:2.5, need:['guitar'], base:['guitar'], extraPool:['key'], mood:'smile',
    names:['Вован','Сева','Стас'],
    lines:['Три аккорда — и я ушёл!','Цой жив, а я репетирую.','Соседи оценят. В 23:00.'] },
  { id:'ads', w:2.5, need:['leaflet'], base:['leaflet'], extraPool:[], mood:'grin',
    names:['Кирилл','Алина','Пётр'],
    lines:['Только расклеить и уйти!','Уникальное предложение!','Скидка 90% до завтра!','Опрос населения, две минуты!'] },
  { id:'dog', w:2.5, need:['dog'], base:['dog'], extraPool:['key'], mood:'smile',
    names:['Марина','Олег','Даша'],
    lines:['Он не кусается. Почти.','Шарик тоже жилец!','Гав — это «пустите».'] },
  { id:'guest', w:2.5, need:['bouquet'], base:['bouquet'], extraPool:['key'], mood:'smile',
    names:['Роман','Настя','Женя'],
    lines:['Я к Люсе. Она ждёт!','Это ей. Розы. Пустите?','Мы на чай. На полчасика.'] },
  { id:'master', w:2, need:['master'], base:['master'], extraPool:['key'], mood:'flat',
    names:['Михалыч','Петрович','Саныч'],
    lines:['Трубу менять. Кто вызывал?','По заявке №404.','Щиток искрит. Пускать надо.'] },
  { id:'kid', w:2, need:['child'], base:['child'], extraPool:['key'], mood:'smile', kid:true,
    names:['Даня','Тимка','Варя'],
    lines:['Мне только мячик забрать!','Мамка дома, пусти!','Уроки! Честно!'] },
  { id:'cat', w:1.4, need:['cat'], base:['cat'], extraPool:[], solo:true,
    names:['Барсик','Рыжий','Мурзик'],
    lines:['Мрр. Я тут живу.','Мяу. (Открой, человек)','*мурлыканье повышенного тона*'] },
  { id:'lost', w:3.5, need:[], base:[], extraPool:[], mood:'shifty',
    names:['Незнакомец','Прохожий','Кто-то в пиджаке'],
    lines:['Мне только спросить!','Я на секундочку.','Вы не поверите, я по делу.','Я к вашему… эээ… соседу.'] }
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