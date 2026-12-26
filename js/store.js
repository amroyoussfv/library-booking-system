// قوانين المكتبة وبياناتها. كل شيء محفوظ في متصفح الزائر (localStorage).
import { BOOKS } from './data.js';

const KEY = 'raff-library-v1';
export const MAX_ACTIVE = 5, MAX_RENEW = 2, RENEW_DAYS = 7;

/* ---------- التواريخ (YYYY-MM-DD بتوقيت الجهاز) ---------- */
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => iso(new Date());
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
export const fmt = s => parse(s).toLocaleDateString('ar-JO-u-nu-latn-ca-gregory', { day: 'numeric', month: 'long' });

/* ---------- الحالة ---------- */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// إعارات تجريبية لعرض النظام في حالة عمل منذ الزيارة الأولى
function seed() {
  const t = today();
  const past = (bookId, name, from, len, back) => ({ id: uid(), bookId, name, mine: false, start: addDays(t, from), due: addDays(t, from + len), returned: back == null ? null : addDays(t, back), renewals: 0 });
  return {
    loans: [
      past('crime', 'دانا', -45, 21, -26), past('nights', 'ليان', -40, 14, -27), past('sun', 'عمر', -33, 7, -28),
      past('solitude', 'سارة', -30, 21, -11), past('prophet', 'يزن', -25, 14, -14), past('hayy', 'كريم', -22, 14, -9),
      past('kalila', 'ليان', -20, 14, -8), past('prince', 'رامي', -18, 7, -12),
      past('crime', 'كريم', -17, 14), past('canon', 'عمر', -12, 21), past('ghufran', 'يزن', -9, 21),
      past('season', 'رامي', -6, 7), past('optics', 'هدى', -5, 14), past('nights', 'سارة', -3, 14), past('dove', 'دانا', -2, 14),
    ],
    queue: [{ id: uid(), bookId: 'optics', name: 'ليان', mine: false, days: 14 }],
    favs: [], ratings: {}, name: '', added: [], removed: [], copies: {},
  };
}

let state;
function load() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { /* تخزين مقفل أو تالف */ }
  if (saved && Array.isArray(saved.loans)) state = saved;
  else if (!state) { state = seed(); save(); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* نتابع باستخدام الذاكرة */ } }

const subs = new Set();
const notify = () => subs.forEach(f => f());
const commit = () => { save(); notify(); };
export const subscribe = f => { subs.add(f); };
load();
// تحديث فوري عند التغيير في تبويب آخر أو العودة بزر الرجوع
addEventListener('storage', e => { if (e.key === KEY || e.key === null) { load(); notify(); } });
addEventListener('pageshow', e => { if (e.persisted) { load(); notify(); } });

/* ---------- قراءة ---------- */
export const books = () => [...BOOKS, ...state.added].filter(b => !state.removed.includes(b.id)).map(b => ({ ...b, copies: state.copies[b.id] ?? b.copies }));
// يبقى اسم الكتاب المحذوف في السجل القديم
const all = id => [...BOOKS, ...state.added].find(b => b.id === id);
export const book = id => books().find(b => b.id === id);
export const titleOf = id => all(id)?.title ?? 'كتاب محذوف';
export const loans = () => state.loans;
export const loan = id => state.loans.find(l => l.id === id);
export const active = () => state.loans.filter(l => !l.returned);
export const queue = id => state.queue.filter(q => !id || q.bookId === id);
export const free = id => Math.max(0, (book(id)?.copies ?? 0) - active().filter(l => l.bookId === id).length);
export const myLoan = id => active().find(l => l.mine && l.bookId === id);
export const myActive = () => active().filter(l => l.mine);
export const myQueue = id => state.queue.find(q => q.mine && q.bookId === id);
export const myName = () => state.name;
export const isFav = id => state.favs.includes(id);
export const favs = () => state.favs.map(book).filter(Boolean);
export const rating = id => state.ratings[id] || 0;
export const isLate = l => !l.returned && l.due < today();
export const upcoming = l => !l.returned && l.start > today();

/* ---------- الحجز والإرجاع ---------- */
export function reserve({ bookId, name, start, days }) {
  name = name.trim();
  if (!name) return { error: 'يُرجى كتابة الاسم لإتمام الحجز.' };
  if (!start || start < today()) return { error: 'يُرجى اختيار يوم استلام يبدأ من اليوم أو بعده.' };
  if (myLoan(bookId)) return { error: 'هذا الكتاب محجوز باسمك من قبل.' };
  if (myActive().length >= MAX_ACTIVE) return { error: `بلغت الحد الأعلى: ${MAX_ACTIVE} كتب. يُرجى إرجاع كتاب قبل حجز غيره.` };
  if (!free(bookId)) return { error: 'حُجزت آخر نسخة. أغلق النافذة وانضم إلى قائمة الانتظار.' };
  const l = { id: uid(), bookId, name, mine: true, start, due: addDays(start, days), returned: null, renewals: 0 };
  state.name = name;
  state.loans.push(l);
  state.queue = state.queue.filter(q => !(q.mine && q.bookId === bookId));
  commit();
  return { loan: l };
}

export function joinQueue({ bookId, name, days }) {
  name = name.trim();
  if (!name) return { error: 'يُرجى كتابة الاسم لإضافتك إلى القائمة.' };
  if (myQueue(bookId) || myLoan(bookId)) return { error: 'اسمك موجود من قبل.' };
  state.name = name;
  state.queue.push({ id: uid(), bookId, name, mine: true, days });
  serveQueue(bookId);
  commit();
  return {};
}
export function leaveQueue(id) { state.queue = state.queue.filter(q => q.id !== id); commit(); }

// تُحجز النسخة المُعادة تلقائيًا لأول شخص في قائمة الانتظار
function serveQueue(bookId) {
  let first = null;
  while (free(bookId) > 0) {
    const i = state.queue.findIndex(q => q.bookId === bookId);
    if (i < 0) break;
    const [q] = state.queue.splice(i, 1);
    first ??= q;
    state.loans.push({ id: uid(), bookId, name: q.name, mine: q.mine, start: today(), due: addDays(today(), q.days), returned: null, renewals: 0 });
  }
  return first;
}

export function giveBack(id, stars) {
  const l = loan(id);
  if (!l || l.returned) return {};
  if (upcoming(l)) state.loans = state.loans.filter(x => x !== l); // إلغاء قبل الاستلام
  else l.returned = today();
  if (stars) state.ratings[l.bookId] = stars;
  const next = serveQueue(l.bookId);
  commit();
  return { next };
}

// يعيد سبب المنع، أو نصًا فارغًا إذا كان التمديد مسموحًا
export function renewBlock(l) {
  if (upcoming(l)) return 'التمديد متاح بعد الاستلام';
  if (isLate(l)) return 'الكتاب متأخر ولا يمكن تمديده';
  if (l.renewals >= MAX_RENEW) return 'تم التمديد مرتين، وهو الحد الأعلى';
  if (queue(l.bookId).length) return 'لا يمكن التمديد لوجود قائمة انتظار';
  return '';
}
export function renew(id) {
  const l = loan(id);
  if (!l || renewBlock(l)) return null;
  l.due = addDays(l.due, RENEW_DAYS);
  l.renewals++;
  commit();
  return l;
}

/* ---------- المفضلة والإدارة ---------- */
export function toggleFav(id) { state.favs = isFav(id) ? state.favs.filter(x => x !== id) : [...state.favs, id]; commit(); }
export function addBook(b) { const id = 'b-' + uid(); state.added.push({ ...b, id }); commit(); return id; }
export function setCopies(id, n) {
  if (n < Math.max(1, active().filter(l => l.bookId === id).length)) return false;
  state.copies[id] = n;
  serveQueue(id);
  commit();
  return true;
}
export function removeBook(id) {
  if (active().some(l => l.bookId === id)) return false;
  state.removed.push(id);
  state.queue = state.queue.filter(q => q.bookId !== id);
  state.favs = state.favs.filter(x => x !== id);
  commit();
  return true;
}
export function reset() { state = seed(); commit(); }
