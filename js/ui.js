// أجزاء مشتركة بين كل الصفحات: الهيدر، الفوتر، الأزرار، والنوافذ.
import * as S from './store.js';
import { coverSVG, esc } from './covers.js';

export { esc, coverSVG };
export const $ = (q, el = document) => el.querySelector(q);
export const $$ = (q, el = document) => [...el.querySelectorAll(q)];
export const bookURL = id => `book.html?id=${encodeURIComponent(id)}`;

// يوم واحد، يومان، 5 أيام، 14 يومًا
export function count(n, one, two, few, many = one) {
  if (n === 1) return `${one} ${['نسخة', 'إعارة'].includes(one) ? 'واحدة' : 'واحد'}`;
  if (n === 2) return two;
  return `${n} ${n >= 3 && n <= 10 ? few : many}`;
}
export const days = n => count(n, 'يوم', 'يومان', 'أيام', 'يومًا');
export const copies = n => count(n, 'نسخة', 'نسختان', 'نسخ', 'نسخةً');

const icon = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const I = {
  heart: icon('M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 11.500 19 15 12 20Z'),
  search: icon('M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13ZM15.500 15.500 21 21'),
  star: icon('M12 3l2.700 5.800 6.300.8-4.600 4.400 1.200 6.300L12 17.200 6.400 20.300l1.200-6.300L3 9.600l6.300-.8Z'),
};

/* ---------- الهيدر والفوتر ---------- */
export function chrome(current) {
  const head = document.createElement('header');
  head.className = 'top';
  document.body.prepend(head);
  const link = (href, label, key, n) => `<a href="${href}"${current === key ? ' aria-current="page"' : ''}>${label}${n ? ` <b class="n">${n}</b>` : ''}</a>`;
  const draw = () => {
    head.innerHTML = `<a class="logo" href="index.html" aria-label="مكتبة رفّ، الصفحة الرئيسية"><svg viewBox="0 0 34 34" aria-hidden="true"><rect x="3" y="6" width="7" height="22" fill="#f2452d"/><rect x="11" y="3" width="6" height="25" fill="#2448c8"/><rect x="19" y="8" width="7" height="21" fill="#0c8c7d" transform="rotate(-14 22 28)"/><rect y="28" width="34" height="4" fill="currentColor"/></svg>رفّ</a>
      <nav aria-label="القائمة">${link('index.html', 'الكتب', 'home')}${link('loans.html', 'حجوزاتي', 'loans', S.myActive().length)}${link('admin.html', 'الإدارة', 'admin')}</nav>`;
  };
  draw();
  S.subscribe(draw);
  document.body.insertAdjacentHTML('beforeend', `<footer class="foot"><p><strong>رفّ</strong> نظام إدارة وحجز مكتبة.</p><p>هذه نسخة تجريبية: الأسماء الموجودة أمثلة، وحجوزاتك محفوظة على هذا المتصفح فقط.</p></footer><div id="toast" role="status" aria-live="polite"></div>`);
}

let toastTimer;
export function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 4200);
}

/* ---------- حالة الكتاب ---------- */
export function status(b) {
  const mine = S.myLoan(b.id), n = S.free(b.id);
  if (mine) return `<span class="tag mine">${S.upcoming(mine) ? 'محجوز باسمك' : 'بحوزتك الآن'}</span>`;
  if (!n) return `<span class="tag out">جميع النسخ محجوزة</span>`;
  return `<span class="tag in">${n === 1 ? 'نسخة واحدة متبقية' : `متوفر، ${copies(n)}`}</span>`;
}

export const favBtn = b => `<button class="fav" data-fav="${esc(b.id)}" aria-pressed="${S.isFav(b.id)}" aria-label="${S.isFav(b.id) ? 'إزالة من' : 'إضافة إلى'} المفضلة: ${esc(b.title)}">${I.heart}</button>`;

export const card = b => `<li class="card"><a href="${bookURL(b.id)}" data-book="${esc(b.id)}"><span class="cover">${coverSVG(b)}</span><strong>${esc(b.title)}</strong><span class="by">${esc(b.author)}</span></a><div class="under">${status(b)}${favBtn(b)}</div></li>`;

export function dueText(l) {
  const n = S.diffDays(S.today(), l.due);
  if (S.upcoming(l)) return `الاستلام ${S.fmt(l.start)}`;
  if (n < 0) return `مدة التأخير: ${days(-n)}`;
  if (n === 0) return 'يجب إرجاعه اليوم';
  return `المتبقي: ${days(n)}`;
}

/* ---------- النوافذ ---------- */
function dialog(html) {
  const d = document.createElement('dialog');
  d.innerHTML = html;
  document.body.append(d);
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  d.showModal();
  return d;
}
const side = b => `<div class="cover sm">${coverSVG(b)}</div>`;
const daysPick = b => { const def = b.pages > 800 ? 21 : 14; return `<fieldset><legend>المدة</legend><div class="pick">${[[7, 'أسبوع'], [14, 'أسبوعان'], [21, '3 أسابيع']].map(([v, t]) => `<label><input type="radio" name="days" value="${v}"${v === def ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`; };
const nameField = () => `<label class="field">اسمك<input name="name" id="f-name" autocomplete="name" maxlength="40" required value="${esc(S.myName())}"></label>`;

export function openReserve(id) {
  const b = S.book(id);
  if (!b) return;
  const wait = !S.free(id), t = S.today();
  const d = dialog(`<form novalidate>${side(b)}<div class="body"><h2>${wait ? 'الانضمام إلى قائمة الانتظار' : 'حجز الكتاب'}</h2><p class="muted">${esc(b.title)}، ${esc(b.author)}</p>
    ${nameField()}${wait ? '' : `<label class="field">يوم الاستلام<input type="date" name="start" id="f-start" min="${t}" max="${S.addDays(t, 30)}" value="${t}" required></label>`}${daysPick(b)}
    <p class="note" data-sum></p><p class="err" role="alert"></p>
    <div class="row"><button class="btn">${wait ? 'إضافة اسمي إلى القائمة' : 'تأكيد الحجز'}</button><button type="button" class="btn ghost" data-close>إلغاء</button></div></div></form>`);
  const f = $('form', d);
  const sum = () => {
    const n = +f.days.value;
    $('[data-sum]', d).textContent = wait ? `ترتيبك في القائمة: ${S.queue(id).length + 1}. عند إرجاع نسخة ووصول دورك، يُحجز الكتاب باسمك تلقائيًا.` : f.start.value ? `موعد الإرجاع: ${S.fmt(S.addDays(f.start.value, n))}` : '';
  };
  f.addEventListener('input', sum);
  sum();
  f.addEventListener('submit', e => {
    e.preventDefault();
    const data = { bookId: id, name: f.elements.name.value, days: +f.days.value, start: f.start?.value };
    if (data.start > S.addDays(t, 30)) { $('.err', d).textContent = 'الحجز المسبق متاح حتى 30 يومًا فقط.'; return; }
    const r = wait ? S.joinQueue(data) : S.reserve(data);
    if (r.error) { $('.err', d).textContent = r.error; return; }
    d.close();
    toast(wait ? `أُضيف اسمك إلى قائمة انتظار «${b.title}».` : `تم حجز «${b.title}». موعد الإرجاع: ${S.fmt(r.loan.due)}.`);
    dispatchEvent(new CustomEvent('stamped', { detail: r.loan?.id }));
  });
}

export function openReturn(id) {
  const l = S.loan(id), b = l && S.book(l.bookId);
  if (!b || l.returned) return;
  const cancel = S.upcoming(l);
  const d = dialog(`<form>${side(b)}<div class="body"><h2>${cancel ? 'إلغاء الحجز' : 'إرجاع الكتاب'}</h2><p class="muted">${esc(b.title)}، باسم ${esc(l.name)}</p>
    ${cancel ? '<p class="note">ستصبح النسخة متاحة لغيرك.</p>' : `<p class="note${S.isLate(l) ? ' late' : ''}">${dueText(l)}. الموعد ${S.fmt(l.due)}.</p>`}
    ${!cancel && l.mine ? `<fieldset><legend>ما تقييمك للكتاب؟ (اختياري)</legend><div class="stars">${[5, 4, 3, 2, 1].map(n => `<input type="radio" name="stars" id="st${n}" value="${n}"><label for="st${n}" aria-label="${n} من 5">${I.star}</label>`).join('')}</div></fieldset>` : ''}
    <div class="row"><button class="btn">${cancel ? 'تأكيد الإلغاء' : 'تأكيد الإرجاع'}</button><button type="button" class="btn ghost" data-close>تراجع</button></div></div></form>`);
  $('form', d).addEventListener('submit', e => {
    e.preventDefault();
    const { next } = S.giveBack(id, +(new FormData(e.target).get('stars') || 0));
    d.close();
    toast(`${cancel ? 'أُلغي حجز' : 'تم إرجاع'} «${b.title}».${next ? ` وحُجزت النسخة باسم ${next.name} من قائمة الانتظار.` : ''}`);
    dispatchEvent(new CustomEvent('stamped', { detail: id }));
  });
}

export function confirmBox(title, text, ok, run) {
  const d = dialog(`<form><div class="body"><h2>${esc(title)}</h2><p>${esc(text)}</p><div class="row"><button class="btn">${esc(ok)}</button><button type="button" class="btn ghost" data-close>إلغاء</button></div></div></form>`);
  $('form', d).addEventListener('submit', e => { e.preventDefault(); d.close(); run(); });
}

/* ---------- أزرار تعمل في جميع الصفحات ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-fav],[data-reserve],[data-return],[data-renew],[data-leave]');
  if (!el) return;
  const v = el.dataset;
  if (v.fav) { S.toggleFav(v.fav); $$('[data-fav]').find(x => x.dataset.fav === v.fav)?.focus(); }
  if (v.reserve) openReserve(v.reserve);
  if (v.return) openReturn(v.return);
  if (v.renew) { const l = S.renew(v.renew); if (l) toast(`تم تمديد الموعد إلى ${S.fmt(l.due)}.`); }
  if (v.leave) { S.leaveQueue(v.leave); toast('أُزيل الاسم من قائمة الانتظار.'); }
});

/* ---------- انتقال الغلاف بين الصفحة الرئيسية وصفحة الكتاب ---------- */
const coverOf = id => $$('a[data-book]').find(a => a.dataset.book === id)?.querySelector('.cover');
let clicked = null;
document.addEventListener('click', e => { const a = e.target.closest('a[data-book]'); if (a) clicked = $('.cover', a); }, true);
const idIn = url => { try { const u = new URL(url); return /\/book(\.html)?$/.test(u.pathname) ? u.searchParams.get('id') : null; } catch { return null; } };
addEventListener('pageswap', e => {
  if (!e.viewTransition || !clicked) return;
  const old = $('.big-book .cover');
  if (old) old.style.viewTransitionName = 'none';
  const el = clicked;
  clicked = null;
  el.style.viewTransitionName = 'the-cover';
  e.viewTransition.finished.then(() => { el.style.viewTransitionName = ''; if (old) old.style.viewTransitionName = ''; });
});
addEventListener('pagereveal', e => {
  const id = e.viewTransition && idIn(window.navigation?.activation?.from?.url ?? '');
  const el = id && !$('.big-book') && coverOf(id);
  if (!el) return;
  el.style.viewTransitionName = 'the-cover';
  e.viewTransition.finished.then(() => { el.style.viewTransitionName = ''; });
});
