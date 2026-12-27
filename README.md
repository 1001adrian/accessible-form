# Accessible Digital Service Form
> **About this project:** This is a teaching/study project created in December 2026
> as portfolio material. It is based on topics commonly taught in Brazilian
> programming courses and on subjects I teach (web programming, REST APIs,
> relational databases and C# for beginners). It is not production software,
> has no clients, and was not developed over months.

## What it demonstrates
- Accessible HTML form: labels, `aria-describedby`, error summary with focus
  management, sufficient contrast, keyboard-friendly flow
- Client-side validation logic separated into `validation.js` and unit-tested
- Reflects my professional background in digital accessibility correction
  for Brazilian federal government services (2016-2024)
## How to run
Open `index.html` in a browser. Tests: `node --test`
## Architecture decisions
- Progressive enhancement: semantic HTML first, JavaScript only adds validation.
- Errors are listed in a summary linked to each field, following common
  government design-system guidance.
