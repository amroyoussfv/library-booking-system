// رسومات الأغلفة: كل كتاب له رسمة SVG خاصة فيه (مساحة 200×300).
export const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const CREAM = '#fff3d6';

const star8 = (x, y, r, fill) => `<g fill="${fill}" transform="translate(${x} ${y})"><rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}"/><rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" transform="rotate(45)"/></g>`;
const spark = (x, y, r, fill) => `<path fill="${fill}" d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z"/>`;
const arch = (cx, base, w, h, fill) => {
  const l = cx - w / 2, r = cx + w / 2, t = base - h;
  return `<path fill="${fill}" d="M${l} ${base}V${t + w * .75}Q${l} ${t + w * .28} ${cx} ${t}Q${r} ${t + w * .28} ${r} ${t + w * .75}V${base}Z"/>`;
};
const butterfly = (x, y, s, r, c) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path fill="${c}" d="M0 0Q-8-26-28-24Q-34-4-4 4Q-28 6-22 22Q-8 24 0 6Q8 24 22 22Q28 6 4 4Q34-4 28-24Q8-26 0 0Z"/><rect x="-1.5" y="-10" width="3" height="24" rx="1.5" fill="#0b2a1c"/></g>`;

const ART = {
  nights: ([bg, fg, a, b]) => arch(100, 206, 176, 190, a) + arch(100, 206, 138, 160, b) + arch(100, 206, 102, 130, bg)
    + `<circle cx="100" cy="142" r="25" fill="${fg}"/><circle cx="110" cy="136" r="21" fill="${bg}"/>`
    + spark(78, 184, 7, fg) + spark(124, 178, 9, fg) + spark(100, 100, 6, fg) + spark(14, 28, 9, fg) + spark(186, 28, 9, fg)
    + `<rect y="206" width="200" height="5" fill="${fg}"/>`,

  sun: ([, , a, b]) => `<circle cx="100" cy="92" r="84" fill="#ff6a3d"/><circle cx="100" cy="92" r="66" fill="#ff8f3a"/><circle cx="100" cy="92" r="48" fill="${a}"/><rect y="176" width="200" height="22" fill="${b}"/>`
    + [70, 100, 130].map((x, i) => { const u = i % 2 * 5; return `<g fill="${b}"><circle cx="${x}" cy="${140 - u}" r="6"/><path d="M${x - 8} 178V${156 - u}Q${x} ${146 - u} ${x + 8} ${156 - u}V178Z"/></g>`; }).join(''),

  hayy: ([, fg, a, b]) => `<circle cx="126" cy="178" r="50" fill="${a}"/><path d="M0 262Q100 176 200 262V300H0Z" fill="${b}"/><path d="M88 236Q98 190 84 150" stroke="${b}" stroke-width="8" fill="none"/>`
    + [-160, -120, -60, -20, 25, 155].map(r => `<path d="M0 0Q26-16 50 6Q24-2 0 0Z" fill="${b}" transform="translate(84 150) rotate(${r})"/>`).join('')
    + rep(3, i => `<path d="M0 ${268 + i * 11}q12.5-7 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0" stroke="${fg}" stroke-width="2.5" fill="none"/>`),

  butterflies: ([, , a, b]) => butterfly(100, 200, 1.75, -14, a) + butterfly(38, 142, .7, 22, b) + butterfly(166, 146, .8, 30, a) + butterfly(34, 258, .85, -30, a) + butterfly(164, 262, .75, 14, b) + butterfly(100, 276, .45, 0, a) + butterfly(98, 134, .45, 40, a),

  sea: ([bg, fg, a, b]) => `<circle cx="100" cy="184" r="66" fill="${a}"/><path d="M104 122V214H52Q92 184 104 122Z" fill="${CREAM}"/><path d="M110 142V214H146Q126 184 110 142Z" fill="${CREAM}"/><path d="M44 220H156L140 240H60Z" fill="${fg}"/><rect y="236" width="200" height="64" fill="${b}"/>`
    + rep(4, i => `<path d="M${-20 + i % 2 * 14} ${250 + i * 13}q14-9 28 0t28 0 28 0 28 0 28 0 28 0 28 0 28 0" stroke="${bg}" stroke-width="3" fill="none"/>`),

  axe: ([bg, fg, a, b]) => `<path d="M0 214L200 120V300H0Z" fill="${a}"/><g transform="rotate(24 100 205)"><rect x="94" y="122" width="13" height="172" rx="4" fill="${b}"/><path d="M88 134H112V176H88Q66 180 44 200Q36 155 44 112Q66 130 88 134Z" fill="${fg}"/><path d="M44 112Q36 155 44 200L52 193Q46 155 52 119Z" fill="${bg}"/></g><circle cx="150" cy="262" r="7" fill="${bg}"/><circle cx="164" cy="276" r="4" fill="${bg}"/>`,

  eye: ([, fg, a, b]) => rep(9, i => `<path d="M100 206L${-60 + i * 40} 112H${-42 + i * 40}Z" fill="${i % 2 ? b : CREAM}"/>`)
    + `<path d="M8 212Q100 128 192 212Q100 296 8 212Z" fill="${CREAM}" stroke="${fg}" stroke-width="6"/><circle cx="100" cy="212" r="36" fill="${a}"/><circle cx="100" cy="212" r="17" fill="${fg}"/><circle cx="111" cy="201" r="6" fill="#fff"/>`,

  river: ([, fg, a, b]) => `<circle cx="150" cy="142" r="26" fill="${b}"/><path d="M70 300C20 260 150 236 96 196S108 146 96 118H112C132 150 92 172 132 200S96 262 170 300Z" fill="${a}"/>`
    + [[40, 170], [58, 148], [78, 166], [40, 206], [156, 206], [170, 184]].map(([x, y]) => `<path d="M${x - 11} ${y + 8}Q${x - 4} ${y - 4} ${x} ${y + 4}Q${x + 4} ${y - 4} ${x + 11} ${y + 8}" stroke="${fg}" stroke-width="4" fill="none" stroke-linecap="round"/>`).join(''),

  jackals: ([, fg, a, b]) => [[66, 208, a, 1.05, 8], [138, 238, b, 1, -8]].map(([x, y, c, s, r]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path fill="${c}" d="M-40-62L-20-24H20L40-62L36 12L0 58L-36 12Z"/><path fill="${CREAM}" d="M-30 8L0 56L30 8L8 22H-8Z"/><path fill="${fg}" d="M-9 40H9L0 56ZM-24-4L-8 4L-22 8ZM24-4L8 4L22 8ZM-35-46L-24-24L-34-14ZM35-46L24-24L34-14Z"/></g>`).join(''),

  windmill: ([bg, , a, b]) => `<path d="M0 270Q100 240 200 270V300H0Z" fill="${b}"/><path d="M74 272L84 182H116L126 272Z" fill="${a}"/><path d="M80 184Q100 154 120 184Z" fill="${b}"/>` + arch(100, 270, 18, 30, bg)
    + [18, 108, 198, 288].map(r => `<g transform="translate(100 190) rotate(${r})"><rect x="-2" y="-78" width="4" height="78" fill="${b}"/><path d="M2-76H24V-22H2Z" fill="${CREAM}" stroke="${b}" stroke-width="3"/><path d="M2-58H24M2-40H24" stroke="${b}" stroke-width="3"/></g>`).join('')
    + `<circle cx="100" cy="190" r="7" fill="${b}"/>`,

  dove: ([bg, fg, a, b]) => `<circle cx="112" cy="204" r="72" fill="#7a2f6c"/><path d="M12 262L66 206Q76 160 126 160Q134 134 156 138Q170 141 172 152L188 158L171 164Q168 226 110 236Q70 240 12 262Z" fill="${a}"/><path d="M58 214Q66 170 118 182Q112 220 74 220Q64 220 58 214Z" fill="${fg}"/><path d="M127 159Q142 176 168 171" stroke="${b}" stroke-width="7" fill="none"/><circle cx="157" cy="150" r="3.5" fill="${bg}"/>`,

  route: ([bg, fg, a, b]) => star8(152, 146, 16, a) + `<circle cx="152" cy="146" r="8" fill="${bg}"/><path d="M0 214Q60 170 120 206T200 196V300H0Z" fill="${a}"/><path d="M0 246Q70 206 130 240T200 232V300H0Z" fill="${b}"/><path d="M0 276Q80 246 200 272V300H0Z" fill="${fg}"/><path d="M18 288Q90 262 74 236T118 200" stroke="${bg}" stroke-width="4" stroke-dasharray="1 9" stroke-linecap="round" fill="none"/><circle cx="120" cy="196" r="6" fill="${fg}"/>`,

  closedeye: ([bg, fg, a, b]) => [92, 74, 56].map((r, i) => `<path d="M${100 - r} 104A${r} ${r} 0 0 1 ${100 + r} 104Z" fill="${[a, '#5f86e6', bg][i]}"/>`).join('')
    + `<path d="M22 110Q100 176 178 110" stroke="${fg}" stroke-width="9" fill="none" stroke-linecap="round"/>`
    + [[44, 130, 32, 146], [70, 142, 62, 162], [100, 146, 100, 168], [130, 142, 138, 162], [156, 130, 168, 146]].map(([x, y, u, v]) => `<path d="M${x} ${y}L${u} ${v}" stroke="${fg}" stroke-width="7" stroke-linecap="round"/>`).join('')
    + `<circle cx="100" cy="82" r="14" fill="${b}"/>`,

  planet: ([bg, fg, a, b]) => `<circle cx="100" cy="286" r="72" fill="${a}"/><circle cx="72" cy="262" r="9" fill="#5fa9ca"/><circle cx="128" cy="280" r="13" fill="#5fa9ca"/><path d="M100 216V168" stroke="#3fae6a" stroke-width="5"/><path d="M100 200Q118 184 126 194Q116 208 100 204Z" fill="#3fae6a"/><path d="M82 156Q80 136 92 140Q100 126 108 140Q120 136 118 156Q114 174 100 174Q86 174 82 156Z" fill="${b}"/><path d="M92 154Q100 146 108 154Q104 164 100 160" stroke="${bg}" stroke-width="3" fill="none"/>`
    + [[28, 150, 9], [170, 140, 11], [44, 200, 6], [160, 196, 7], [20, 240, 6], [184, 236, 5]].map(([x, y, r]) => spark(x, y, r, fg)).join(''),

  stairs: ([, fg, a, b]) => arch(142, 218, 72, 96, a) + arch(142, 218, 48, 72, fg)
    + rep(7, i => `<rect x="${i * 28 - 8}" y="${286 - i * 13}" width="210" height="92" fill="${i % 2 ? '#7d2f6d' : b}"/>`)
    + spark(36, 150, 12, a) + spark(66, 190, 8, fg) + spark(28, 222, 7, fg),

  barricade: ([, fg, a, b]) => `<rect x="98" y="112" width="6" height="150" fill="${fg}"/><path d="M104 114Q128 100 146 116T186 114V166Q164 180 146 166T104 166Z" fill="${a}"/>`
    + [[-10, 262, 120, 14, -16, fg], [80, 226, 130, 14, 18, b], [10, 238, 150, 13, 8, a], [40, 272, 170, 14, -9, fg], [-10, 284, 150, 16, 6, b], [100, 254, 110, 12, -24, fg]].map(([x, y, w, h, r, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" transform="rotate(${r} ${x + w / 2} ${y})"/>`).join(''),

  nib: ([bg, , a, b]) => `<circle cx="100" cy="216" r="78" fill="${b}"/><path d="M100 118L142 214Q138 262 124 300H76Q62 262 58 214Z" fill="${a}"/><path d="M100 118V218" stroke="${bg}" stroke-width="4"/><circle cx="100" cy="222" r="11" fill="${bg}"/><path d="M68 258H132M72 274H128" stroke="${bg}" stroke-width="4"/>`,

  fish: ([, , a, b]) => `<circle cx="160" cy="138" r="20" fill="${b}"/><path d="M36 168H98L88 184H48Z" fill="${a}"/><path d="M66 168V138" stroke="${a}" stroke-width="4"/><circle cx="66" cy="140" r="7" fill="${a}"/><path d="M70 154L118 146" stroke="${a}" stroke-width="3"/><rect y="184" width="200" height="116" fill="#4d9fd0"/><path d="M118 146Q180 190 172 236" stroke="${CREAM}" stroke-width="1.5" fill="none"/><path d="M186 240L158 232Q110 196 52 232L18 206Q28 240 16 274L52 250Q110 284 160 250Z" fill="${a}"/><path d="M96 214Q112 196 124 214Z" fill="${b}"/><circle cx="146" cy="236" r="4" fill="${CREAM}"/><path d="M128 224Q120 240 128 256" stroke="${CREAM}" stroke-width="2.5" fill="none"/>`,

  columns: ([bg, fg, a, b]) => `<path d="M8 262A92 126 0 0 1 192 262Z" fill="#c23a26"/>`
    + [38, 74, 108, 128, 108, 74, 38].map((h, i) => `<g fill="${i === 3 ? a : i % 2 ? b : fg}"><rect x="${16 + i * 25}" y="${262 - h}" width="18" height="${h}"/><rect x="${13 + i * 25}" y="${258 - h}" width="24" height="7"/></g>`).join('')
    + `<rect y="262" width="200" height="38" fill="${a}"/><path d="M0 274H200" stroke="${bg}" stroke-width="4"/>`,

  beetle: ([bg, , a, b]) => `<rect x="30" y="110" width="140" height="190" fill="#d6ee7a"/>`
    + [-1, 1].map(s => [[168, 150, 138], [206, 206, 236], [240, 262, 290]].map(([y, m, e]) => `<path d="M${100 + s * 30} ${y}L${100 + s * 66} ${m}L${100 + s * 78} ${e}" stroke="${a}" stroke-width="6" fill="none"/>`).join('') + `<path d="M${100 + s * 9} 142Q${100 + s * 16} 116 ${100 + s * 34} 118" stroke="${a}" stroke-width="4" fill="none"/>`).join('')
    + `<ellipse cx="100" cy="216" rx="42" ry="62" fill="${a}"/><path d="M68 164Q100 122 132 164Z" fill="${b}"/><path d="M100 168V278" stroke="${bg}" stroke-width="4"/><path d="M70 196Q84 204 100 200Q116 204 130 196M64 226Q84 236 100 232Q116 236 136 226" stroke="${bg}" stroke-width="3" fill="none"/>`,

  coins: ([, , a]) => [[44, 4], [100, 8], [156, 6]].map(([x, n]) => rep(n, i => `<g transform="translate(${x} ${276 - i * 14})"><path d="M-26 0V10A26 9 0 0 0 26 10V0Z" fill="#d18a00"/><ellipse rx="26" ry="9" fill="${a}"/><ellipse rx="17" ry="5" fill="none" stroke="#d18a00" stroke-width="2"/></g>`)).join('')
    + `<g transform="translate(100 132) rotate(-18)"><ellipse rx="18" ry="20" fill="${a}"/><ellipse rx="11" ry="13" fill="none" stroke="#d18a00" stroke-width="3"/></g>`,

  wings: ([, , a, b]) => rep(6, i => `<ellipse cy="-44" rx="11" ry="46" fill="${i % 2 ? '#8fd0ea' : a}" transform="translate(92 246) rotate(${-92 + i * 17})"/>`)
    + rep(6, i => `<ellipse cy="-44" rx="11" ry="${i === 2 ? 26 : 46}" fill="${i % 2 ? '#f7a8b8' : b}" transform="translate(${i > 2 ? 118 : 108} ${i > 2 ? 262 : 246}) rotate(${8 + i * 19})"/>`)
    + `<path d="M150 150L160 166M176 172L168 184" stroke="${b}" stroke-width="4" stroke-linecap="round"/>`,

  plant: ([bg, fg, a, b]) => `<path d="M100 262V126" stroke="${a}" stroke-width="6"/>`
    + rep(4, i => [-1, 1].map(s => `<path d="M0 0Q${s * 22}-34 ${s * 58}-28Q${s * 44} 4 0 0Z" fill="${i % 2 ? '#5fae6a' : a}" transform="translate(100 ${238 - i * 28}) scale(${1.15 - i * .14})"/>`).join(''))
    + `<circle cx="100" cy="126" r="12" fill="${b}"/><circle cx="100" cy="126" r="5" fill="${bg}"/><path d="M58 246H142L130 300H70Z" fill="${fg}"/><path d="M52 240H148V252H52Z" fill="${b}"/>`,

  pyramids: ([bg, , a, b]) => `<circle cx="134" cy="140" r="38" fill="${CREAM}"/><path d="M-20 272L70 150L160 272Z" fill="${a}"/><path d="M70 150L160 272H96Z" fill="${b}"/><path d="M84 272L150 190L216 272Z" fill="${a}"/><path d="M150 190L216 272H168Z" fill="${b}"/><rect y="270" width="200" height="30" fill="${b}"/><path d="M0 284H200" stroke="${bg}" stroke-width="3" stroke-dasharray="14 8"/>`,

  star: ([bg, , a, b]) => star8(100, 212, 54, a) + star8(100, 212, 38, bg) + star8(100, 212, 25, b) + `<circle cx="100" cy="212" r="12" fill="${bg}"/>`,
};

// عنوان كتاب مضاف من الإدارة: بنقسمه على سطرين أو ثلاثة
const autoLines = title => {
  const out = [''];
  for (const word of title.trim().split(/\s+/)) {
    const last = out.length - 1, joined = `${out[last]} ${word}`.trim();
    if (joined.length > 12 && out[last]) out.push(word); else out[last] = joined;
  }
  return out.length > 3 ? [out[0], out[1], out[2] + '…'] : out;
};

export function coverSVG(b) {
  const [bg, fg] = b.c, lines = b.lines || autoLines(b.title);
  const bottom = b.pos === 'b';
  const longest = Math.max(...lines.map(l => l.length));
  const fit = Math.min(58, Math.floor(400 / Math.max(longest, 1)));
  const size = b.size || Math.min(fit, [58, bottom ? 38 : 41, 30][lines.length - 1]);
  const lh = size * .9;
  const top = bottom ? (lines.length === 1 ? 262 : 236) : 14 + size * .8;
  const text = lines.map((l, i) => `<text x="100" y="${top + i * lh}" font-size="${size}">${esc(l)}</text>`).join('');
  const authorY = bottom ? 294 : top + (lines.length - 1) * lh + 7 + size * (lines.length === 1 ? .56 : .38);
  return `<svg class="art" viewBox="0 0 200 300" role="img" aria-label="غلاف ${esc(b.title)}"><rect width="200" height="300" fill="${bg}"/>${(ART[b.motif] || ART.star)(b.c)}<g fill="${fg}" text-anchor="middle" font-family="Lalezar, sans-serif">${text}<text x="100" y="${authorY}" font-size="11.5" font-family="'IBM Plex Sans Arabic', sans-serif" font-weight="600">${esc(b.author)}</text></g></svg>`;
}
