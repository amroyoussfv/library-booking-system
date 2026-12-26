import * as S from './store.js';
import { $, chrome, card, coverSVG, esc, dueText, bookURL, count } from './ui.js';

chrome('loans');

const link = b => `<a href="${bookURL(b.id)}" data-book="${esc(b.id)}"><span class="cover">${coverSVG(b)}</span></a>`;

function loanItem(l) {
  const b = S.book(l.bookId), late = S.isLate(l), up = S.upcoming(l), block = S.renewBlock(l);
  const total = Math.max(1, S.diffDays(l.start, l.due)), used = Math.min(100, Math.max(0, S.diffDays(l.start, S.today()) / total * 100));
  return `<li class="loan">${link(b)}<div><h3><a href="${bookURL(b.id)}">${esc(b.title)}</a></h3><p class="by">${esc(b.author)}</p>
    <p class="left${late ? ' late' : ''}">${dueText(l)}</p><p class="small">موعد الإرجاع ${S.fmt(l.due)}</p><div class="bar"><i class="${late ? 'late' : ''}" style="width:${late ? 100 : used}%"></i></div>
    <div class="row"><button class="btn mini" data-return="${l.id}">${up ? 'إلغاء الحجز' : 'إرجاع'}</button>${up ? '' : `<button class="btn ghost mini" data-renew="${l.id}"${block ? ' disabled' : ''}>تمديد أسبوع</button>`}${block && !up ? `<span class="small muted">${block}</span>` : ''}</div></div></li>`;
}

function draw() {
  const act = S.myActive().sort((a, b) => a.due.localeCompare(b.due));
  const wait = S.queue().filter(q => q.mine), fav = S.favs();
  const past = S.loans().filter(l => l.mine && l.returned).sort((a, b) => b.returned.localeCompare(a.returned));
  $('#sub').textContent = act.length ? `لديك ${count(act.length, 'كتاب', 'كتابان', 'كتب', 'كتابًا')} من أصل ${S.MAX_ACTIVE} مسموحة.` : 'تجد هنا كل كتاب حجزته وموعد إرجاعه.';
  $('#main').innerHTML = `
    <section><h2>الكتب المحجوزة</h2>${act.length ? `<ul class="loans">${act.map(loanItem).join('')}</ul>` : '<div class="empty"><h3>لم تحجز أي كتاب بعد</h3><p>اختر كتابًا من الرف واحجزه بضغطة واحدة.</p><a class="btn" href="index.html">تصفّح الكتب</a></div>'}</section>
    ${wait.length ? `<section><h2>قائمة الانتظار</h2><ul class="loans">${wait.map(q => { const b = S.book(q.bookId); return `<li class="loan">${link(b)}<div><h3>${esc(b.title)}</h3><p class="left">ترتيبك في القائمة: ${S.queue(b.id).indexOf(q) + 1}</p><button class="btn ghost mini" data-leave="${q.id}">الخروج من القائمة</button></div></li>`; }).join('')}</ul></section>` : ''}
    ${fav.length ? `<section><h2 style="margin-bottom:22px">المفضلة</h2><ul class="grid">${fav.map(card).join('')}</ul></section>` : ''}
    ${past.length ? `<section><h2>كتب أعدتها</h2><div class="table"><table><thead><tr><th>الكتاب</th><th>تاريخ الاستلام</th><th>تاريخ الإرجاع</th><th>تقييمك</th></tr></thead><tbody>${past.map(l => `<tr><td><a href="${bookURL(l.bookId)}">${esc(S.titleOf(l.bookId))}</a></td><td data-l="الاستلام">${S.fmt(l.start)}</td><td data-l="الإرجاع">${S.fmt(l.returned)}</td><td data-l="تقييمك">${S.rating(l.bookId) ? `${S.rating(l.bookId)} من 5` : 'بدون'}</td></tr>`).join('')}</tbody></table></div></section>` : ''}`;
}
S.subscribe(draw);
draw();
