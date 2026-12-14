// ==========================================================================
// art.js — генераторы SVG-персонажей и герой меню.
// ==========================================================================
import { pick, ri, clamp } from './data.js';

const SKIN = ['#f2c9a0','#e6b48c','#c98e63','#9c6b45'];
const COAT = ['#2e6f75','#b0562f','#d9a03f','#7a4a68','#3f6f9f','#6b7f3f','#8a3b3b','#4a5568'];
const HAIR = ['#2f2a26','#5a4632','#8a6a3f','#b8b3ad','#7a3f2a'];
const HATC = ['#8a3b3b','#2b5fae','#c9a03f','#3a4a4d','#7a4a68'];

function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  r = clamp(Math.round(r*k), 0, 255); g = clamp(Math.round(g*k), 0, 255); b = clamp(Math.round(b*k), 0, 255);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function catSVG(big, rng) {
  const fur = pick(rng, ['#5a5a66','#c9853f','#3a3a42','#8a8a94']), stripe = shade(fur, .7);
  if (big) {
    return '<g class="pers">'
    +'<ellipse cx="110" cy="224" rx="52" ry="9" fill="#000" opacity=".22"/>'
    +'<path class="tailslow" d="M70 210 Q34 200 40 160 Q44 140 58 142" stroke="'+fur+'" stroke-width="13" fill="none" stroke-linecap="round"/>'
    +'<path d="M78 224 Q66 156 110 148 Q154 156 142 224 Z" fill="'+fur+'"/>'
    +'<path d="M96 176 Q110 168 124 176 L122 214 Q110 220 98 214 Z" fill="'+shade(fur,1.35)+'"/>'
    +'<path d="M84 190 h12 M82 202 h12 M128 190 h12 M128 202 h12" stroke="'+stripe+'" stroke-width="4" stroke-linecap="round"/>'
    +'<circle cx="110" cy="128" r="30" fill="'+fur+'"/>'
    +'<path d="M86 112 L82 84 L102 100 Z M134 112 L138 84 L118 100 Z" fill="'+fur+'"/>'
    +'<path d="M88 108 L86 92 L98 102 Z M132 108 L134 92 L122 102 Z" fill="#e8a0b0"/>'
    +'<g class="eyes"><path d="M96 126 q6 -7 12 0 q-6 5 -12 0z M112 126 q6 -7 12 0 q-6 5 -12 0z" fill="#b8e05a"/><rect x="101" y="121" width="2.4" height="8" rx="1.2" fill="#1c2a10"/><rect x="117" y="121" width="2.4" height="8" rx="1.2" fill="#1c2a10"/></g>'
    +'<path d="M106 138 L114 138 L110 143 Z" fill="#e8a0b0"/>'
    +'<path d="M110 143 v4 M110 147 q-5 5 -10 2 M110 147 q5 5 10 2" stroke="'+stripe+'" stroke-width="2" fill="none" stroke-linecap="round"/>'
    +'<path d="M84 132 L60 128 M84 138 L62 140 M136 132 L160 128 M136 138 L158 140" stroke="'+shade(fur,1.5)+'" stroke-width="1.6" stroke-linecap="round"/>'
    +'<path d="M88 152 Q110 162 132 152" stroke="#e0489a" stroke-width="7" fill="none"/>'
    +'<circle cx="110" cy="160" r="5" fill="#ffb02e"/>'
    +'<rect x="92" y="216" width="14" height="10" rx="5" fill="'+shade(fur,1.2)+'"/><rect x="114" y="216" width="14" height="10" rx="5" fill="'+shade(fur,1.2)+'"/>'
    +'</g>';
  }
  return '<g transform="translate(110 138)"><path class="tailslow" d="M-20 16 Q-36 12 -32 -4" stroke="'+fur+'" stroke-width="6" fill="none" stroke-linecap="round"/>'
  +'<ellipse cx="0" cy="10" rx="20" ry="14" fill="'+fur+'"/><circle cx="0" cy="-8" r="13" fill="'+fur+'"/>'
  +'<path d="M-10 -14 L-12 -26 L-3 -17 Z M10 -14 L12 -26 L3 -17 Z" fill="'+fur+'"/>'
  +'<g class="eyes"><circle cx="-5" cy="-9" r="2.2" fill="#b8e05a"/><circle cx="5" cy="-9" r="2.2" fill="#b8e05a"/></g>'
  +'<path d="M-2 -3 L2 -3 L0 0 Z" fill="#e8a0b0"/><path d="M-13 -5 L-22 -7 M13 -5 L22 -7" stroke="'+shade(fur,1.5)+'" stroke-width="1.2"/>'
  +'<path d="M-9 4 Q0 8 9 4" stroke="#e0489a" stroke-width="3.5" fill="none"/></g>';
}

function dogSVG(rng) {
  const fur = pick(rng, ['#c9a06a','#8a8a94','#b0562f','#e6d7b8']);
  return '<g transform="translate(168 186)">'
  +'<ellipse cx="14" cy="40" rx="26" ry="5" fill="#000" opacity=".2"/>'
  +'<path class="tailwag" d="M-6 22 Q-20 16 -16 2" stroke="'+fur+'" stroke-width="6" fill="none" stroke-linecap="round"/>'
  +'<path d="M-8 38 Q-12 14 10 12 Q30 14 26 38 Z" fill="'+fur+'"/>'
  +'<circle cx="12" cy="4" r="12" fill="'+fur+'"/>'
  +'<path d="M2 -4 Q-6 -12 -2 2 Z" fill="'+shade(fur,.7)+'"/><path d="M22 -4 Q30 -12 26 2 Z" fill="'+shade(fur,.7)+'"/>'
  +'<g class="eyes"><circle cx="8" cy="2" r="1.8" fill="#241c14"/><circle cx="17" cy="2" r="1.8" fill="#241c14"/></g>'
  +'<ellipse cx="12.5" cy="8" rx="3.4" ry="2.6" fill="#241c14"/>'
  +'<path d="M12.5 10 q0 4 -4 4 M12.5 10 q0 4 4 4" stroke="#241c14" stroke-width="1.4" fill="none"/>'
  +'<path d="M0 24 Q12 30 24 24" stroke="#e0489a" stroke-width="4" fill="none"/>'
  +'<rect x="0" y="34" width="7" height="8" rx="3" fill="'+shade(fur,.85)+'"/><rect x="18" y="34" width="7" height="8" rx="3" fill="'+shade(fur,.85)+'"/></g>';
}

export function personSVG(rng, arch, traits) {
  if (arch.solo) return '<svg viewBox="0 0 220 240">' + catSVG(true, rng) + '</svg>';
  const skin = pick(rng, SKIN), coat = pick(rng, COAT), coatD = shade(coat, .72),
        pants = pick(rng, ['#2c3440','#4a3a2e','#3a4a4d','#54432e']);
  const hair = pick(rng, HAIR), hat = ri(rng, 0, 7), hatC = pick(rng, HATC),
        mood = arch.mood || pick(rng, ['smile','flat']);
  const glasses = rng() < .3, stache = rng() < .3 && !arch.kid, beard = rng() < .18 && !arch.kid;
  const kid = !!arch.kid, headK = kid ? 1.14 : 1;
  const has = (t) => traits.indexOf(t) >= 0;
  let s = '';
  s += '<ellipse cx="110" cy="226" rx="56" ry="9" fill="#000" opacity=".22"/>';
  if (has('guitar')) s += '<g transform="rotate(24 150 120)"><rect x="146" y="34" width="9" height="86" rx="3" fill="#6b4a2f"/><rect x="143" y="26" width="15" height="14" rx="3" fill="#3a2c1e"/><ellipse cx="150" cy="140" rx="26" ry="32" fill="#b0562f"/><ellipse cx="150" cy="140" rx="26" ry="32" fill="none" stroke="#7a3a1e" stroke-width="3"/><circle cx="150" cy="136" r="8" fill="#3a2c1e"/><path d="M147 40 V136 M153 40 V136" stroke="#e6d7b8" stroke-width="1"/></g>';
  if (has('courier')) s += '<g><rect x="56" y="66" width="108" height="80" rx="10" fill="#f7b32b" stroke="#b57e12" stroke-width="3"/><rect x="56" y="98" width="108" height="7" fill="#b57e12" opacity=".6"/><path d="M96 80 h28 M96 90 h20" stroke="#7a5410" stroke-width="4" stroke-linecap="round"/></g>';
  s += '<rect x="88" y="166" width="17" height="52" rx="8" fill="'+pants+'"/><rect x="115" y="166" width="17" height="52" rx="8" fill="'+shade(pants,.85)+'"/>';
  s += '<rect x="84" y="212" width="24" height="12" rx="6" fill="#241c14"/><rect x="113" y="212" width="24" height="12" rx="6" fill="#1c1510"/>';
  const bodyTop = kid ? 116 : 98;
  s += '<path d="M72 '+bodyTop+' Q110 '+(bodyTop-14)+' 148 '+bodyTop+' L154 174 Q110 186 66 174 Z" fill="'+coat+'"/>';
  s += '<path d="M110 '+(bodyTop-6)+' V180" stroke="'+coatD+'" stroke-width="3"/>';
  if (has('courier')) s += '<path d="M84 '+(bodyTop+2)+' L92 174 M136 '+(bodyTop+2)+' L128 174" stroke="#b57e12" stroke-width="6"/>';
  s += '<path d="M96 '+bodyTop+' Q110 '+(bodyTop+10)+' 124 '+bodyTop+' L120 '+(bodyTop-6)+' Q110 '+(bodyTop+2)+' 100 '+(bodyTop-6)+' Z" fill="'+coatD+'"/>';
  s += '<path d="M74 '+(bodyTop+8)+' Q58 130 66 150" stroke="'+coat+'" stroke-width="15" fill="none" stroke-linecap="round"/>';
  s += '<path d="M146 '+(bodyTop+8)+' Q160 130 154 150" stroke="'+coat+'" stroke-width="15" fill="none" stroke-linecap="round"/>';
  s += '<circle cx="66" cy="153" r="7.5" fill="'+skin+'"/><circle cx="154" cy="153" r="7.5" fill="'+skin+'"/>';
  if (has('courier')) s += '<g><rect x="78" y="126" width="64" height="34" rx="5" fill="#e6d7b8" stroke="#b7a687" stroke-width="2"/><path d="M78 138 h64" stroke="#b7a687" stroke-width="2"/><path d="M100 126 v34" stroke="#e23b2e" stroke-width="4" opacity=".7"/><path d="M88 148 h16 M118 148 h14" stroke="#8a7a5e" stroke-width="3" stroke-linecap="round"/></g>';
  if (has('leaflet')) s += '<g transform="translate(56 138) rotate(-14)"><rect x="-14" y="-6" width="26" height="34" rx="2" fill="#fffdf6" stroke="#b7a687"/><rect x="-10" y="-14" width="26" height="34" rx="2" fill="#f4e8cf" stroke="#b7a687" transform="rotate(8)"/><rect x="-10" y="-14" width="26" height="7" fill="#e23b2e" transform="rotate(8)"/><path d="M-6 2 h16 M-6 8 h16 M-6 14 h10" stroke="#8a7a5e" stroke-width="2"/></g>';
  if (has('bouquet')) s += '<g transform="translate(62 136)"><path d="M0 16 L-6 -4 M0 16 L2 -8 M0 16 L8 -2" stroke="#2b8a4f" stroke-width="3"/><circle cx="-7" cy="-8" r="6.5" fill="#e0489a"/><circle cx="2" cy="-13" r="6.5" fill="#e23b2e"/><circle cx="9" cy="-5" r="6.5" fill="#ffb02e"/><circle cx="-7" cy="-8" r="2.2" fill="#fff3d0"/><circle cx="2" cy="-13" r="2.2" fill="#fff3d0"/><circle cx="9" cy="-5" r="2.2" fill="#fff3d0"/><path d="M-6 8 L6 8 L3 20 L-3 20 Z" fill="#f4e8cf" stroke="#b7a687"/></g>';
  if (has('master')) s += '<g transform="translate(60 140) rotate(24)"><rect x="-4" y="-2" width="8" height="26" rx="3" fill="#8a8a94"/><circle cx="0" cy="-8" r="7" fill="none" stroke="#8a8a94" stroke-width="5"/></g><g><rect x="128" y="196" width="44" height="26" rx="4" fill="#ffb02e" stroke="#b57e12" stroke-width="2.5"/><path d="M140 196 v-7 h20 v7" fill="none" stroke="#b57e12" stroke-width="4"/><rect x="144" y="205" width="12" height="7" rx="2" fill="#b57e12"/></g><g><path d="M100 '+bodyTop+' L101 116 M120 '+bodyTop+' L101 116" stroke="#3f7fd9" stroke-width="2.5" fill="none"/><rect x="90" y="114" width="22" height="28" rx="3" fill="#fffdf6" stroke="#3f7fd9" stroke-width="2"/><circle cx="101" cy="123" r="4" fill="#3f7fd9" opacity=".85"/><path d="M94 131 h14 M94 136 h10" stroke="#8a9ab0" stroke-width="2"/></g>';
  if (has('dog')) s += '<path d="M154 153 Q172 168 176 190" stroke="#6b4a2f" stroke-width="3" fill="none"/>' + dogSVG(rng);
  if (has('cat')) s += catSVG(false, rng);
  if (has('key')) s += '<g transform="translate(156 130) rotate(-14)"><circle cx="0" cy="-8" r="6.5" fill="none" stroke="#d9a03f" stroke-width="4.5"/><path d="M0 -1 V16" stroke="#d9a03f" stroke-width="4.5" stroke-linecap="round"/><path d="M0 8 h6 M0 14 h5" stroke="#d9a03f" stroke-width="4" stroke-linecap="round"/><path class="keyglint" d="M-5 -14 l1.6 3.4 l3.4 1.6 l-3.4 1.6 l-1.6 3.4 l-1.6 -3.4 l-3.4 -1.6 l3.4 -1.6 z" fill="#fff3d0"/></g>';
  if (kid) s += '<g transform="translate(60 146)"><circle r="11" fill="#e23b2e"/><path d="M-11 0 A11 11 0 0 1 11 0 Z" fill="#ffb02e"/><circle cx="-4" cy="-4" r="3" fill="#fff3d0" opacity=".8"/></g>';
  const hy = kid ? 58 : 52, hs = headK;
  s += '<g transform="translate(110 '+hy+') scale('+hs+') translate(-110 -52)">';
  s += '<rect x="102" y="80" width="16" height="16" fill="'+shade(skin,.88)+'"/>';
  s += '<path d="M86 54 Q86 32 110 32 Q134 32 134 54 L134 68 Q134 88 110 88 Q86 88 86 68 Z" fill="'+skin+'"/>';
  s += '<circle cx="85" cy="62" r="5" fill="'+skin+'"/><circle cx="135" cy="62" r="5" fill="'+skin+'"/>';
  if (beard) s += '<path d="M88 64 Q88 92 110 92 Q132 92 132 64 L132 74 Q132 96 110 96 Q88 96 88 74 Z" fill="'+hair+'"/>';
  if (hat === 0) s += '<path d="M84 50 Q84 28 110 28 Q136 28 136 50 L136 44 L84 44 Z" fill="'+hatC+'"/><path d="M84 46 h44 v6 h-44z" fill="'+shade(hatC,.75)+'"/><path d="M128 46 q16 0 18 8 l-18 2z" fill="'+shade(hatC,.75)+'"/>';
  else if (hat === 1) s += '<path d="M82 50 Q82 24 110 24 Q138 24 138 50 Z" fill="'+hatC+'"/><rect x="78" y="44" width="14" height="26" rx="6" fill="'+shade(hatC,.8)+'"/><rect x="128" y="44" width="14" height="26" rx="6" fill="'+shade(hatC,.8)+'"/><path d="M82 44 h56 v8 h-56z" fill="'+shade(hatC,1.25)+'"/>';
  else if (hat === 2) s += '<path d="M82 54 Q82 22 110 22 Q138 22 138 54 Q124 42 110 44 Q96 42 82 54 Z" fill="'+hatC+'"/><path d="M84 52 Q110 38 136 52 L134 60 Q110 48 86 60 Z" fill="'+shade(hatC,.8)+'"/><path d="M104 88 l6 12 l6 -12" fill="'+hatC+'"/><circle cx="98" cy="34" r="2.5" fill="'+shade(hatC,1.4)+'"/><circle cx="118" cy="30" r="2.5" fill="'+shade(hatC,1.4)+'"/><circle cx="128" cy="42" r="2.5" fill="'+shade(hatC,1.4)+'"/>';
  else if (hat === 3) s += '<path d="M86 46 L92 26 L128 26 L134 46 Z" fill="'+hatC+'"/><ellipse cx="110" cy="46" rx="32" ry="7" fill="'+shade(hatC,.8)+'"/>';
  else if (hat === 4) s += '<path d="M92 36 Q110 30 128 36" stroke="#fff" stroke-width="2" opacity=".35" fill="none"/>';
  else if (hat === 5) s += '<path d="M80 60 Q76 20 110 20 Q144 20 140 60 Q140 36 110 34 Q80 36 80 60 Z" fill="'+coatD+'"/><path d="M100 92 v14 M120 92 v14" stroke="#f4e8cf" stroke-width="2.5"/>';
  else if (hat === 6) s += '<path d="M84 48 Q84 24 110 24 Q136 24 136 48 Z" fill="'+hatC+'"/><path d="M82 44 h56 v9 h-56z" fill="'+shade(hatC,1.3)+'"/><circle cx="110" cy="20" r="7" fill="#f4e8cf"/>';
  else s += '<path d="M84 52 Q84 26 110 26 Q136 26 136 52 Q130 36 110 38 Q90 36 84 52 Z" fill="'+hair+'"/>';
  const eyeDx = mood === 'shifty' ? 3 : 0;
  s += '<g class="eyes"><circle cx="'+(100+eyeDx)+'" cy="60" r="3" fill="#241c14"/><circle cx="'+(120+eyeDx)+'" cy="60" r="3" fill="#241c14"/></g>';
  const brow = mood === 'flat' ? 'M94 51 h12 M114 51 h12' : (mood === 'grin' ? 'M94 50 q6 -4 12 -1 M114 49 q6 -3 12 1' : 'M94 52 q6 -3 12 0 M114 52 q6 -3 12 0');
  s += '<path d="'+brow+'" stroke="'+shade(hair,.9)+'" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  if (glasses) s += '<circle cx="100" cy="60" r="7.5" fill="none" stroke="#3a2c1e" stroke-width="2"/><circle cx="120" cy="60" r="7.5" fill="none" stroke="#3a2c1e" stroke-width="2"/><path d="M107.5 60 h5 M92.5 58 L86 56 M127.5 58 L134 56" stroke="#3a2c1e" stroke-width="2"/>';
  s += '<path d="M110 62 q-2 6 0 9 q2 2 4 1" stroke="'+shade(skin,.7)+'" stroke-width="2" fill="none" stroke-linecap="round"/>';
  if (stache) s += '<path d="M98 76 Q110 70 122 76 Q116 80 110 78 Q104 80 98 76 Z" fill="'+hair+'"/>';
  const mouth = mood === 'smile' ? 'M100 79 q10 8 20 0' : (mood === 'grin' ? 'M98 77 q12 12 24 0 q-12 4 -24 0z' : 'M102 80 h16');
  s += '<path d="'+mouth+'" stroke="#5a3a28" stroke-width="2.6" fill="'+(mood==='grin'?'#5a3a28':'none')+'" stroke-linecap="round"/>';
  if (kid) s += '<circle cx="93" cy="70" r="4" fill="#e8a0a0" opacity=".55"/><circle cx="127" cy="70" r="4" fill="#e8a0a0" opacity=".55"/>';
  s += '</g>';
  const wrap = kid ? '<g transform="translate(110 240) scale(.82) translate(-110 -240)">' + s + '</g>' : s;
  return '<svg viewBox="0 0 220 240"><g class="pers">' + wrap + '</g></svg>';
}

export const HERO_ART = `
<svg viewBox="0 0 280 210" aria-label="Клавдия Петровна на лавке">
<defs><radialGradient id="hg" cx=".5" cy=".35" r=".6"><stop offset="0" stop-color="#ffb02e" stop-opacity=".5"/><stop offset="1" stop-color="#ffb02e" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="140" cy="90" rx="130" ry="90" fill="url(#hg)"/>
<g><rect x="34" y="150" width="212" height="11" rx="5" fill="#0b2226"/><rect x="34" y="126" width="212" height="9" rx="4" fill="#0e2c31"/>
<rect x="44" y="160" width="10" height="38" fill="#0b2226"/><rect x="226" y="160" width="10" height="38" fill="#0b2226"/>
<rect x="42" y="112" width="8" height="48" fill="#0b2226"/><rect x="230" y="112" width="8" height="48" fill="#0b2226"/></g>
<g transform="rotate(10 236 130)"><rect x="233" y="52" width="5" height="86" rx="2.5" fill="#6b4a2f"/><path d="M222 132 L250 132 L245 172 L227 172 Z" fill="#c9a03f"/><path d="M227 138 L245 138 M228 148 L244 148 M230 158 L242 158" stroke="#8a6a2f" stroke-width="2.5"/></g>
<g class="pers">
<path d="M96 150 L88 192 L192 192 L184 150 Z" fill="#7a4a68"/>
<rect x="96" y="188" width="26" height="12" rx="6" fill="#241c14"/><rect x="158" y="188" width="26" height="12" rx="6" fill="#241c14"/>
<path d="M100 96 Q140 82 180 96 L186 152 Q140 164 94 152 Z" fill="#155e63"/>
<path d="M140 90 V158" stroke="#0c3b40" stroke-width="3"/>
<circle cx="140" cy="108" r="3" fill="#ffb02e"/><circle cx="140" cy="124" r="3" fill="#ffb02e"/><circle cx="140" cy="140" r="3" fill="#ffb02e"/>
<path d="M102 102 Q86 122 96 140" stroke="#155e63" stroke-width="15" fill="none" stroke-linecap="round"/>
<path d="M178 102 Q194 122 184 140" stroke="#155e63" stroke-width="15" fill="none" stroke-linecap="round"/>
<circle cx="98" cy="144" r="8" fill="#e6b48c"/><circle cx="182" cy="144" r="8" fill="#e6b48c"/>
<path d="M116 56 Q116 30 140 30 Q164 30 164 56 L164 68 Q164 88 140 88 Q116 88 116 68 Z" fill="#e6b48c"/>
<path d="M110 60 Q108 22 140 20 Q172 22 170 60 Q156 42 140 44 Q124 42 110 60 Z" fill="#ffb02e"/>
<path d="M112 58 Q140 42 168 58 L166 68 Q140 52 114 68 Z" fill="#ff8a00"/>
<path d="M132 88 l8 14 l8 -14" fill="#ffb02e"/>
<circle cx="126" cy="34" r="2.6" fill="#fff3d0"/><circle cx="148" cy="30" r="2.6" fill="#fff3d0"/><circle cx="158" cy="44" r="2.6" fill="#fff3d0"/><circle cx="120" cy="46" r="2.6" fill="#fff3d0"/>
<g class="eyes"><circle cx="130" cy="62" r="2.8" fill="#241c14"/><circle cx="150" cy="62" r="2.8" fill="#241c14"/></g>
<circle cx="130" cy="62" r="8.5" fill="none" stroke="#3a2c1e" stroke-width="2.2"/><circle cx="150" cy="62" r="8.5" fill="none" stroke="#3a2c1e" stroke-width="2.2"/><path d="M138.5 62 h3 M121.5 60 L116 58 M158.5 60 L164 58" stroke="#3a2c1e" stroke-width="2.2"/>
<path d="M124 50 q6 -4 12 -1 M144 49 q6 -3 12 1" stroke="#5a4632" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<path d="M140 64 q-2 6 0 8 q2 2 4 1" stroke="#c98e63" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M132 80 q8 -4 16 0" stroke="#5a3a28" stroke-width="2.6" fill="none" stroke-linecap="round"/>
</g>
<g><rect x="66" y="132" width="12" height="20" rx="4" fill="#2b8a4f"/><rect x="69" y="127" width="6" height="7" rx="2" fill="#1e5c36"/><rect x="67" y="138" width="10" height="7" rx="2" fill="#f4e8cf" opacity=".85"/></g>
<g transform="translate(206 138)"><path class="tailslow" d="M14 10 Q26 6 22 -6" stroke="#5a5a66" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="8" rx="17" ry="11" fill="#5a5a66"/><circle cx="-12" cy="2" r="8.5" fill="#5a5a66"/><path d="M-18 -3 L-20 -12 L-13 -6 Z M-7 -4 L-5 -12 L-11 -6 Z" fill="#5a5a66"/><path d="M-16 2 q2 2 4 0 M-9 2 q2 2 4 0" stroke="#241c14" stroke-width="1.4" fill="none"/><path d="M-6 8 Q0 12 6 8" stroke="#e0489a" stroke-width="3" fill="none"/></g>
</svg>`;