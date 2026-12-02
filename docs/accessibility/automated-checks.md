# Automated accessibility checks

Target: WCAG 2.2 Level A as the minimum, with AA reported as well.

Automated tools catch only some accessibility problems. The results below are a
starting point for the manual review described at the end, not a conformance
statement.

## Tool choices

| Tool | Used? | Why |
| --- | --- | --- |
| **axe-core 4.14.1** (`axe-core` devDependency) | Yes | The rule engine most accessibility tools use. It runs in a real browser through Playwright and in jsdom under Vitest, and it reports WCAG tags, impact and the affected elements. It is one package with no framework dependency, so it is the lightest option that works in both places. `@axe-core/playwright` is a thin wrapper around the same engine; it was not added because `addScriptTag` does the same job without another dependency. |
| **Playwright** (already present, `@playwright/test` 1.63) | Yes | Loads each route in a real Chromium, waits for the app to render, and runs axe. The Chromium build is already in the Playwright cache, so no new browser download was needed. |
| **oxlint jsx-a11y rules** (already present, oxlint 1.89) | Yes | The project lints with oxlint, not ESLint. oxlint has a built-in jsx-a11y plugin (`--jsx-a11y-plugin`, 36 rules), so `eslint-plugin-jsx-a11y` was not added. |
| **Lighthouse** | No | Its accessibility score is a weighted average of a subset of axe-style audits. A high score does not mean WCAG conformance, and the score can hide failures that axe reports. It would also add a large dependency tree. No Chrome is installed system-wide; only Playwright's Chromium exists, and downloading and wiring up Lighthouse was not justified for a score that adds nothing beyond axe. |
| **eslint-plugin-jsx-a11y** | No | Duplicates the oxlint plugin above and would add ESLint to a project that does not use it. |

Changes made in this phase:

- `frontend/package.json` and `package-lock.json`: `axe-core` added as a devDependency (`^4.14.1`). No runtime dependency changed.
- `frontend/scripts/a11y-scan.ts`: new, small Playwright + axe scan script (see below). Output goes through `process.stdout.write` so the project's `no-console` lint rule passes.
- `docs/accessibility/automated-checks.md`: this file.
- `.oxlintrc.json`: the `jsx-a11y` plugin is enabled with all 36 of its rules set to `error`. One rule has an option (see the jsx-a11y section).
- `frontend/src/components/virtual-list.tsx`: the scroll container is a named `<section>` with `tabIndex={0}`, and the rows are a native `<ul>`/`<li>` list. Fixes `scrollable-region-focusable` and the three `prefer-tag-over-role` notes on the list.
- `frontend/src/core/views/list-row.tsx`: the row is a `<fieldset>` with its `aria-label`, in place of `div role="group"`.
- `frontend/src/features/attendance/attendance-page.tsx`: the status buttons are in a `<fieldset>` with its `aria-label`, in place of `span role="group"`.
- `frontend/src/a11y/axe-harness.tsx` and `frontend/src/a11y/accessibility.test.tsx`: new. axe runs under Vitest (jsdom) on each page. See "Automated tests" below.
- `frontend/src/components/virtual-list.test.tsx`: one added assertion that the scroll region is named and focusable.

## Commands

All commands run from the repository root unless noted.

**1. Start the demo app** (leave running while scanning, stop it afterwards):

```sh
VITE_DEMO=true npm run dev -w @school/frontend
```

**2. axe scan of every route** (desktop viewport, Chromium from Playwright's cache):

```sh
node frontend/scripts/a11y-scan.ts
```

Options (environment variables):

- `A11Y_DEVICE=phone` scans with the Pixel 7 viewport the e2e "phone" project uses.
- `A11Y_URL=http://localhost:5173` sets the base URL (default is the Vite dev server).
- `A11Y_JSON=<path>` writes the full axe results (violations only, including nodes) as JSON.
- `A11Y_FAIL=1` exits with code 1 when any violation is found, for CI use later.

The script needs Node 22.18 or newer (native TypeScript type stripping; this machine has Node 26).
It runs the axe tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`.

**3. jsx-a11y lint, one-off, without changing `.oxlintrc.json`:**

The project config does not enable the jsx-a11y rules, so use a temporary config that enables all 36 of them:

```sh
cd frontend && npx oxlint --jsx-a11y-plugin -c <tmp-config.json> src
```

where `<tmp-config.json>` contains `{"plugins": ["jsx-a11y"], "rules": {"jsx-a11y/alt-text": "warn", ...}}` with every `jsx-a11y/*` rule listed in `node_modules/oxlint/configuration_schema.json`. Add `-f json` for machine-readable output. The baseline used a temporary config in the scratch directory, not a file in the repo.

Running `npx oxlint --jsx-a11y-plugin src` without `-c` also works; the plugin then uses its default severities (only `prefer-tag-over-role` fires, as errors).

**4. Vitest (regression gate):** `npm test` runs the axe tests in `frontend/src/a11y/` under jsdom. See "Automated tests" below. jsdom cannot compute colour contrast, so those tests turn `color-contrast` off. Use Playwright for contrast.

## Baseline results (demo mode)

Measured against the working tree at the time of the scan. Another agent was editing `frontend/src/` at the same time, so these numbers describe that state, not a clean `HEAD`.

axe, WCAG A and AA tags, desktop viewport. "incomplete" means axe could not decide and a person must check.

| Route | Violations (rules / nodes) | Incomplete (nodes) |
| --- | --- | --- |
| `/` | 0 / 0 | color-contrast: 6 |
| `/attendance` | 0 / 0 | color-contrast: 43; label-content-name-mismatch: 24 |
| `/students` | 1 / 1 | color-contrast: 52 |
| `/fees` | 0 / 0 | color-contrast: 107 |
| `/assistant` | 0 / 0 | none |

Phone viewport (Pixel 7):

| Route | Violations (rules / nodes) | Incomplete (nodes, total from the script) |
| --- | --- | --- |
| `/` | 0 / 0 | 7 |
| `/attendance` | 0 / 0 | 76 |
| `/students` | 1 / 2 | 67 |
| `/fees` | 0 / 0 | 108 |
| `/assistant` | 0 / 0 | 0 |

The per-rule split of the incomplete items was checked on desktop only.

The only rule violation on any route:

| Route | Rule | Impact | WCAG | Nodes | Element |
| --- | --- | --- | --- | --- | --- |
| `/students` | `scrollable-region-focusable` | serious | 2.1.1 Keyboard (A), 2.1.3 Keyboard (No Exception) (AAA) | 1 desktop, 2 phone | `div[role="list"]` (the virtual list, `overflow-y: auto`), and on phone `.table-scroll` |

This is a real Level A problem: a scrollable region with no focusable element cannot be scrolled from the keyboard. Fixed in the "After" results below.

Incomplete items that need a person:

- `color-contrast` (most routes): axe reports "background color could not be determined due to a pseudo element" for most nodes. These are real checks still to be done with a contrast tool or by sampling the rendered colours.
- `label-content-name-mismatch` on `/attendance` (24 nodes): the status buttons show `P`, `L`, `A` but have `aria-label="present (P)"` etc. The visible text is contained in the name, so this is probably a pass (WCAG 2.5.3 Label in Name, A), but axe could not confirm it.

### jsx-a11y (oxlint), `frontend/src`, 62 files

| Rule | Count | Where |
| --- | --- | --- |
| `prefer-tag-over-role` | 4 | `components/virtual-list.tsx` (`role="list"` and `role="listitem"`), `core/views/list-row.tsx` (`role="group"`), `features/attendance/attendance-page.tsx` (`role="group"`) |

Total: 4 diagnostics, all `prefer-tag-over-role`. No other jsx-a11y rule fired. The plugin was checked on a fixture file (`<img>` without `alt`, a clickable `<div>`, an unlabeled `<input>`, an empty `<a>`) and it reported those, so the zero counts are not a configuration gap.

`prefer-tag-over-role` is a style suggestion, not a WCAG failure. The baseline note on `role="list"` was about the absolutely positioned rows; they now sit inside a native `<ul>` with its styles reset, so the rendered layout is unchanged (see "After").

## After this change

### axe, desktop and phone (`node frontend/scripts/a11y-scan.ts`, `A11Y_DEVICE=phone`)

| Route | Desktop: violations (rules / nodes) | Desktop: incomplete | Phone: violations (rules / nodes) | Phone: incomplete |
| --- | --- | --- | --- | --- |
| `/` | 0 / 0 | 6 | 0 / 0 | 7 |
| `/attendance` | 0 / 0 | 67 | 0 / 0 | 76 |
| `/students` | **0 / 0** (was 1 / 1) | 52 | **0 / 0** (was 1 / 2) | 67 |
| `/fees` | 0 / 0 | 107 | 0 / 0 | 108 |
| `/assistant` | 0 / 0 | 0 | 0 / 0 | 0 |

Total: 0 rules violated on any route, desktop or phone. `scrollable-region-focusable` is gone from both. The incomplete counts did not change, so the colour-contrast and label-in-name items below still need a person.

The layout was checked by reading computed styles of the rows and marks in the demo app. The rows keep their 40px height, 4px side padding and bottom rule, and the marks keep their 28px height. No screenshots were compared, so a pixel diff is still worth doing.

### jsx-a11y (oxlint, enabled in `.oxlintrc.json`)

All 36 `jsx-a11y` rules are enabled as `error`. Before this change the four `prefer-tag-over-role` notes were all that fired. Now `npm run lint` reports nothing.

- `prefer-tag-over-role` on the virtual list (`list`, `listitem`, `region`): fixed with `<ul>`, `<li>` and `<section>`.
- `prefer-tag-over-role` on `role="group"` (list rows and the attendance status buttons): `fieldset` is the only one of the suggested elements that works as a named group of cells or buttons. The row and marks styles are reset so they look the same (see the computed-style note above).
- `no-noninteractive-tabindex` on the scroll container: the rule's option `tags: ["section"]` is set, with a comment in the config. A scrollable region has to take focus (WCAG 2.1.1), so the exception is allowed on `section` only. Other elements with a non-interactive `tabIndex` still fail.

### Automated tests (`npm test`)

`frontend/src/a11y/accessibility.test.tsx` renders each page with a fake API and expects no axe violations for the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`. The colour-contrast rule is off in these tests (jsdom has no layout).

| Test | Components |
| --- | --- |
| shared form field | `Field` with a hint and an error |
| students list | `StudentsPage` filters, `VirtualList` with `ListRow` rows |
| add-student form with API errors | `AddStudentForm` with field errors and a form-level error |
| fees list | `FeesPage` totals, filters, `ListRow` rows with action buttons |
| payment dialog | `FeesPage` with the payment dialog open |
| attendance sheet | `AttendancePage` with the status buttons |
| assistant answer | `AssistantPage` with a suggestion, an answer, the lookup trace and a draft |

Some limits. jsdom has no layout, so `scrollable-region-focusable` cannot fire there; the virtual list test checks the focusable, named region directly, and the Playwright scan checks the rest. jsdom has no `<dialog>` methods, so the payment dialog test adds small stand-ins for `showModal` and `close`. A sanity check confirmed that axe reports a missing label under jsdom, so a clean result is not an empty run.

## Not run

- **Lighthouse**: not installed. See the tool table.
- **Other breakpoints and states**: the scan covers the initial state of each route only. Dialogs, error states, the assistant's answer after a request, and the empty-list state were not scanned.
- **Keyboard and screen-reader testing**: not automatable here. See the next section.

## What automated tools cannot catch

axe and the jsx-a11y rules check the markup against rules. They do not judge whether the page makes sense to a person using it. Examples from this app:

1. **Focus order and meaning.** axe checks that a focusable element exists, not that Tab order matches the visual order. On `/attendance`, the class, date and student rows are reached in some order; only a person tabbing through can confirm that the order makes sense and that the status buttons (`P`, `L`, `A`) are announced with the student's name.

2. **Alt text and labels that mean something.** axe checks that `alt` exists, not that it is useful. The attendance buttons have `aria-label="present (P)"`: axe passes that, but whether "present (P)" is the right name in the context of a row is a judgement.

3. **Error messages.** `components/field-factory.tsx` and the feature pages render errors inside `role="alert"`. axe confirms the alert role, not whether the message says what to fix (a message such as "Invalid input" versus "Enter the date as dd/mm/yyyy" is the difference a person has to judge). A person has to read each error string and trigger it.

4. **Keyboard use of the virtual list.** `/students` renders a virtual list (`components/virtual-list.tsx`). The scroll container is now focusable and named (the fix for the one violation above). Only a keyboard test can show whether every student row can be reached: with virtualization, rows outside the window are not in the DOM, so Tab and arrow keys must scroll the container and move focus. Check that focus stays visible while scrolling and that screen-reader users hear the row count.

5. **Live updates.** The assistant page and the attendance save action change content after the user acts. axe does not check whether the update is announced (for example, a `role="status"` region). A screen reader test is needed.

6. **Colour contrast in context.** axe could not evaluate 6 to 107 nodes per route (see Incomplete above). Even where it can, it checks the computed colours, not whether colour alone conveys meaning (for example, the attendance statuses, which rely on the letter and the button state).

7. **Reflow and zoom (WCAG 1.4.10, AA; 1.4.4 Resize Text, AA).** axe does not zoom the page. Check the phone layout at 320 CSS px and at 200% text size.

8. **Level A criteria axe does not implement.** axe-core 4.14 has no rules for WCAG 2.2 Level A criteria 3.2.6 Consistent Help and 3.3.7 Redundant Entry (no tags for them exist in the rule set). These need manual review: check that help links sit in the same place on every page, and that a form does not ask for information the user already entered in the same session.

9. **Accessible names for custom controls.** The attendance status buttons, the virtual list rows and any custom widgets need a screen reader pass to confirm the name, role and state (`aria-pressed`) are read correctly.

10. **Page language and title for each route.** The demo pages all share the title "School office". Whether that is meaningful for each route, and whether `lang` is set correctly, are judgement calls. `html-has-lang` and `document-title` passed on the routes checked.

Automated tools are a fast first filter. They find missing names, broken ARIA and some contrast failures. They do not replace keyboard testing, screen-reader testing, or a review of the content.

## Reusable script

`frontend/scripts/a11y-scan.ts` runs the axe check on the five routes (`/`, `/attendance`, `/students`, `/fees`, `/assistant`) and prints violations by route and rule. It is about 60 lines and uses only `@playwright/test` and `axe-core`, both already in the project. Add a route by editing the `ROUTES` array in the script.
