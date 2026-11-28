# shukujitsu

**Japanese national holidays, computed from the law — not copied from a data table.**
Plus the business-day arithmetic every Japan-facing app ends up rewriting:
`isBusinessDay`, add/count working days, next/previous business day.

![node](https://img.shields.io/badge/node-%3E%3D18-green)
![dependencies](https://img.shields.io/badge/dependencies-0-blue)
![license](https://img.shields.io/badge/license-MIT-blue)

## The problem

Most holiday libraries ship a **static table** of dates. Tables go stale: they
cover a fixed range of years, they miss years the Cabinet Office hasn't
published yet, and someone has to keep updating them forever.

Japan's holidays are not arbitrary, though — they are **defined by law**
（国民の祝日に関する法律）: fixed dates, "Happy Monday" rules, equinox
formulas, substitute holidays （振替休日） and citizens' holidays （国民の休日）.
shukujitsu implements those rules directly, so it is correct for **every year
from 2020 to 2099** with zero embedded data — including years that have not
been officially announced yet.

## Features

- 📅 Full holiday list for any year 2020–2099, with Japanese and English names
- 🔁 振替休日 (substitute holidays), including chains over consecutive holidays
- 🌉 国民の休日 (citizens' holidays), e.g. Silver Week 2026-09-22
- 🏢 Business-day math: `isBusinessDay`, `addBusinessDays`,
  `businessDaysBetween`, `nextBusinessDay`, `businessDaysInMonth/Year`
- 🏅 The one-off 2020/2021 Olympic rescheduling is modeled
- 📦 Zero dependencies, plain `YYYY-MM-DD` strings, no time-zone surprises
- 🖥️ CLI and library in one package

## Quick start

```bash
# no install needed
npx shukujitsu list 2026
npx shukujitsu check 2026-09-22
# 2026-09-22: 国民の休日 (Citizens' Holiday) — not a business day

npx shukujitsu add 2026-09-18 1     # → 2026-09-24 (skips Silver Week)
npx shukujitsu count 2026-09-01 2026-09-30   # → 19
```

```js
import { holidaysInYear, isBusinessDay, addBusinessDays } from 'shukujitsu';

holidaysInYear(2026).length;        // 18
isBusinessDay('2026-09-22');        // false — 国民の休日
addBusinessDays('2026-09-18', 1);   // '2026-09-24'
```

## CLI

| Command | Description |
|---|---|
| `shukujitsu list <year>` | Print every holiday of the year |
| `shukujitsu check <YYYY-MM-DD>` | Holiday? Business day? |
| `shukujitsu add <date> <n>` | Move n business days from a date (n may be negative) |
| `shukujitsu count <from> <to>` | Business days in (from, to] |
| `shukujitsu month <year> <month>` | Business days in a month |
| `shukujitsu year <year>` | Business days in a year |

Add `--json` to any command for machine-readable output.

## API

| Function | Returns |
|---|---|
| `holidaysInYear(year)` | `[{ date, name, nameEn, type }]` sorted by date; `type` is `national`, `substitute` or `citizens` |
| `holidayOn(date)` | the holiday object, or `null` |
| `isHoliday(date)` | boolean |
| `isBusinessDay(date)` | Mon–Fri and not a holiday |
| `addBusinessDays(date, n)` | date string n business days away (start date not counted) |
| `businessDaysBetween(from, to)` | signed count over (from, to] |
| `nextBusinessDay(date)` / `prevBusinessDay(date)` | date string |
| `businessDaysInMonth(year, month)` / `businessDaysInYear(year)` | number |

All dates are `'YYYY-MM-DD'` strings. Invalid dates throw `TypeError`;
out-of-range years throw `RangeError`.

## How it works

- Fixed dates （元日 1/1, 建国記念の日 2/11, …) and Happy Mondays
  （成人の日 = 2nd Monday of January, …)
- Equinox days from the standard approximation formulas
  (e.g. vernal: `floor(20.8431 + 0.242194·(Y−1980)) − floor((Y−1980)/4)`)
- 国民の休日： a weekday whose previous and next days are both holidays
- 振替休日： a holiday on Sunday moves to the next day that is not already
  a holiday — so Golden Week 2026 gets Wednesday May 6, because May 4 and
  May 5 are already holidays

## How it differs from data-table libraries

| | shukujitsu | table-based libraries |
|---|---|---|
| Data freshness | computed — never stale | stale after the last embedded year |
| Future years | any year up to 2099 | only pre-published years |
| Business-day math | built in | usually a separate concern |
| Dependencies | 0 | varies |

## Limitations

- Supported range: **2020–2099**. Earlier eras have different rules
  (e.g. the Emperor's Birthday was Dec 23 until 2018, none in 2019) and are
  rejected with a `RangeError` rather than answered wrongly.
- One-off imperial-transition holidays of 2019 are out of scope; the
  2020/2021 Olympic moves **are** included.
- Equinox days use the standard approximation formulas, exact for
  1980–2099.
- Saturdays that are holidays never generate a substitute holiday — this
  matches the law (substitutes apply to Sundays only).

## Roadmap

- `--holidays-only` filters and CSV output for the CLI
- Optional "bank holiday" style observances
- Wareki (Japanese era) aware input, to pair with `wareki-cli`

## Sponsors

shukujitsu is free and MIT-licensed. If it saves your team from maintaining
a holiday table, consider sponsoring its development on GitHub Sponsors.

## License

MIT © Nguyen Duy Duc
