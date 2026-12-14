export const $ = (id) => document.getElementById(id);
export const clamp = (v, a, b) => (v < a ? a : (v > b ? b : v));
export const LS = {
  get(k, d) { try { const v = localStorage.getItem('pdz_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('pdz_' + k, JSON.stringify(v)); } catch (e) {} }
};
export function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
export function makeRng(seed) {
  let s = seed >>> 0;
  return function () { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function hashStr(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
export const ri = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
export const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export function todayStr() { const d = new Date(); return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2); }
export function dailyLabel() { return new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' }); }
export const CAT_ANSWERS = ['Мррр…','Мяу. (довольно)','*мурлычет и трётся о дверцу*','Мя-я-яу…','*щурится и молчит*','Пррр… (да, конечно)'];

/* правила: resident = свой (ключ ИЛИ список), courier = запрет, но гибкий для своих квартир */
export const RULES = {
  resident:{ chip:'Жилец',   rule:'Жилец дома — пускать', kind:'allow' },
  courier: { chip:'Курьер',  rule:'Курьер — не пущать',   kind:'deny', flex:true },
  guitar:  { chip:'Гитара',  rule:'С гитарой — не пущать',kind:'deny' },
  leaflet: { chip:'Листовки',rule:'С листовками — не пущать', kind:'deny' },
  dog:     { chip:'Собака',  rule:'С собакой — не пущать',kind:'deny' },
  cat:     { chip:'Кот',     rule:'Кот — ВСЕГДА',         kind:'allow', always:true },
  bouquet: { chip:'Букет',   rule:'Гость с букетом',      kind:'allow' },
  master:  { chip:'Бейдж',   rule:'Мастер с бейджем',     kind:'allow' },
  child:   { chip:'Ребёнок', rule:'Ребёнок жильцов',      kind:'allow' }
};

export const QUESTIONS = {
  key:  { label:'Ключ есть?',     proof:true,  cost:3 },
  who:  { label:'К кому идёте?',  proof:false, cost:2 },
  why:  { label:'Зачем пришёл?',  proof:false, cost:2 },
  apt:  { label:'В какую квартиру?', proof:false, cost:2 },
  box:  { label:'Что в сумке?',   proof:true,  cost:3 },
  badge:{ label:'Покажи бейдж',   proof:true,  cost:3 },
  toWhom:{ label:'Кому посылка?',   proof:false, cost:2 },
  cat1:  { label:'Ухты, {name}, много мышек наловил?', proof:false, cost:0 },
  cat2:  { label:'{name}, ты опять через окно лазил?', proof:false, cost:0 },
  cat3:  { label:'Мур-мур, {name}, сметанки тебе?',    proof:false, cost:0 },
};

export const GUIDES = {
  g1: { title:'БАБА ЗИНА ПОДСКАЗЫВАЕТ', lines:[
    '«Ключи-то у всех СПРЯТАНЫ, милая. Не видишь ключ — ещё не значит, что его нет.»',
    '«Спроси «ключ есть?». Покажет — гляди на ключ: настоящий блестит, поддельный мутный да гнутый.»',
    '«Коли уверена и так — не спрашивай: за чутьё домком премию платит.»'] },
  g2: { title:'БАБА ЗИНА ПРО СПИСОК И КУРЬЕРОВ', lines:[
    '«Я своих по квартирам выписала, вон под правилами. Кто назовёт квартиру из списка — свой, даже если ключ забыл.»',
    '«Курьеров по умолчанию не пущать. НО: ежели он идёт в квартиру из списка — тут уж сама решай, жильцу посылка нужна.»',
    '«Чужак, что машет ключом, но квартиры его в списке нет — самозванец. Гони.»'] },
  g3: { title:'БАБА ЗИНА ПРО САМОЗВАНЦЕВ', lines:[
    '«Заведутся такие: ключом машут, а сами не жильцы. Сверяй квартиру и цель.»',
    '«В конце смены жильцы выскажут тебе своё мнение. Обидишь своего — мнение упадёт. Поймаешь обманщика — поднимется.»'] }
};

const RES3 = [{apt:'12',name:'Люся'},{apt:'3',name:'Михалыч'},{apt:'45',name:'Толик'}];
const RES4 = RES3.concat([{apt:'7',name:'Валентина П.'}]);
const RES6 = RES4.concat([{apt:'21',name:'Тамара'}]);
export const DAILY_RESIDENTS = RES6;

/* mod: forgot=шанс жителя без ключа, courierLegit=шанс курьера в свою квартиру,
        lostResident=шанс что «незнакомец» окажется жильцом, hidden/impostor/liar — с 4 дня */
export const DAYS = [
  { title:'ПЕРВАЯ ВАХТА', rules:['resident'], quota:8, pat:22, extra:0, dlg:1, residents:[], guide:null, mod:{},
    note:'«Спроси «ключ есть?». Показал настоящий — пускай. Признался что нет — гони. Поддельный ключ виден глазом. Домком.»' },
  { title:'СЛОВА И ГЛАЗА', rules:['resident','cat'], quota:10, pat:20, extra:.15, dlg:2, residents:[], guide:'g1', mod:{},
    note:'«Котов пускать всегда. Остальных читай глазами и словами: ключ спрячан, пока не спросишь. Домком.»' },
  { title:'КУРЬЕРСКИЙ ВОПРОС', rules:['resident','cat','courier','guitar'], quota:12, pat:18.5, extra:.3, dlg:3, residents:RES3, guide:'g2', mod:{courierLegit:.5, forgot:.3, lostResident:.25},
    note:'«Держи список своих. Курьера в квартиру из списка можешь пустить на своё усмотрение, прочим курьерам — дверь. Гитаристов гнать. Домком.»' },
  { title:'БУМАЖНАЯ ЧУМА', rules:['resident','cat','courier','guitar','leaflet','bouquet'], quota:13, pat:17, extra:.45, dlg:4, residents:RES4, guide:'g3', mod:{liar:true,hidden:.25,impostor:.25,courierLegit:.5,forgot:.35,lostResident:.3},
    note:'«Листовки прячут — спрашивай «что в сумке?». Самозванцы с ключами уже в подъезде. Сверяй всё. Домком.»' },
  { title:'СОБАЧИЙ ВОПРОС', rules:['resident','cat','courier','guitar','leaflet','bouquet','dog','master'], quota:15, pat:16, extra:.55, dlg:4, residents:RES4, guide:null, mod:{liar:true,hidden:.35,impostor:.35,courierLegit:.5,forgot:.4,lostResident:.3},
    note:'«Псов не пущать, мастеров с бейджем пускать. Бейдж можно попросить — поддельный себя выдаст. Домком.»' },
  { title:'ДЕТИ МАМИНЫХ ПОДРУГ', rules:['resident','cat','courier','guitar','leaflet','bouquet','dog','master','child'], quota:17, pat:15, extra:.65, dlg:4, residents:RES6, guide:null, mod:{liar:true,hidden:.45,impostor:.45,courierLegit:.55,forgot:.45,lostResident:.35},
    note:'«Мелких пускать и без ключа. Мнение жильцов о тебе уже ходит по лавке — не роняй его. Домком.»' },
  { title:'ГЕНЕРАЛЬНАЯ БДИТЕЛЬНОСТЬ', rules:['resident','cat','courier','guitar','leaflet','bouquet','dog','master','child'], quota:20, pat:14, extra:.8, dlg:4, residents:RES6, guide:null, mod:{liar:true,hidden:.55,impostor:.55,courierLegit:.6,forgot:.5,lostResident:.4},
    note:'«Финал: все правила, все фокусы, самозванцы толпой. Мнение жильцов решит, легенда ты или так. Домком.»' }
];
export const DAILY_CFG = { dlg:4, residents:DAILY_RESIDENTS, guide:null, mod:{liar:true,hidden:.4,impostor:.4,courierLegit:.5,forgot:.4,lostResident:.3} };

export const ARCH = [
  { id:'resident', w:6, need:[], base:[], extraPool:['dog','guitar','bouquet','cat','leaflet'], purpose:'домой', lives:true,
    names:['Геннадий','Люся','Дядя Толик','Валентина Петровна','Игорь','Тамара'],
    lines:['Это я, открывай!','Опять домофон не работает…','Я тут живу. Честно.','Ключ где-то в куртке…','Молоко купила, пусти.','Свой я, свои!'] },
  { id:'courier', w:4, need:['courier'], base:['courier'], extraPool:[], mood:'flat', purpose:'посылка', courier:true,
    names:['Виталик','Артём','Соня','Тимур'],
    lines:['Пятая попытка. Откройте!','Заказ на двенадцатую…','Только подпись. И чаевые.','Я знаю, что вы дома.'] },
  { id:'guitar', w:2.5, need:['guitar'], base:['guitar'], extraPool:[], mood:'smile', purpose:'репетиция',
    names:['Вован','Сева','Стас'],
    lines:['Три аккорда — и я ушёл!','Цой жив, а я репетирую.','Соседи оценят. В 23:00.'] },
  { id:'ads', w:2.5, need:['leaflet'], base:['leaflet'], extraPool:[], mood:'grin', purpose:'листовки',
    names:['Кирилл','Алина','Пётр'],
    lines:['Только расклеить и уйти!','Уникальное предложение!','Скидка 90% до завтра!','Опрос населения, две минуты!'] },
  { id:'dog', w:2.5, need:['dog'], base:['dog'], extraPool:[], mood:'smile', purpose:'собака',
    names:['Марина','Олег','Даша'],
    lines:['Он не кусается. Почти.','Шарик тоже жилец!','Гав — это «пустите».'] },
  { id:'guest', w:2.5, need:['bouquet'], base:['bouquet'], extraPool:[], mood:'smile', purpose:'в гости',
    names:['Роман','Настя','Женя'],
    lines:['Я к Люсе. Она ждёт!','Это ей. Розы. Пустите?','Мы на чай. На полчасика.'] },
  { id:'master', w:2, need:['master'], base:['master'], extraPool:[], mood:'flat', purpose:'заявка',
    names:['Михалыч','Петрович','Саныч'],
    lines:['Трубу менять. Кто вызывал?','По заявке №404.','Щиток искрит. Пускать надо.'] },
  { id:'kid', w:2, need:['child'], base:['child'], extraPool:[], mood:'smile', kid:true, purpose:'мячик',
    names:['Даня','Тимка','Варя'],
    lines:['Мне только мячик забрать!','Мамка дома, пусти!','Уроки! Честно!'] },
  { id:'cat', w:1.4, need:['cat'], base:['cat'], extraPool:[], solo:true, purpose:'домой',
    names:['Барсик','Рыжий','Мурзик'],
    lines:['Мрр. Я тут живу.','Мяу. (Открой, человек)','*мурлыканье повышенного тона*'] },
  { id:'lost', w:3.5, need:[], base:[], extraPool:[], mood:'shifty', purpose:'не пойми', lostMaybe:true,
    names:['Незнакомец','Прохожий','Кто-то в пиджаке','Тётка из 12-й?'],
    lines:['Мне только спросить!','Я на секундочку.','Да тут живу я, не узнала?','Я к вашему… эээ… соседу.'] },
  { id:'impostor', w:3, need:[], base:[], extraPool:[], mood:'shifty', purpose:'влиться', impostor:true,
    names:['Тип в кепке','Женщина с сумкой','Мужчина «из 40-й»'],
    lines:['Я тут живу, чего ты…','Открой, своя я!','Сто лет тут живу, не узнала?'] }
];

export const RANKS = [[0,'СТАЖЁР ЛАВКИ'],[800,'СВОЯ У ПОДЪЕЗДА'],[2000,'ГРОЗА КУРЬЕРОВ'],[4000,'ДОМКОМ В ЗАКОНЕ'],[7000,'ЛЕГЕНДА ПОДЪЕЗДА'],[12000,'ВЕРХОВНАЯ КЛАВДИЯ']];
export const COMMENTS_HI = ['«Идеально. Домком плачет от гордости.»','«Ни один чужак не прошёл. Лавка гудит от уважения.»','«Такую бдительность надо в рамку и на дверь.»'];
export const COMMENTS_MID = ['«Достойно. Пара шмыгнула мимо, но подъезд стоит.»','«Хорошо сидишь. Но курьеры уже знают твоё имя.»'];
export const COMMENTS_LOW = ['«Так себе. В подъезде пахнет чужой шаурмой.»','«Слабовато. Голуби и те бдительнее.»'];
export const FAILS = ['Клавдия Петровна ушла пить валерьянку. Метла временно конфискована домкомом.','Домком объявил выговор. Соседи шепчутся. Кот разочарован.','Нервы — как домофон в дождь: не работают. Смена провалена.'];
export const TEMPO = { calm:1.3, norm:1, turbo:0.75 };
