import * as S from './store.js';
import { $, chrome, card, coverSVG, esc, status, favBtn, dueText, days, copies, I } from './ui.js';

chrome('book');
const id = new URLSearchParams(location.search).get('id');
const main = $('#main');
let fresh = null; // آخر حركة: ختمها بينزل على البطاقة

function panel(b) {
  const l = S.myLoan(id), wait = S.myQueue(id), n = S.free(id);
  let title, text, buttons;
  if (l) {
    const block = S.renewBlock(l), up = S.upcoming(l);
    title = up ? 'محجوز باسمك' : 'الكتاب معك';
    text = `${dueText(l)}. موعد الإرجاع ${S.fmt(l.due)}.`;
    buttons = `<button class="btn" data-return="${l.id}">${up ? 'ألغِ الحجز' : 'رجّع الكتاب'}</button>${up ? '' : `<button class="btn ghost" data-renew="${l.id}"${block ? ' disabled' : ''}>مدّد أسبوع</button>`}${block && !up ? `<span class="small muted">${block}</span>` : ''}`;
  } else if (n) {
    title = n === b.copies ? 'موجود على الرف' : `باقي ${copies(n)} من ${b.copies}`;
    text = `رف ${esc(b.shelf)}. احجزه وخذه اليوم أو باليوم اللي بيناسبك.`;
    buttons = `<button class="btn" data-reserve="${esc(id)}">احجز الكتاب</button>`;
  } else {
    const next = S.active().filter(x => x.bookId === id).map(x => x.due).sort()[0];
    const q = S.queue(id);
    title = 'كل النسخ محجوزة';
    text = `${next < S.today() ? 'أقرب نسخة متأخرة عن موعدها' : `أقرب نسخة بترجع ${S.fmt(next)}`}.${q.length ? ` بالانتظار: ${q.length}.` : ''}`;
    buttons = wait ? `<span class="tag mine">دورك رقم ${q.indexOf(wait) + 1}</span><button class="btn ghost" data-leave="${wait.id}">اطلع من الدور</button>` : `<button class="btn" data-reserve="${esc(id)}">انضم لقائمة الانتظار</button>`;
  }
  return `<div class="panel" aria-live="polite"><div class="top-line"><div><p class="big">${title}</p><p>${text}</p></div>${favBtn(b)}</div><div class="row">${buttons}</div></div>`;
}

function slip() {
  const rows = S.loans().filter(l => l.bookId === id).sort((a, b) => b.start.localeCompare(a.start) || (b.mine - a.mine)).slice(0, 6);
  const blank = Math.max(0, 4 - rows.length);
  return `<aside class="slip"><h2>بطاقة الاستعارة</h2><p>مين أخذ هذا الكتاب، وإيمتى لازم يرجع</p><table><thead><tr><th>الاسم</th><th>الموعد</th><th>الحالة</th></tr></thead><tbody>${rows.map((l, i) => {
    const isNew = l.id === fresh ? ' new' : '', r = `--r:${[-3, 2, -1.5, 3, -2, 1][i]}deg`;
    const st = l.returned ? 'رجع' : S.isLate(l) ? 'متأخر' : S.upcoming(l) ? 'محجوز' : 'معه';
    return `<tr><td>${esc(l.name)}${l.mine ? ' (أنت)' : ''}</td><td><span class="stamp${isNew}" style="${r}">${S.fmt(l.due)}</span></td><td><span class="stamp${l.returned ? isNew : ' red' + isNew}" style="${r}">${st}</span></td></tr>`;
  }).join('')}${'<tr><td></td><td></td><td></td></tr>'.repeat(blank)}</tbody></table></aside>`;
}

function draw() {
  const b = S.book(id);
  if (!b) {
    document.title = 'الكتاب مش موجود | رفّ';
    main.innerHTML = '<div class="empty band"><h3>هذا الكتاب مش على الرف</h3><p>يمكن انحذف، أو الرابط ناقص.</p><a class="btn" href="index.html">ارجع لكل الكتب</a></div>';
    return;
  }
  document.title = `${b.title} | رفّ`;
  const [bg, fg] = b.c, r = S.rating(id);
  const others = S.books().filter(x => x.id !== id);
  const like = [...others.filter(x => x.author === b.author), ...others.filter(x => x.author !== b.author && x.cat === b.cat), ...others.filter(x => x.author !== b.author && x.cat !== b.cat)].slice(0, 5);
  const fact = (k, v) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`;
  main.innerHTML = `<div class="stage band" style="--bg:${bg};--fg:${fg}"><div class="in-w">
      <div class="big-book"><div class="box"><span class="leaves"></span><div class="cover">${coverSVG(b)}</div></div></div>
      <div><a class="back-link" href="index.html">كل الكتب</a><h1>${esc(b.title)}</h1><p class="author">${esc(b.author)}</p>${panel(b)}</div></div></div>
    <div class="band"><div class="in-w two"><div class="about"><h2>عن الكتاب</h2>${b.desc.split('\n').filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('')}${b.why ? `<p class="why">${esc(b.why)}</p>` : ''}
      <dl class="facts">${fact('القسم', b.cat)}${fact('سنة الكتابة أو النشر', b.year || 'غير معروفة')}${fact('عدد الصفحات', `حوالي ${b.pages}`)}${fact('اللغة', b.lang)}${fact('مكانه', `رف ${b.shelf}`)}${fact('النسخ عنا', b.copies)}${r ? fact('تقييمك', `${r} من 5`) : ''}</dl></div>${slip()}</div></div>
    <div class="band" style="padding-top:0"><div class="in-w"><h2 style="margin-bottom:22px">ممكن يعجبك كمان</h2><ul class="grid">${like.map(card).join('')}</ul></div></div>`;
}

addEventListener('stamped', e => { fresh = e.detail; draw(); fresh = null; $('.panel .btn')?.focus({ preventScroll: true }); });
S.subscribe(draw);
draw();
