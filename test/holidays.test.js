import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  holidaysInYear,
  holidayOn,
  isHoliday,
  isBusinessDay,
  addBusinessDays,
  businessDaysBetween,
  nextBusinessDay,
  prevBusinessDay,
  businessDaysInMonth,
  businessDaysInYear,
} from '../src/holidays.js';

test('2026: full list has 18 days (16 national + substitute + citizens)', () => {
  const list = holidaysInYear(2026);
  assert.equal(list.length, 18);
  assert.equal(list.filter((h) => h.type === 'national').length, 16);
  assert.equal(list.filter((h) => h.type === 'substitute').length, 1);
  assert.equal(list.filter((h) => h.type === 'citizens').length, 1);
  // sorted by date
  const dates = list.map((h) => h.date);
  assert.deepEqual(dates, [...dates].sort());
});

test('2026: Golden Week substitute lands on May 6 (May 3 is a Sunday)', () => {
  const h = holidayOn('2026-05-06');
  assert.equal(h.name, '振替休日');
  assert.equal(h.type, 'substitute');
  assert.equal(holidayOn('2026-05-03').name, '憲法記念日');
});

test('2026: Silver Week citizens holiday on Sep 22', () => {
  assert.equal(holidayOn('2026-09-21').name, '敬老の日');
  const h = holidayOn('2026-09-22');
  assert.equal(h.name, '国民の休日');
  assert.equal(h.type, 'citizens');
  assert.equal(holidayOn('2026-09-23').name, '秋分の日');
});

test('2026: Happy Monday holidays fall on the right Mondays', () => {
  assert.equal(holidayOn('2026-01-12').name, '成人の日');
  assert.equal(holidayOn('2026-07-20').name, '海の日');
  assert.equal(holidayOn('2026-10-12').name, 'スポーツの日');
});

test('2024: five substitute holidays (Feb 11, May 5, Aug 11, Sep 22, Nov 3 are Sundays)', () => {
  for (const d of ['2024-02-12', '2024-05-06', '2024-08-12', '2024-09-23', '2024-11-04']) {
    assert.equal(holidayOn(d)?.name, '振替休日', d);
  }
  assert.equal(holidaysInYear(2024).length, 21);
});

test('2025: substitute holidays on Feb 24, May 6, Nov 24', () => {
  for (const d of ['2025-02-24', '2025-05-06', '2025-11-24']) {
    assert.equal(holidayOn(d)?.name, '振替休日', d);
  }
  assert.equal(holidaysInYear(2025).length, 19);
});

test('equinox formulas: 2030 equinoxes are Mar 20 and Sep 23', () => {
  assert.equal(holidayOn('2030-03-20').name, '春分の日');
  assert.equal(holidayOn('2030-09-23').name, '秋分の日');
});

test('2021 Olympic rescheduling: Mountain Day on Aug 8, substitute Aug 9', () => {
  assert.equal(holidayOn('2021-07-22').name, '海の日');
  assert.equal(holidayOn('2021-07-23').name, 'スポーツの日');
  assert.equal(holidayOn('2021-08-08').name, '山の日');
  assert.equal(holidayOn('2021-08-09').name, '振替休日');
  assert.equal(holidayOn('2021-08-11'), null);
});

test('2020 Olympic rescheduling: Marine Day Jul 23, Sports Day Jul 24, Mountain Day Aug 10', () => {
  assert.equal(holidayOn('2020-07-23').name, '海の日');
  assert.equal(holidayOn('2020-07-24').name, 'スポーツの日');
  assert.equal(holidayOn('2020-08-10').name, '山の日');
});

test('ordinary days are not holidays', () => {
  assert.equal(holidayOn('2026-12-31'), null);
  assert.equal(isHoliday('2026-06-15'), false);
  assert.equal(isHoliday('2026-01-01'), true);
});

test('business day: weekday true, weekend and holiday false', () => {
  assert.equal(isBusinessDay('2026-09-24'), true); // Thursday
  assert.equal(isBusinessDay('2026-09-19'), false); // Saturday
  assert.equal(isBusinessDay('2026-09-20'), false); // Sunday
  assert.equal(isBusinessDay('2026-09-22'), false); // citizens' holiday
});

test('addBusinessDays skips the whole Silver Week 2026 block', () => {
  assert.equal(addBusinessDays('2026-09-18', 1), '2026-09-24');
  assert.equal(addBusinessDays('2026-09-24', -1), '2026-09-18');
  assert.equal(addBusinessDays('2026-09-18', 0), '2026-09-18');
  assert.equal(addBusinessDays('2026-09-18', 2), '2026-09-25');
});

test('next/prev business day', () => {
  assert.equal(nextBusinessDay('2026-09-18'), '2026-09-24');
  assert.equal(prevBusinessDay('2026-09-24'), '2026-09-18');
  assert.equal(nextBusinessDay('2026-01-09'), '2026-01-13'); // weekend + Coming of Age Day
});

test('businessDaysBetween counts (from, to] and flips sign', () => {
  assert.equal(businessDaysBetween('2026-09-18', '2026-09-25'), 2);
  assert.equal(businessDaysBetween('2026-09-25', '2026-09-18'), -2);
  assert.equal(businessDaysBetween('2026-09-18', '2026-09-18'), 0);
});

test('businessDaysInMonth: September 2026 has 19 business days', () => {
  assert.equal(businessDaysInMonth(2026, 9), 19);
});

test('businessDaysInYear is the sum of the months', () => {
  let sum = 0;
  for (let m = 1; m <= 12; m++) sum += businessDaysInMonth(2026, m);
  assert.equal(businessDaysInYear(2026), sum);
  assert.ok(sum > 240 && sum < 250);
});

test('out-of-range years and invalid dates throw', () => {
  assert.throws(() => holidaysInYear(2019), RangeError);
  assert.throws(() => holidaysInYear(2100), RangeError);
  assert.throws(() => isHoliday('2026-02-30'), TypeError);
  assert.throws(() => isHoliday('15/09/2026'), TypeError);
});
