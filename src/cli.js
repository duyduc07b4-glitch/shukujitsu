#!/usr/bin/env node
// shukujitsu CLI — Japanese holidays & business days from the terminal.
import {
  holidaysInYear,
  holidayOn,
  isHoliday,
  isBusinessDay,
  addBusinessDays,
  businessDaysBetween,
  businessDaysInMonth,
  businessDaysInYear,
} from './holidays.js';

const USAGE = `shukujitsu — Japanese national holidays & business days (computed from the legal rules)

Usage:
  shukujitsu list <year> [--json]           all holidays of a year
  shukujitsu check <YYYY-MM-DD> [--json]    is it a holiday / business day?
  shukujitsu add <YYYY-MM-DD> <n>           move n business days from a date
  shukujitsu count <from> <to>              business days in (from, to]
  shukujitsu month <year> <month>           business days in a month
  shukujitsu year <year>                    business days in a year

Options:
  --json    machine-readable output
  -h        show this help

Years 2020–2099 are supported.`;

function fail(message) {
  console.error(`error: ${message}`);
  console.error('Run `shukujitsu -h` for usage.');
  process.exit(2);
}

function main(argv) {
  const json = argv.includes('--json');
  const args = argv.filter((a) => a !== '--json');
  const [cmd, a, b] = args;

  if (!cmd || cmd === '-h' || cmd === '--help') {
    console.log(USAGE);
    return;
  }

  try {
    switch (cmd) {
      case 'list': {
        const year = Number(a);
        if (!Number.isInteger(year)) fail(`invalid year: ${a}`);
        const list = holidaysInYear(year);
        if (json) {
          console.log(JSON.stringify(list, null, 2));
        } else {
          for (const h of list) console.log(`${h.date}  ${h.name} (${h.nameEn})`);
          console.log(`\n${list.length} holidays in ${year}`);
        }
        return;
      }
      case 'check': {
        if (!a) fail('missing date');
        const h = holidayOn(a);
        const result = {
          date: a,
          holiday: isHoliday(a),
          name: h ? h.name : null,
          nameEn: h ? h.nameEn : null,
          businessDay: isBusinessDay(a),
        };
        if (json) {
          console.log(JSON.stringify(result, null, 2));
        } else if (h) {
          console.log(`${a}: ${h.name} (${h.nameEn}) — not a business day`);
        } else {
          console.log(`${a}: ${result.businessDay ? 'business day' : 'weekend (not a business day)'}`);
        }
        return;
      }
      case 'add': {
        if (!a || b === undefined) fail('usage: shukujitsu add <YYYY-MM-DD> <n>');
        const n = Number(b);
        if (!Number.isInteger(n)) fail(`invalid count: ${b}`);
        const result = addBusinessDays(a, n);
        if (json) console.log(JSON.stringify({ from: a, n, result }, null, 2));
        else console.log(result);
        return;
      }
      case 'count': {
        if (!a || !b) fail('usage: shukujitsu count <from> <to>');
        const n = businessDaysBetween(a, b);
        if (json) console.log(JSON.stringify({ from: a, to: b, businessDays: n }, null, 2));
        else console.log(n);
        return;
      }
      case 'month': {
        const year = Number(a);
        const month = Number(b);
        if (!Number.isInteger(year) || !Number.isInteger(month)) fail('usage: shukujitsu month <year> <month>');
        const n = businessDaysInMonth(year, month);
        if (json) console.log(JSON.stringify({ year, month, businessDays: n }, null, 2));
        else console.log(n);
        return;
      }
      case 'year': {
        const year = Number(a);
        if (!Number.isInteger(year)) fail('usage: shukujitsu year <year>');
        const n = businessDaysInYear(year);
        if (json) console.log(JSON.stringify({ year, businessDays: n }, null, 2));
        else console.log(n);
        return;
      }
      default:
        fail(`unknown command: ${cmd}`);
    }
  } catch (err) {
    fail(err.message);
  }
}

main(process.argv.slice(2));
