# Carbon Playground

A React and TypeScript playground for exploring Sage's Carbon components, form
patterns and an AG Grid Community integration. The examples focus on interactive
behaviour, accessibility and styling with Sage design tokens.

The application uses Vite for local development and React Router to navigate
between examples. Example data is held in React state and resets when an example
is unmounted or the page is refreshed. There is no backend or persistent
storage.

## Getting started

Install the dependencies and start the development server:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite, then use the navigation links to explore the
examples.

## Code examples

### Bulk selection

Route: `/bulk-selection` — source:
[src/elements/BulkSelection.tsx](src/elements/BulkSelection.tsx).

Demonstrates how to add a bulk selection mode to a Carbon `FlatTable` containing
four example employees.

- **Select Employees** reveals individual row checkboxes, a select-all checkbox,
  a selection count and a **Bulk Actions** menu.
- The select-all checkbox shows an indeterminate state when only some employees
  are selected.
- Selected rows receive visual highlighting and an `aria-selected` value while
  selection mode is active.
- A named **Bulk Actions** region, screen reader instructions and a live
  selection count help communicate the mode and current selection.
- **Cancel Selection** clears the selection and exits the mode.

The **Add Finish Date** and **Edit Payslip Message** menu items illustrate where
bulk actions would appear; they have no action handlers.

### Check your answers

Route: `/check-your-answers` — source:
[src/elements/CheckYourAnswers.tsx](src/elements/CheckYourAnswers.tsx).

Explores a multi-page form journey: a start page, personal information, contact
information, shipping information, an answer review and a confirmation page.

- Form values remain in component state as the user moves between pages.
- Each information page checks for missing required values before allowing
  navigation, including navigation backwards.
- Validation messages appear beside the fields and in an error summary with
  links to the affected inputs.
- The review page uses Carbon definition lists to group the entered answers,
  with **Edit** buttons to revisit each section.
- The confirmation page provides **Start Over**, which clears the form and
  returns to the start page.

In the current implementation, advancing after editing a section from the review
page goes directly to the confirmation page. Validation checks only for missing
values; it does not check email, telephone or address formats. The confirmation
is a local UI state rather than a server submission.

### Form errors

Route: `/form-errors` — source:
[src/elements/FormErrors.tsx](src/elements/FormErrors.tsx).

Demonstrates a form error summary alongside inline validation for required name
and email fields, using Carbon `Form`, `Textbox`, `Message` and
`RequiredFieldsIndicator` components.

- **Save** checks whether either field is empty and prevents the browser's
  default form submission.
- Missing values produce inline errors and a summary containing links to the
  corresponding inputs.
- The summary container uses `role="alert"`, and the submit handler moves focus
  to it when validation fails.

The example checks for missing values only. Email format validation and handling
a successful submission are left for an application to implement.

### AG Grid Community

Route: `/ag-grid-community` — source:
[src/elements/AGGridCommunity/AGGridCommunity.tsx](src/elements/AGGridCommunity/AGGridCommunity.tsx).

Demonstrates an editable invoice-style grid that combines AG Grid Community with
Carbon controls and Sage styling.

- **Add row** appends a blank line with a stable ID. React state holds the rows
  and receives updates from cell edits.
- Description, quantity, rate and billable cells are editable. Notes use AG
  Grid's large text popup editor.
- Code and VAT cells embed Carbon `Select` controls. The total is calculated as
  `quantity × rate × (1 + VAT / 100)` and displayed to two decimal places.
- Rows can be reordered by dragging or through **Move up**, **Move down**,
  **Move to top** and **Move to bottom** actions in a Carbon `ActionPopover`.
  Unavailable moves are disabled at the first and last rows.
- A live status message announces row moves, and focus returns to the moved
  row's actions cell after a menu action.
- Keyboard handling lets **Enter**, **Space** or **Arrow Down** open a focused
  cell's select or action menu. Controls handle their own keys while focused,
  while **Tab** remains available to the grid. Confirming a select choice moves
  focus to the next cell.
- Description validation highlights non-empty values shorter than three
  characters after trimming whitespace, with screen reader error messages while
  editing. Empty descriptions are allowed by this rule.

The actions menu also illustrates invoice actions. **Download invoice**
downloads a fixed sample CSV, **Delete invoice** is disabled, and the email,
print and manage items have no action handlers.

[AGGridCommunity.css](src/elements/AGGridCommunity/AGGridCommunity.css) maps
grid colours, borders, focus styling and validation styling to the Sage tokens
in [tokens.css](src/elements/AGGridCommunity/tokens.css).
