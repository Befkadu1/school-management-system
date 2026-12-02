# Accessibility statement

Date: 2026-12-01
Standard: WCAG 2.2, Level A as the minimum, with Level AA reported as well.

## Scope

This statement covers the frontend web app in `frontend/`, the screens the school office uses: Today, Attendance, Students, Fees and Assistant. The backend API is not a user interface, so it is not in scope.

The app is not conformant yet. The tables below record what was checked and what was not.

## How the criteria were counted

- WCAG 2.2 has **31 Level A** and **24 Level AA** success criteria. Checked against the W3C WCAG 2.2 specification and its Quick Reference, 2026-12-01.
- WCAG 2.2 removed 4.1.1 Parsing. It is not counted and not listed.
- Of the nine criteria new in 2.2, the six at Level A or AA are included: 2.4.11, 2.5.7, 2.5.8, 3.2.6, 3.3.7 and 3.3.8. The other three are AAA and not counted.

## Status values

- **Supports**: the code, the tests and a check of the rendered behaviour show the criterion is met, as far as the checks went.
- **Partially supports**: some of the criterion is met, or it is met in code but not checked by a person.
- **Does not support**: a known failure.
- **Not evaluated**: not checked yet. The reason is given.
- **Not applicable**: the app has no content or feature the criterion covers.

## Level A (31 criteria)

| No. | Criterion | Status | Evidence |
| --- | --- | --- | --- |
| 1.1.1 | Non-text Content | Supports | No images, SVG or icons in `frontend/src` (searched). Buttons carry text, and the attendance buttons have names. The axe `image-alt` rule passes. |
| 1.2.1 | Audio-only and Video-only (Prerecorded) | Not applicable | The app has no audio or video. |
| 1.2.2 | Captions (Prerecorded) | Not applicable | The app has no audio or video. |
| 1.2.3 | Audio Description or Media Alternative (Prerecorded) | Not applicable | The app has no audio or video. |
| 1.3.1 | Info and Relationships | Partially supports | Forms use real labels (`components/field-factory.tsx`). The student and fee lists are CSS grids of `span` cells with a header row of `span`s (`students-page.tsx`, `core/views/list-row.tsx`), not tables with header cells, so column meaning is not announced. Not checked with a screen reader. |
| 1.3.2 | Meaningful Sequence | Supports | The DOM order matches the visual order. No CSS reordering was found in `styles.css`. |
| 1.3.3 | Sensory Characteristics | Supports | Instructions refer to labels and keys (for example "Undo with Ctrl+Z"), not to shape, position or sound. |
| 1.4.1 | Use of Color | Partially supports | On the attendance sheet, the selected mark is shown only by its fill colour (`styles.css`, `.mark[aria-pressed='true']`); the letter stays the same. Fee statuses have text as well as colour. |
| 1.4.2 | Audio Control | Not applicable | The app plays no audio. |
| 2.1.1 | Keyboard | Partially supports | All controls are native buttons, inputs, selects and a native `<dialog>`. The student list region is focusable and named (`components/virtual-list.tsx`), and the axe scan of `/students` now passes. The Playwright tests click and type; they do not walk the flows with the keyboard only. |
| 2.1.2 | No Keyboard Trap | Partially supports | The payment dialog is a native modal (`fees-page.tsx`) and closes on Escape. No trap was found in the code, but no keyboard test was run. |
| 2.1.4 | Character Key Shortcuts | Supports | The only shortcuts are Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z (`attendance-page.tsx`). Both need a modifier key. |
| 2.2.1 | Timing Adjustable | Supports | No time limit or session timeout was found in the code. |
| 2.2.2 | Pause, Stop, Hide | Supports | No moving or auto-updating content was found. CSS motion is switched off under `prefers-reduced-motion` (`styles.css`). |
| 2.3.1 | Three Flashes or Below Threshold | Supports | No flashing content was found. |
| 2.4.1 | Bypass Blocks | Supports | The page has landmarks (`aside`, `nav aria-label="Main"`, `main`) and headings (`app.tsx`). There is no skip link; the navigation has five links. |
| 2.4.2 | Page Titled | Partially supports | Every route has the same title, "School office" (`index.html`). No per-route title was found in `app.tsx` or `main.tsx`. |
| 2.4.3 | Focus Order | Not evaluated | Needs a person to tab through each screen and the dialog. No focus is moved on route change, and the list region's focus order was not checked. |
| 2.4.4 | Link Purpose (In Context) | Supports | Links are navigation items and descriptive dashboard links such as "Take today's attendance" (`dashboard-page.tsx`). |
| 2.5.1 | Pointer Gestures | Supports | Only single taps and clicks are used. No path or multipoint gesture was found. |
| 2.5.2 | Pointer Cancellation | Supports | Actions run on `onClick`, not on press (`attendance-page.tsx`, `fees-page.tsx`). |
| 2.5.3 | Label in Name | Supports | The visible text is in each name. Example: visible "P" in `aria-label="present (P)"`. Read from the code; axe could not decide (24 incomplete nodes on `/attendance`). |
| 2.5.4 | Motion Actuation | Supports | The app uses no device motion or orientation input. |
| 3.1.1 | Language of Page | Partially supports | `index.html` sets `lang="en"`, and axe `html-has-lang` passes. Whether the content is English throughout (names, drafts, the assistant's answers) needs a person to judge. |
| 3.2.1 | On Focus | Supports | Focus does not change context anywhere in the code. |
| 3.2.2 | On Input | Partially supports | On `/attendance`, changing the class or date reloads the sheet at once, with a confirm only when marks are unsaved (`changeSelection`). Nothing warns the user before that change. |
| 3.2.6 | Consistent Help | Not evaluated | The app has no help link or contact text in the code, so the criterion may not apply. A person must confirm that no help exists on some pages and not others. |
| 3.3.1 | Error Identification | Partially supports | Field errors are linked with `aria-describedby` and `aria-invalid`, and announced in `role="alert"` (`field-factory.tsx`). The tests use a fake API only, and fee and attendance error text comes from the server. |
| 3.3.2 | Labels or Instructions | Partially supports | Every input has a visible label. Required fields have no visible marker or note: `required` only sets the attribute (`field-factory.tsx`). |
| 3.3.7 | Redundant Entry | Not evaluated | No re-entry of earlier information was found in the code. The flows have not been reviewed end to end. |
| 4.1.2 | Name, Role, Value | Partially supports | Native controls are used, `aria-pressed` is set on the attendance marks, and rows are named `fieldset` groups. axe passes. Name, role and state were not checked with a screen reader. |

## Level AA (24 criteria)

| No. | Criterion | Status | Evidence |
| --- | --- | --- | --- |
| 1.2.4 | Captions (Live) | Not applicable | The app has no live audio or video. |
| 1.2.5 | Audio Description (Prerecorded) | Not applicable | The app has no video. |
| 1.3.4 | Orientation | Supports | No orientation lock was found in the code or CSS. Not tested in landscape. |
| 1.3.5 | Identify Input Purpose | Not applicable | The forms collect information about students and guardians, not about the person using the form. |
| 1.4.3 | Contrast (Minimum) | Partially supports | Text colours in `styles.css` compute to at least 4.5:1 on white and on the paper background, with the lowest at 4.51:1 for the red error text. axe could not decide 6 to 107 nodes per route, and the rendered colours were not sampled. |
| 1.4.4 | Resize Text | Not evaluated | Not tested at 200% text size. Attendance and list rows are fixed at 40px and truncate with an ellipsis (`styles.css`), so larger text may be cut off. |
| 1.4.5 | Images of Text | Supports | All text is real text. |
| 1.4.10 | Reflow | Partially supports | Below 760px the layout becomes one column (`styles.css`). Wide lists scroll inside a box with a 640px minimum width. Not tested at 320 CSS px. |
| 1.4.11 | Non-text Contrast | Does not support | Input, select and attendance-mark borders are `#d7e0ef` on white, about 1.33:1 (`styles.css`). The input boundary is needed to see the field. Focus rings are strong enough (ink and yellow). |
| 1.4.12 | Text Spacing | Not evaluated | Not tested. Fixed row heights and truncation may clip extra spacing. |
| 1.4.13 | Content on Hover or Focus | Not evaluated | Attendance marks use a native `title` tooltip. Whether it can be dismissed and stays on hover or focus was not tested. |
| 2.4.5 | Multiple Ways | Partially supports | Navigation is the main way between screens, plus search on the student and fee lists. There is no site search. |
| 2.4.6 | Headings and Labels | Supports | Each page has an `h2`, and labels are visible and short. "Show" for the fee filter is terse. |
| 2.4.7 | Focus Visible | Supports | A global `:focus-visible` rule gives a 3px yellow outline with an ink ring (`styles.css`). Inputs get an ink border on focus. Read from CSS; not seen on screen. |
| 2.4.11 | Focus Not Obscured (Minimum) | Not evaluated | No sticky or fixed page element was found in `styles.css`. Focus inside a scrolled list was not checked. |
| 2.5.7 | Dragging Movements | Supports | No drag interaction was found in the code. |
| 2.5.8 | Target Size (Minimum) | Supports | Attendance marks are 34x28px (32x28px on phone), and buttons have 8px by 14px padding. Read from CSS. |
| 3.1.2 | Language of Parts | Not evaluated | Names and assistant text may include other languages. No `lang` attributes are set on parts. |
| 3.2.3 | Consistent Navigation | Supports | The same sidebar navigation is rendered on every route (`app.tsx`). |
| 3.2.4 | Consistent Identification | Supports | The same actions use the same labels: "Save attendance", "Record payment", "Publish announcement". |
| 3.3.3 | Error Suggestion | Partially supports | Some messages say what is expected (the phone format). Others, such as "Required" or "Class not found", do not say how to fix the problem. The text comes from the server. |
| 3.3.4 | Error Prevention (Legal, Financial, Data) | Does not support | Recording a payment submits straight away with no review step and no way to reverse it in the app (`fees-page.tsx`). Attendance has undo only before saving. |
| 3.3.8 | Accessible Authentication (Minimum) | Not applicable | The app has no login in this version. Login is a planned next step in the README. |
| 4.1.3 | Status Messages | Partially supports | Live regions exist for the student count, the attendance tally, the assistant conversation and the `role="alert"` errors. Not checked with a screen reader, so the announcements are unconfirmed. |

## Known issues

1. **Input borders are too faint (1.4.11).** Field and mark borders are about 1.33:1 on white.
2. **Payments cannot be reviewed or reversed (3.3.4).** A payment is recorded on submit. Attendance can only be undone before it is saved.
3. **Same page title on every route (2.4.2).**
4. **Lists are not tables (1.3.1).** Column headings are not linked to their cells for assistive technology.
5. **Attendance state uses colour alone (1.4.1).** The pressed mark is shown by its fill.
6. **Required fields are not marked (3.3.2).**
7. **Fixed row heights may clip text (1.4.4, 1.4.12).** Not yet tested at 200% or with extra spacing.
8. **Keyboard use of `/students` is fixed in code but not tested by hand.** The list region is focusable and named, and the axe rule passes. Keyboard tests are still needed.
9. **Contrast is not fully checked.** axe could not decide 6 to 107 nodes per route. The CSS colour pairs pass, but the rendered colours were not sampled.
10. **Repeated button names (usability, not a criterion).** Each fee row has a "Record payment" button with the same name, so a screen reader user hears the same name many times.
11. **Live regions are unconfirmed.** Whether the saved state and assistant replies are announced needs a screen reader test.

## Not yet tested

- Screen readers: NVDA, JAWS, VoiceOver and TalkBack.
- Keyboard-only walk-through of every flow, including the payment dialog and the attendance marks.
- Zoom at 200% and 400%, and reflow at 320 CSS px.
- Reduced motion, with the setting turned on in a browser.
- Dialogs and error states beyond the test cases: failed payments, failed attendance saves, failed loads and empty lists.
- Colour contrast on the rendered page, including placeholder text.
- Windows high contrast and forced colours.
- The real API and the real assistant model (the tests and demo mode use fake data).

## What has been checked

- **Automated (Vitest and axe, jsdom):** each main page and its dialog or error state is checked in `frontend/src/a11y/accessibility.test.tsx`. Colour contrast is off there because jsdom has no layout.
- **Automated (Playwright and axe, desktop and phone):** `frontend/scripts/a11y-scan.ts` scans the five routes in their first state. The tags are WCAG 2.0 and 2.1 A and AA, and 2.2 AA. Results are in `docs/accessibility/automated-checks.md`.
- **End-to-end (Playwright, desktop and phone):** `frontend/e2e/` covers the student search, attendance marking, recording a payment and the assistant's draft approval. These use clicks, not keyboard-only navigation.
- **Lint:** all 36 `jsx-a11y` rules are enabled in `.oxlintrc.json`.

## Feedback

If you find a problem with this app, please tell us:

- Page or screen and what you were doing
- What went wrong, and what device and browser you used
- The assistive technology you use, if any

Contact: [contact email to be added by the school]
