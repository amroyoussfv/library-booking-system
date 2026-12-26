import * as S from './store.js';
import { CATEGORIES } from './data.js';
import { $, $$, chrome, coverSVG, esc, dueText, bookURL, toast, confirmBox } from './ui.js';

chrome('admin');

const PALETTES = [
  ['#2448c8', '#fff3d6', '#ffc22e', '#f7a8b8'], ['#f2452d', '#fff3d6', '#ffc22e', '#14231f'], ['#ffc22e', '#14231f', '#2448c8', '#f2452d'],
  ['#17603f', '#ffc22e', '#f7a8b8', '#ffc22e'], ['#f7a8b8', '#5a1f4f', '#f2452d', '#5a1f4f'], ['#14231f', '#fff3d6', '#0c8c7d', '#ff8a1f'],
];
const MOTIFS = [['star', 'نجمة'], ['nights', 'أقواس وهلال'], ['sea', 'بحر وشراع'], ['butterflies', 'فراشات'], ['route', 'صحراء وطريق'], ['planet', 'كوكب ووردة'], ['plant', 'نبتة'], ['columns', 'أعمدة'], ['eye', 'عين']];

/* ---------- الأرقام والجداول ---------- */
let filter = 'all';
function draw() {
  const act = S.active(), late = act.filter(S.isLate), bs = S.books();
  const stat = (n, label, alert) => `<div${alert ? ' class="alert"' : ''}><b>${n}</b>${label}</div>`;
  $('#stats').innerHTML = stat(bs.length, 'كتاب في المكتبة') + stat(bs.reduce((s, b) => s + S.free(b.id), 0), 'نسخة على الرف') + stat(act.length, 'حجز نشط') + stat(late.length, 'حجز متأخر', late.length > 0);

  const list = act.filter(l => filter === 'all' || (filter === 'late' ? S.isLate(l) : l.mine)).sort((a, b) => a.due.localeCompare(b.due));
  $$('#filters button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === filter));
  $('#loans').innerHTML = list.length ? `<table><thead><tr><th>الكتاب</th><th>الاسم</th><th>موعد الإرجاع</th><th>الوضع</th><th><span hidden>إجراء</span></th></tr></thead><tbody>${list.map(l => `<tr><td><a href="${bookURL(l.bookId)}">${esc(S.titleOf(l.bookId))}</a></td><td data-l="الاسم">${esc(l.name)}${l.mine ? ' (أنت)' : ''}</td><td data-l="الموعد">${S.fmt(l.due)}</td><td data-l="الوضع"><span class="${S.isLate(l) ? 'late-t' : ''}">${dueText(l)}</span></td><td><button class="btn ghost mini" data-return="${l.id}">${S.upcoming(l) ? 'إلغاء' : 'تسجيل الإرجاع'}</button></td></tr>`).join('')}</tbody></table>` : '<p class="empty">لا توجد حجوزات ضمن هذا التصنيف.</p>';

  const q = S.queue();
  $('#queue').innerHTML = q.length ? `<table><thead><tr><th>الكتاب</th><th>الاسم</th><th>الترتيب</th><th><span hidden>إجراء</span></th></tr></thead><tbody>${q.map(x => `<tr><td><a href="${bookURL(x.bookId)}">${esc(S.titleOf(x.bookId))}</a></td><td data-l="الاسم">${esc(x.name)}${x.mine ? ' (أنت)' : ''}</td><td data-l="الترتيب">${S.queue(x.bookId).indexOf(x) + 1}</td><td><button class="btn ghost mini" data-leave="${x.id}">إزالة من القائمة</button></td></tr>`).join('')}</tbody></table>` : '<p class="empty">لا يوجد أحد في قائمة الانتظار.</p>';

  $('#books').innerHTML = `<table><thead><tr><th>الكتاب</th><th>الكاتب</th><th>الرف</th><th>على الرف</th><th>عدد النسخ</th><th><span hidden>إجراء</span></th></tr></thead><tbody>${bs.map(b => `<tr><td><a href="${bookURL(b.id)}">${esc(b.title)}</a></td><td data-l="الكاتب">${esc(b.author)}</td><td data-l="الرف">${esc(b.shelf)}</td><td data-l="على الرف">${S.free(b.id)}</td><td data-l="النسخ"><span class="step"><button data-copies="${esc(b.id)}" data-d="1" aria-label="زيادة نسخة من ${esc(b.title)}">+</button><b>${b.copies}</b><button data-copies="${esc(b.id)}" data-d="-1" aria-label="إنقاص نسخة من ${esc(b.title)}">−</button></span></td><td><button class="btn ghost mini" data-remove="${esc(b.id)}">حذف</button></td></tr>`).join('')}</tbody></table>`;
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-copies],[data-remove],[data-f],#reset');
  if (!el) return;
  const { copies, d, remove, f } = el.dataset;
  if (f) { filter = f; draw(); }
  if (copies) {
    if (!S.setCopies(copies, S.book(copies).copies + +d)) toast('لا يمكن الإنقاص أكثر: النسخ المتبقية محجوزة أو أنها آخر نسخة.');
    $$('[data-copies]').find(x => x.dataset.copies === copies && x.dataset.d === d)?.focus();
  }
  if (remove) {
    const b = S.book(remove);
    if (S.active().some(l => l.bookId === remove)) return toast(`«${b.title}» محجوز حاليًا. يجب تسجيل إرجاعه أولًا.`);
    confirmBox('حذف كتاب', `«${b.title}» سيُزال من المكتبة ومن قائمة الانتظار.`, 'حذف الكتاب', () => { S.removeBook(remove); toast(`تم حذف «${b.title}».`); });
  }
  if (el.id === 'reset') confirmBox('استعادة البيانات الأولية', 'ستُحذف جميع حجوزاتك وتعديلاتك على هذا المتصفح، وتعود البيانات التجريبية.', 'حذف واستعادة', () => { S.reset(); toast('تمت استعادة البيانات الأولية.'); });
});

/* ---------- إضافة كتاب مع معاينة حية للغلاف ---------- */
const form = $('#add');
$('#cat').innerHTML = CATEGORIES.map(c => `<option>${c}</option>`).join('');
$('#motif').innerHTML = MOTIFS.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
$('#colors').innerHTML = PALETTES.map((c, i) => `<input type="radio" name="color" value="${i}" aria-label="لون ${i + 1}" style="--x:${c[0]};--y:${c[2]}"${i ? '' : ' checked'}>`).join('');
const read = () => {
  const v = Object.fromEntries(new FormData(form));
  return { title: v.title.trim(), author: v.author.trim(), cat: v.cat, year: v.year.trim(), pages: Math.max(1, +v.pages || 1), copies: Math.min(50, Math.max(1, Math.round(+v.copies) || 1)), shelf: v.shelf.trim() || 'جديد', lang: 'العربية', desc: v.desc.trim(), why: '', c: PALETTES[v.color], motif: v.motif, pos: v.motif === 'nights' ? 'b' : 't' };
};
const preview = () => { const b = read(); $('#preview').innerHTML = coverSVG({ ...b, title: b.title || 'عنوان الكتاب', author: b.author || 'اسم الكاتب' }); };
form.addEventListener('input', preview);
form.addEventListener('submit', e => {
  e.preventDefault();
  const b = read();
  if (!b.title || !b.author || !b.desc) { $('.err', form).textContent = 'يُرجى تعبئة العنوان والكاتب والنبذة.'; return; }
  $('.err', form).textContent = '';
  S.addBook(b);
  form.reset();
  preview();
  toast(`تمت إضافة «${b.title}» إلى الرف.`);
});

S.subscribe(draw);
draw();
preview();
