# Accessible Digital Service Form

## Live demo

https://1001adrian.github.io/accessible-form/

> **About this project:** This is a teaching/study project created in December 2026
> as portfolio material. It is based on topics commonly taught in Brazilian
> programming courses and on subjects I teach (web programming, REST APIs,
> relational databases and C# for beginners). It is not production software,
> has no clients, and was not developed over months. Nothing typed into the
> form leaves the browser.

An accessible, Portuguese (pt-BR) form for requesting a digital service,
built with plain HTML, CSS and JavaScript — no dependencies, no build step.
It demonstrates client-side validation with real Brazilian rules, accessible
feedback, and a small domain model shaped by Domain-Driven Design (DDD)
merged with Object Calisthenics.

## What it demonstrates

- Eight validated fields: full name, birth date with a minimum age of 18,
  email, Brazilian phone number (valid area codes, mobile and landline
  rules, optional +55), password with a strength policy and meter, password
  confirmation, service choice and request message.
- Accessible input mask for the phone number that formats while typing or
  pasting, preserves the caret position, and never blocks unmasked input.
- Non-aggressive validation: errors appear on blur only for fields the user
  actually filled in (or that are already invalid), clear while the user
  fixes them, and are all checked on submit.
- Error summary with managed focus, a problem count, and links that move
  focus to each field; inline errors wired with `aria-describedby` and
  `aria-invalid`; blur errors and password strength announced through
  `aria-live` regions; success announced with `role="status"`.
- Duplicate-submission prevention in three layers: the submit button is
  disabled while sending, the presentation layer guards re-entry, and the
  domain/application layers make submission idempotent with a submission
  token, so a repeated submit returns the original protocol instead of
  storing a second request.
- Show/hide password toggles with `aria-pressed`, native date input,
  `autocomplete` tokens, hints for every field, visible focus, sufficient
  contrast and `prefers-reduced-motion` support.

## How to run

Open `index.html` in a browser. Run the tests with:

```sh
node --test
```

The domain and application layers also run outside the browser:

```js
const { FixedClock, SequentialIdentityGenerator, ServiceRequestFactory, SubmitServiceRequest } = require("./application.js");
const { InMemoryServiceRequestRepository } = require("./infrastructure.js");

const repository = new InMemoryServiceRequestRepository();
const factory = new ServiceRequestFactory(new FixedClock(new Date(2026, 11, 27)), new SequentialIdentityGenerator());
const submitServiceRequest = new SubmitServiceRequest(repository, factory);

const result = submitServiceRequest.submit({
  name: "Ana Silva",
  "birth-date": "1990-05-20",
  email: "ana@exemplo.com.br",
  phone: "(11) 98765-4321",
  password: "SenhaForte#2026",
  "password-confirmation": "SenhaForte#2026",
  service: "certificate",
  message: "Preciso de uma certidão atualizada."
}, "submission-token-1");

result.presentTo({
  presentSuccess: (protocol, wasAlreadySubmitted) => console.log(protocol, wasAlreadySubmitted),
  presentErrors: (errors) => errors.presentUsing({ presentError: (field, message) => console.log(field, message) })
});
```

## Bounded context and ubiquitous language

The bounded context is **Solicitação de Serviço Digital** (digital service
request): a person registers their details and credentials while requesting
one service. It deliberately does not model payment, scheduling, document
issuance or account recovery; those would be separate contexts with their
own language. The terms below are used identically in the UI text, the error
messages, the class names and the tests.

| Term (pt-BR) | In code | Meaning |
| --- | --- | --- |
| Solicitante | `Applicant` | The person making the request; an entity with its own identity |
| Solicitação | `ServiceRequest` | The aggregate root; one request for one service |
| Protocolo | `ServiceRequestId` | The public identifier returned after a successful submission |
| Dados de contato | `ContactDetails` | Email and Brazilian phone number of the applicant |
| Telefone com DDD | `BrazilianPhoneNumber` | Phone number validated against Brazilian area codes and mobile/landline rules |
| Data de nascimento / maioridade | `BirthDate`, `MinimumAgePolicy` | Birth date plus the rule that the applicant must be at least 18 |
| Senha de acesso | `Password`, `PasswordConfirmation`, `Credentials` | The access password, its repetition, and the pair as one concept |
| Força da senha | `PasswordStrengthPolicy`, `PasswordStrength` | How strong the password is, from "muito fraca" to "muito forte" |
| Serviço solicitado | `ServiceChoice` | One of the services offered in this context |
| Descrição da solicitação | `RequestMessage` | Free-text description, 10 to 1000 characters |
| Token de envio | `SubmissionToken` | Idempotency key that prevents duplicate submissions |
| Erro de campo | `FieldError`, `ErrorCollection` | A validation problem tied to one field, in pt-BR |

## Architecture

Four layers, each in its own file, loaded in order by `index.html`. The
domain knows nothing about the DOM, storage or the current time.

- `domain.js` — the model. Value objects (`FullName`, `EmailAddress`,
  `BrazilianPhoneNumber`, `BirthDate`, `Password`, `PasswordConfirmation`,
  `ServiceChoice`, `RequestMessage`, identities, `SubmissionToken`,
  `SubmissionStatus`) each own their value and their rule. `Applicant` is an
  entity. `ServiceRequest` is the aggregate root: it protects the invariants
  that a request is validated as a whole, that it can move from draft to
  submitted only once (`DuplicateSubmissionError` otherwise), and that it
  answers to exactly one submission token. `MinimumAgePolicy` and
  `PasswordStrengthPolicy` are domain services holding rules that do not
  belong to a single value object. Objects are told what to do
  (tell-don't-ask): errors announce themselves to a presenter, the aggregate
  announces its protocol to a listener, and there are no getters or public
  properties.
- `application.js` — the use case. `SubmitServiceRequest` is the application
  service: it checks the repository for an already-submitted token
  (idempotency), builds the aggregate through `ServiceRequestFactory`,
  validates it, marks it submitted and saves it, returning a
  `SuccessfulSubmission` or `RejectedSubmission` that presents itself to the
  caller. It also exposes single-field validation for blur feedback and
  password-strength assessment for the meter. `SystemClock`/`FixedClock` and
  the identity generators are injected ports, which keeps the domain
  deterministic in tests.
- `infrastructure.js` — persistence. `ServiceRequestRepository` is the
  repository port; `InMemoryServiceRequestRepository` is the adapter used by
  the demo and the tests. A production version would implement the same port
  against an HTTP API or database without touching the domain. Passwords are
  never persisted or logged; in this demo the aggregate lives only in memory
  for the duration of the page.
- `masks.js` and `app.js` — presentation. `BrazilianPhoneNumberFormatter`
  is a pure, tested formatter with caret math. `app.js` is a DOM adapter:
  field presenters, error summary with focus management, live announcer,
  password-strength meter, visibility toggles, phone-mask binding and the
  submission guard that disables the button while sending.

## Object Calisthenics, merged with DDD

The JavaScript follows Jeff Bay's nine Object Calisthenics rules, as in the
previous refactor, now also serving the DDD model:

1. One level of indentation per method: guard clauses and single-statement
   loops instead of nested blocks.
2. No `else` keyword anywhere in the JavaScript.
3. Primitives and strings are wrapped in value objects (see the table above).
4. First-class collections: `ErrorCollection`, `RequirementList`,
   `FormFields` and the repository wrap their lists; no bare arrays are
   passed around.
5. One dot per line: no chained calls reaching through other objects.
6. No abbreviations in JavaScript identifiers.
7. Small entities: domain classes are at most 50 lines; the presentation
   layer's field collection and coordinator are larger because they enumerate
   and delegate to the eight form fields (see the relaxations below).
8. At most two instance variables per class, composing smaller objects —
   with the documented exceptions below.
9. No getters, setters or public properties: state lives in private `#`
   fields and objects announce themselves to presenters/listeners. A few
   boolean query methods exist (`isEmpty`, `isSubmitted`,
   `matchesSubmissionToken`) because the aggregate and the repository need
   them to protect invariants; they expose decisions, not data.

Where DDD and Object Calisthenics conflict, DDD wins and the relaxation is
explicit:

- **Aggregate root (`ServiceRequest`)** holds five instance variables
  (identity, applicant, content, status, submission token). Splitting
  identity, lifecycle status or the idempotency token into wrapper objects
  just to satisfy the two-variable rule would hide exactly what an aggregate
  root is responsible for. Everything below the root still composes into
  two-variable objects (`RequestContent`, `Credentials`, `RequestDetails`,
  `ApplicantProfile`, `ContactDetails`).
- **Entity (`Applicant`)** holds three (identity, profile, contact details),
  because an entity's identity is a first-class part of the model, separate
  from its attributes.
- **Presentation coordinator (`AccessibleForm`)** holds four collaborators
  (fields, feedback, submission, strength meter) and, like `FormFields`,
  exceeds 50 lines. It is a DOM adapter, not domain code; composing
  artificial wrapper objects there would add indirection without protecting
  any invariant.
- **Repository returning the aggregate**: `findBySubmissionToken` returns
  the stored `ServiceRequest` (or `null`), as repositories do in DDD,
  instead of a presenter callback. Callers still cannot read its internals.

The code intentionally contains no comments; the ubiquitous language in the
naming is meant to carry the explanation.

## Accessibility decisions

- Semantic HTML first: `fieldset`/`legend` groups, real `label` elements,
  hints and errors referenced by `aria-describedby`, `required` on every
  field, and `novalidate` so the pt-BR messages are the ones presented.
- On submit with errors, focus moves to the error summary
  (`tabindex="-1"`, labelled by its heading, with the problem count in the
  heading). Each summary item is a link that moves focus to the field.
- Inline errors set `aria-invalid="true"` and are removed when fixed; the
  attribute is absent (not `"false"`) for valid fields.
- Blur validation only runs for fields with a value or an existing error, so
  tabbing through the form does not produce a wall of errors. Blur errors
  are announced once through a polite live region; while typing, an invalid
  field revalidates silently so the error clears as soon as it is fixed.
- Password strength text is a polite live region that only updates when the
  level changes; the visual `meter` is `aria-hidden` to avoid duplication.
- The phone mask never rejects keystrokes or pastes, keeps the caret after
  the digits already typed, and the domain accepts masked, unmasked and
  +55-prefixed numbers alike.
- Success is announced with `role="status"` and includes the protocol; the
  form resets and a fresh submission token is issued for the next request.

## Tests

`node --test` runs 24 tests with no dependencies:

- `domain.test.js` — every value object's rules (including the exact 18th
  birthday, invalid area codes, password requirements in pt-BR), the
  aggregate's submitted invariant and single-field validation.
- `application.test.js` — successful submission with protocol, full pt-BR
  error report, idempotency by submission token, corrected resubmission
  reusing the token, blur validation and password strength.
- `masks.test.js` — progressive phone formatting, mobile/landline, pasted
  +55 numbers and caret positioning.

## Evolution (December 2026)

- Initial version: four fields (name, email, service, message), English
  messages, validation on submit only, 3 tests.
- Object Calisthenics refactor: the same behavior, restructured into small
  classes with private state and presenter-style error reporting.
- This version: pt-BR interface and messages; birth date with minimum age,
  Brazilian phone with accessible mask, password with strength policy, meter
  and confirmation; blur/input/submit validation timing; duplicate-submission
  prevention with idempotency token; and the model reorganized into DDD
  layers (bounded context, ubiquitous language, entities, value objects,
  aggregate root with protected invariants, repository port and adapter,
  domain and application services) while keeping the Object Calisthenics
  rules, with the relaxations documented above. Tests grew from 3 to 24.

## Limitations

- Demo only: there is no backend, so submissions are stored in memory and
  lost on reload; the protocol is generated locally. Client-side validation
  is a usability aid, never a security boundary — a real service must
  re-validate everything on the server, hash passwords with a dedicated
  algorithm, and protect the submission token server-side.
- Email validation is a pragmatic format check, not deliverability
  verification. Phone validation checks area codes and number shape, not
  whether the line exists.
- Accessibility was verified by inspecting the HTML/ARIA wiring and by a
  scripted DOM simulation of the submit, blur, mask and duplicate flows; it
  was not tested with real screen readers or real users.
