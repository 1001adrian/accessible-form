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

## Object Calisthenics refactor (December 2026)
In December 2026 the JavaScript (`validation.js` and `app.js`) was refactored
as a study exercise following Jeff Bay's nine Object Calisthenics rules, with
no change to the form's behavior or accessibility. The HTML and CSS were left
pragmatic and unchanged. The rules as applied here:

1. One level of indentation per method: guard clauses and single-statement
   loops instead of nested blocks.
2. No `else` keyword anywhere in the JavaScript.
3. Primitives and strings are wrapped: `FullName`, `EmailAddress`,
   `ServiceChoice` and `RequestMessage` each own their value and their rule.
4. First-class collections: `ErrorCollection` wraps the list of errors and
   `FormFields` wraps the named form fields; no bare arrays are passed around.
5. One dot per line: no chained calls reaching through other objects.
6. No abbreviations in JavaScript identifiers.
7. Small entities: every class is well under 50 lines.
8. At most two instance variables per class, composing smaller objects
   (`ApplicantDetails`, `ServiceRequest`, `FormFeedback`) where more were needed.
9. No getters, setters or public properties: state lives in private `#`
   fields and objects are told what to do (for example, errors announce
   themselves to a presenter) instead of being asked for their data.

The code intentionally contains no comments; the naming is meant to carry
the explanation.
