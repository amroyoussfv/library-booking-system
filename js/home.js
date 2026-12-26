import * as S from './store.js';
import { CATEGORIES } from './data.js';
import { $, $$, chrome, card, bookURL, coverSVG, esc, count } from './ui.js';

chrome('home');

/* ---------- الرف: ينفتح كعب كل كتاب على غلافه ---------- */
const shelf = $('#shelf');
function drawShelf() {
  const list = S.books().slice(0, 26);
  shelf.innerHTML = list.map((b, i) => {
    const k = 72 + (b.title.length * 7 + i * 13) % 22;
    const w = Math.round(34 + Math.min(b.pages, 1300) / 1300 * 22);
    return `<a class="spine" href="${bookURL(b.id)}" data-book="${esc(b.id)}" aria-label="${esc(b.title)}، ${esc(b.author)}" style="--i:${i};--k:${k};--w:${w}px;--bg:${b.c[0]};--fg:${b.c[1]};--a:${b.c[2]}"><span class="back">${esc(b.title)}<i>${esc(b.shelf)}</i></span><span class="cover" aria-hidden="true">${coverSVG(b)}</span></a>`;
  }).join('');
  sizeCovers();
  open(shelf.children[Math.min(2, list.length - 1)]);
}
const sizeCovers = () => $$('.spine', shelf).forEach(s => s.style.setProperty('--cw', `${Math.round(s.clientHeight * 2 / 3)}px`));
const open = el => { if (el) $$('.spine', shelf).forEach(s => s.classList.toggle('open', s === el)); };
shelf.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') open(e.target.closest('.spine')); });
shelf.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) open(e.target.closest('.spine')); });
// على الهاتف: اللمسة الأولى تسحب الكتاب، والثانية تفتح صفحته
let touch = false;
shelf.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; });
shelf.addEventListener('click', e => {
  const s = e.target.closest('.spine');
  if (s && touch && !s.classList.contains('open')) { e.preventDefault(); open(s); }
}, true);
addEventListener('resize', sizeCovers);

/* ---------- البحث والفلترة ---------- */
const q = $('#q'), sort = $('#sort'), only = $('#only');
let cat = '';
// بحث متسامح: أ/إ/آ = ا، ة = ه، ى = ي، وبدون تشكيل
const norm = s => s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const borrowed = id => S.loans().filter(l => l.bookId === id).length;
const SORTS = {
  shelf: () => 0,
  title: (a, b) => a.title.localeCompare(b.title, 'ar'),
  popular: (a, b) => borrowed(b.id) - borrowed(a.id),
  short: (a, b) => a.pages - b.pages,
};

function drawGrid() {
  const words = norm(q.value).split(/\s+/).filter(Boolean);
  const list = S.books()
    .filter(b => (!cat || b.cat === cat) && (!only.checked || S.free(b.id) > 0) && words.every(w => norm(`${b.title} ${b.author} ${b.cat}`).includes(w)))
    .sort(SORTS[sort.value]);
  $('#count').textContent = list.length ? count(list.length, 'كتاب', 'كتابان', 'كتب', 'كتابًا') : '';
  $('#grid').innerHTML = list.map(card).join('');
  $('#none').hidden = list.length > 0;
}
const drawChips = () => { $('#chips').innerHTML = ['', ...CATEGORIES].map(c => `<button aria-pressed="${c === cat}" data-cat="${c}">${c || 'الكل'}</button>`).join(''); };

$('#chips').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  cat = b.dataset.cat;
  drawChips();
  $$('#chips button').find(x => x.dataset.cat === cat).focus();
  drawGrid();
});
[q, sort, only].forEach(el => el.addEventListener('input', drawGrid));
$('#clear').addEventListener('click', () => { q.value = ''; only.checked = false; cat = ''; drawChips(); drawGrid(); q.focus(); });

$('#total').textContent = count(S.books().length, 'كتاب', 'كتابان', 'كتب', 'كتابًا');
drawShelf();
drawChips();
drawGrid();
S.subscribe(drawGrid);
