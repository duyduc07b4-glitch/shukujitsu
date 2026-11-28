// shukujitsu — Japanese national holidays computed from the legal rules,
// plus business-day arithmetic. Zero dependencies.
//
// Rules implemented (国民の祝日に関する法律):
//   - fixed-date holidays and "Happy Monday" holidays
//   - vernal / autumnal equinox days via the standard approximation
//     formulas (valid 1980–2099; this package supports 2020–2099)
//   - 振替休日 (substitute holiday): when a holiday falls on a Sunday,
//     the next day that is not already a holiday becomes a holiday
//   - 国民の休日 (citizens' holiday): a weekday sandwiched between two
//     holidays becomes a holiday
//   - the one-off 2020 / 2021 Olympic rescheduling of 海の日,
//     スポーツの日 and 山の日
//
// Dates are plain 'YYYY-MM-DD' strings everywhere; no Date objects and
// no time zones leak into the API.

const MIN_YEAR = 2020;
const MAX_YEAR = 2099;

const pad2 = (n) => String(n).padStart(2, '0');
const key = (y, m, d) => `${y}-${pad2(m)}-${pad2(d)}`;

function parseDate(str) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str));
  if (!m) throw new TypeError(`invalid date (expected YYYY-MM-DD): ${str}`);
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (key(y, mo, d) !== toKey(fromParts(y, mo, d))) {
    throw new TypeError(`invalid calendar date: ${str}`);
  }
  return { y, m: mo, d };
}

function fromParts(y, m, d) {
  return new Date(Date.UTC(y, m - 1, d));
}

function toKey(date) {
  return key(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

function addDays(dateStr, n) {
  const { y, m, d } = parseDate(dateStr);
  const dt = fromParts(y, m, d);
  dt.setUTCDate(dt.getUTCDate() + n);
  return toKey(dt);
}

function weekday(dateStr) {
  const { y, m, d } = parseDate(dateStr);
  return fromParts(y, m, d).getUTCDay(); // 0 = Sunday … 6 = Saturday
}

function nthWeekdayOfMonth(y, m, wd, n) {
  const first = fromParts(y, m, 1).getUTCDay();
  const day = 1 + ((wd - first + 7) % 7) + (n - 1) * 7;
  return key(y, m, day);
}

// Standard approximation formulas for the equinox days (1980–2099).
function vernalEquinoxDay(y) {
  return Math.floor(20.8431 + 0.242194 * (y - 1980)) - Math.floor((y - 1980) / 4);
}
function autumnalEquinoxDay(y) {
  return Math.floor(23.2488 + 0.242194 * (y - 1980)) - Math.floor((y - 1980) / 4);
}

const N = (name, nameEn) => ({ name, nameEn });

// The 祝日 themselves, before substitute / citizens' holidays.
function baseHolidays(year) {
  const map = new Map();
  const put = (dateStr, name, nameEn) => map.set(dateStr, N(name, nameEn));

  put(key(year, 1, 1), '元日', "New Year's Day");
  put(nthWeekdayOfMonth(year, 1, 1, 2), '成人の日', 'Coming of Age Day');
  put(key(year, 2, 11), '建国記念の日', 'Foundation Day');
  put(key(year, 2, 23), '天皇誕生日', "Emperor's Birthday");
  put(key(year, 3, vernalEquinoxDay(year)), '春分の日', 'Vernal Equinox Day');
  put(key(year, 4, 29), '昭和の日', 'Showa Day');
  put(key(year, 5, 3), '憲法記念日', 'Constitution Memorial Day');
  put(key(year, 5, 4), 'みどりの日', 'Greenery Day');
  put(key(year, 5, 5), 'こどもの日', "Children's Day");
  put(nthWeekdayOfMonth(year, 7, 1, 3), '海の日', 'Marine Day');
  put(key(year, 8, 11), '山の日', 'Mountain Day');
  put(nthWeekdayOfMonth(year, 9, 1, 3), '敬老の日', 'Respect for the Aged Day');
  put(key(year, 9, autumnalEquinoxDay(year)), '秋分の日', 'Autumnal Equinox Day');
  put(nthWeekdayOfMonth(year, 10, 1, 2), 'スポーツの日', 'Sports Day');
  put(key(year, 11, 3), '文化の日', 'Culture Day');
  put(key(year, 11, 23), '勤労感謝の日', 'Labor Thanksgiving Day');

  // One-off statutory rescheduling for the Tokyo Olympic Games.
  if (year === 2020) {
    map.delete(nthWeekdayOfMonth(2020, 7, 1, 3));
    map.set('2020-07-23', N('海の日', 'Marine Day'));
    map.delete(nthWeekdayOfMonth(2020, 10, 1, 2));
    map.set('2020-07-24', N('スポーツの日', 'Sports Day'));
    map.delete('2020-08-11');
    map.set('2020-08-10', N('山の日', 'Mountain Day'));
  }
  if (year === 2021) {
    map.delete(nthWeekdayOfMonth(2021, 7, 1, 3));
    map.set('2021-07-22', N('海の日', 'Marine Day'));
    map.delete(nthWeekdayOfMonth(2021, 10, 1, 2));
    map.set('2021-07-23', N('スポーツの日', 'Sports Day'));
    map.delete('2021-08-11');
    map.set('2021-08-08', N('山の日', 'Mountain Day'));
  }
  return map;
}

const cache = new Map();

/**
 * All holidays of a year, sorted by date.
 * @param {number} year 2020–2099
 * @returns {Array<{date: string, name: string, nameEn: string,
 *   type: 'national' | 'substitute' | 'citizens'}>}
 */
export function holidaysInYear(year) {
  if (!Number.isInteger(year) || year < MIN_YEAR || year > MAX_YEAR) {
    throw new RangeError(`year must be an integer in ${MIN_YEAR}–${MAX_YEAR}: ${year}`);
  }
  if (cache.has(year)) return cache.get(year);

  const all = new Map();
  for (const [dateStr, info] of baseHolidays(year)) {
    all.set(dateStr, { date: dateStr, ...info, type: 'national' });
  }

  // 国民の休日: a weekday (Mon–Fri) that is not a holiday itself but whose
  // previous and next days are both holidays.
  for (let m = 1; m <= 12; m++) {
    const daysInMonth = fromParts(year, m + 1, 0).getUTCDate();
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = key(year, m, d);
      if (all.has(dateStr)) continue;
      const wd = weekday(dateStr);
      if (wd === 0 || wd === 6) continue;
      if (all.has(addDays(dateStr, -1)) && all.has(addDays(dateStr, 1))) {
        all.set(dateStr, { date: dateStr, ...N('国民の休日', "Citizens' Holiday"), type: 'citizens' });
      }
    }
  }

  // 振替休日: a holiday on Sunday moves to the next day that is not
  // already a holiday (skipping over consecutive holidays).
  const sundays = [...baseHolidays(year).keys()]
    .filter((dateStr) => weekday(dateStr) === 0)
    .sort();
  for (const sunday of sundays) {
    let candidate = addDays(sunday, 1);
    while (all.has(candidate)) candidate = addDays(candidate, 1);
    all.set(candidate, { date: candidate, ...N('振替休日', 'Substitute Holiday'), type: 'substitute' });
  }

  const list = [...all.values()].sort((a, b) => (a.date < b.date ? -1 : 1));
  cache.set(year, list);
  return list;
}

/** The holiday on a date, or null. */
export function holidayOn(dateStr) {
  const { y } = parseDate(dateStr);
  return holidaysInYear(y).find((h) => h.date === dateStr) ?? null;
}

/** True when the date is a Japanese national holiday. */
export function isHoliday(dateStr) {
  return holidayOn(dateStr) !== null;
}

/** True on Mon–Fri that are not holidays. */
export function isBusinessDay(dateStr) {
  const wd = weekday(dateStr);
  return wd !== 0 && wd !== 6 && !isHoliday(dateStr);
}

/**
 * Move n business days from a date (negative n moves backwards).
 * The start date itself is never counted.
 */
export function addBusinessDays(dateStr, n) {
  if (!Number.isInteger(n)) throw new TypeError(`n must be an integer: ${n}`);
  parseDate(dateStr);
  let cur = dateStr;
  const step = n >= 0 ? 1 : -1;
  let remaining = Math.abs(n);
  while (remaining > 0) {
    cur = addDays(cur, step);
    if (isBusinessDay(cur)) remaining--;
  }
  return cur;
}

/** Number of business days in (from, to] — sign flips when to < from. */
export function businessDaysBetween(fromStr, toStr) {
  parseDate(fromStr);
  parseDate(toStr);
  if (fromStr === toStr) return 0;
  if (toStr < fromStr) return -businessDaysBetween(toStr, fromStr);
  let count = 0;
  let cur = fromStr;
  while (cur < toStr) {
    cur = addDays(cur, 1);
    if (isBusinessDay(cur)) count++;
  }
  return count;
}

/** The next business day strictly after the date. */
export function nextBusinessDay(dateStr) {
  return addBusinessDays(dateStr, 1);
}

/** The previous business day strictly before the date. */
export function prevBusinessDay(dateStr) {
  return addBusinessDays(dateStr, -1);
}

/** Number of business days in a calendar month. */
export function businessDaysInMonth(year, month) {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError(`month must be 1–12: ${month}`);
  }
  const daysInMonth = fromParts(year, month + 1, 0).getUTCDate();
  let count = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    if (isBusinessDay(key(year, month, d))) count++;
  }
  return count;
}

/** Number of business days in a calendar year. */
export function businessDaysInYear(year) {
  let count = 0;
  for (let m = 1; m <= 12; m++) count += businessDaysInMonth(year, m);
  return count;
}
