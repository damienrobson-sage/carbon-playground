import {
  AllCommunityModule,
  type CellEditingStartedEvent,
  type CellKeyDownEvent,
  type ColDef,
  type GridApi,
  type ICellRendererParams,
  ModuleRegistry,
  type NewValueParams,
  type RowDataUpdatedEvent,
  type RowDragEndEvent,
  type SuppressKeyboardEventParams,
} from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";
import {
  ActionPopover,
  ActionPopoverDivider,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import Button from "carbon-react/lib/components/button/__next__";
import { Option, Select } from "carbon-react/lib/components/select";
import Textbox from "carbon-react/lib/components/textbox";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import "./AGGridCommunity.css";

ModuleRegistry.registerModules([AllCommunityModule]);

// What a row of data looks like
interface RowData {
  id: number;
  code: string;
  description: string;
  quantity: number;
  rate: number;
  vat: number;
  billable: boolean;
  notes: string;
}

// Context passed to cell renderers for updating and moving rows
interface GridContext {
  updateRow: (id: number, changes: Partial<RowData>) => void;
  moveRow: (fromIndex: number, toIndex: number) => void;
  // Cell errors are only shown after Save has been pressed with invalid data
  showErrors: boolean;
}

// Possible move targets for keyboard-accessible row reordering
type MoveTarget = "up" | "down" | "top" | "bottom";

/** Returns the index a row moves to for a keyboard-accessible move action. */
const getMoveTargetIndex = (
  target: MoveTarget,
  index: number,
  lastIndex: number,
): number => {
  switch (target) {
    case "up":
      return Math.max(index - 1, 0);
    case "down":
      return Math.min(index + 1, lastIndex);
    case "top":
      return 0;
    case "bottom":
      return lastIndex;
  }
};

// Manually reorders rows in the grid
const reorderRows = (
  rows: RowData[],
  fromIndex: number,
  toIndex: number,
): RowData[] => {
  if (fromIndex === toIndex) return rows;
  if (fromIndex < 0 || fromIndex >= rows.length) return rows;
  if (toIndex < 0 || toIndex >= rows.length) return rows;

  const next = [...rows];
  const [row] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, row);
  return next;
};

const CODE_OPTIONS = ["001", "002", "003", "004", "005"];
const VAT_OPTIONS = [
  { value: "20", label: "20%" },
  { value: "10", label: "10%" },
  { value: "5", label: "5%" },
  { value: "0", label: "0%" },
];

/** Keys that open a Select when its grid cell is focused. */
const OPEN_KEYS = new Set(["Enter", " ", "ArrowDown"]);

/** Elements that open a popup on click: the Carbon Select and ActionPopover. */
const TRIGGER_SELECTOR = '[role="combobox"], [aria-haspopup]';

// Determines if an event target is a trigger element (Select or ActionPopover)
const isTriggerTarget = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement && target.matches(TRIGGER_SELECTOR);

/**
 * Stops AG Grid from handling keys the Carbon Select and ActionPopover need
 * while they have focus (arrows, Enter, Space, Escape, typeahead). Tab is left
 * to the grid so users can still move between cells. On the focused cell,
 * OPEN_KEYS are suppressed so they open the popup rather than triggering grid
 * navigation.
 */
const suppressTriggerKeyboardEvent = ({
  event,
}: SuppressKeyboardEventParams): boolean => {
  if (isTriggerTarget(event.target)) {
    return event.key !== "Tab";
  }
  return OPEN_KEYS.has(event.key);
};

/**
 * Opens the Select or ActionPopover in the focused cell. Escape inside a
 * Select returns focus to its cell. Clicking the trigger opens its popup, which
 * then handles keyboard input itself.
 */
const handleTriggerCellKeyDown = (event: CellKeyDownEvent<RowData>) => {
  const keyEvent = event.event;

  // Ignore non-keyboard events and non-HTMLElement targets
  if (!(keyEvent instanceof KeyboardEvent)) return;
  if (!(keyEvent.target instanceof HTMLElement)) return;

  if (isTriggerTarget(keyEvent.target)) {
    // If the target is a trigger, handle Escape to return focus to the cell
    if (keyEvent.key === "Escape" && event.rowIndex != null) {
      event.api.setFocusedCell(event.rowIndex, event.column.getColId());
    }

    // Otherwise, let the trigger handle the key event itself
    return;
  }

  // If the key is not one of the open keys, ignore it
  if (!OPEN_KEYS.has(keyEvent.key)) return;

  // Find the trigger element within the cell to open its popup
  const trigger = keyEvent.target.querySelector<HTMLElement>(TRIGGER_SELECTOR);
  // If no trigger is found, do nothing
  if (!trigger) return;

  // Open the trigger's popup by focusing and clicking it
  keyEvent.preventDefault();
  trigger.focus();
  trigger.click();
};

/** Returns focus to a cell once its popup has closed. */
const focusCell = (params: ICellRendererParams<RowData>) => {
  const { api, column, node } = params;
  // Ensure we have a valid column and row index before attempting to focus
  if (!column || node.rowIndex == null) return;

  // Deferred so it runs after the popup has restored its own focus.
  // The setTimeout ensures this happens asynchronously.
  setTimeout(() => api.setFocusedCell(node.rowIndex!, column.getColId()));
};

/**
 * Carbon's Select fires onChange while the user navigates the list, and sets
 * selectionConfirmed to false. Only a confirmed selection (Enter or click)
 * should update the row or move focus.
 */
const isConfirmedSelection = (event: object): boolean =>
  !("selectionConfirmed" in event) || event.selectionConfirmed !== false;

/**
 * Moves focus to the cell after the given one. Deferred so it runs after the
 * Select has finished its own focus handling for the selection.
 */
const focusNextCell = (params: ICellRendererParams<RowData>) => {
  const { api, column, node } = params;
  if (!column || node.rowIndex == null) return;

  const displayed = api.getAllDisplayedColumns();
  const next = displayed[displayed.indexOf(column) + 1];

  // If there is no next column, do nothing
  if (!next) return;

  setTimeout(() => api.setFocusedCell(node.rowIndex!, next.getColId()));
};

// Test validation rule for error messages in the description field
const MIN_DESCRIPTION_LENGTH = 3;

// Returns an error message if the description is invalid, otherwise null
const getDescriptionError = (
  value: string | null | undefined,
): string | null => {
  const text = (value ?? "").trim();
  return text.length < MIN_DESCRIPTION_LENGTH
    ? `Description must be at least ${MIN_DESCRIPTION_LENGTH} characters`
    : null;
};

/** Let the Textbox handle text selection and caret keys; Tab navigates the grid. */
const suppressTextboxKeyboardEvent = ({
  event,
}: SuppressKeyboardEventParams): boolean => {
  if (event.target instanceof HTMLInputElement) return event.key !== "Tab";
  return event.key === "Enter" || event.key === "F2";
};

/** Enter or F2 moves from the cell into its embedded Textbox. */
const handleTextboxCellKeyDown = (event: CellKeyDownEvent<RowData>) => {
  const keyEvent = event.event;
  if (!(keyEvent instanceof KeyboardEvent)) return;
  if (!(keyEvent.target instanceof HTMLElement)) return;
  if (keyEvent.target instanceof HTMLInputElement) return;
  if (keyEvent.key !== "Enter" && keyEvent.key !== "F2") return;

  const input = keyEvent.target.querySelector<HTMLInputElement>(
    ".carbon-textbox-cell input",
  );
  if (!input) return;
  keyEvent.preventDefault();
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
};

// Keeps numeric drafts (e.g. "1." or "-") without putting strings in row data.
const CarbonTextboxRenderer = (
  params: ICellRendererParams<RowData, string | number>,
) => {
  const { value, data, colDef, context, node } = params;
  const { showErrors, updateRow } = context as GridContext;
  const errorId = useId();
  const [draft, setDraft] = useState({ value, text: String(value ?? "") });

  // Renderers can be refreshed or reused by the grid after external data changes.
  if (draft.value !== value) {
    const matchesNumericValue =
      typeof value === "number" &&
      draft.text.trim() !== "" &&
      Number(draft.text) === value;
    setDraft({
      value,
      text: matchesNumericValue ? draft.text : String(value ?? ""),
    });
  }

  const field = colDef?.field;
  if (
    !data ||
    !colDef ||
    (field !== "description" && field !== "quantity" && field !== "rate")
  ) {
    return null;
  }

  const numeric = colDef.cellDataType === "number";
  const error =
    showErrors && field === "description"
      ? getDescriptionError(draft.text)
      : null;
  const cellLabel = `${colDef.headerName ?? field}, row ${(node.rowIndex ?? 0) + 1}`;

  return (
    <div className="carbon-textbox-cell">
      {/* Gives the gridcell a name for screen readers, as AG Grid does not name it */}
      <span className="sr-only">{cellLabel}</span>
      <Textbox
        aria-label={cellLabel}
        aria-describedby={error ? errorId : undefined}
        aria-invalid={!!error}
        error={!!error}
        size="small"
        mb={0}
        tabIndex={-1}
        inputMode={numeric ? "decimal" : undefined}
        align={numeric ? "right" : "left"}
        value={draft.text}
        onChange={(event) => {
          const text = event.target.value;
          if (field === "description") {
            setDraft({ value, text });
            updateRow(data.id, { description: text });
          } else {
            const number = Number(text);
            if (text.trim() && Number.isFinite(number)) {
              setDraft({ value, text });
              updateRow(data.id, { [field]: number });
            } else {
              setDraft({ value, text });
            }
          }
        }}
        onBlur={() => {
          // Clearing a numeric field commits zero; incomplete numbers revert.
          if (numeric && !draft.text.trim()) {
            setDraft({ value: 0, text: "0" });
            updateRow(data.id, { [field]: 0 });
          } else {
            setDraft({ value, text: String(value ?? "") });
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            focusCell(params);
          }
        }}
      />
      <span id={errorId} className="sr-only" role="alert">
        {error && <span key={draft.text}>{error}</span>}
      </span>
    </div>
  );
};

// Places the caret at the end of the currently editing cell's input element
const placeCaretAtEnd = () => {
  const input = document.querySelector<HTMLInputElement | HTMLTextAreaElement>(
    ".ag-cell-inline-editing input, .ag-cell-inline-editing textarea",
  );
  if (!input) {
    return;
  }

  // Deferred because AG Grid selects the existing text after this event.
  setTimeout(() => {
    const end = input.value.length;
    input.setSelectionRange(end, end);
  });
};

const setEditorAriaLabel = ({ colDef }: { colDef: ColDef }) => {
  const label = colDef.headerName;
  if (!label) return;

  // Deferred because AG Grid applies its own "Input Editor" label after this event
  setTimeout(() => {
    document
      .querySelector<HTMLElement>(
        `[col-id="${colDef.field}"] input, [col-id="${colDef.field}"] textarea`,
      )
      ?.setAttribute("aria-label", label);
  });
};

// Labels the remaining AG Grid editors and places the caret at the end.
const handleCellEditingStarted = (event: CellEditingStartedEvent) => {
  placeCaretAtEnd();
  setEditorAriaLabel({
    colDef: event.colDef,
  });
};

// Refreshes the Actions cells to ensure the move options are correctly displayed based on row position
const refreshActionsCells = ({ api }: RowDataUpdatedEvent<RowData>) => {
  // The Actions menu's move options depend on each row's position.
  api.refreshCells({ columns: ["actions"], force: true });
};

// Calculates the total for a row based on quantity, rate, and VAT
const calculateTotal = ({ quantity, rate, vat }: RowData): number =>
  quantity * rate * (1 + vat / 100);

// Renders a select input for the Code column with available options
const CodeSelectRenderer = (params: ICellRendererParams<RowData, string>) => {
  const { value, data, context, node } = params;
  const { updateRow } = context as GridContext;
  if (!data) return null;

  const cellLabel = `Code, row ${(node.rowIndex ?? 0) + 1}`;

  return (
    <>
      <span className="sr-only">{cellLabel}</span>
      <Select
        aria-label={cellLabel}
        transparent
        value={value ?? ""}
        onChange={(e) => {
          updateRow(data.id, { code: e.target.value });
          if (isConfirmedSelection(e)) focusNextCell(params);
        }}
      >
        {CODE_OPTIONS.map((code) => (
          <Option key={code} value={code} text={code}>
            {code}
          </Option>
        ))}
      </Select>
    </>
  );
};

// Renders a select input for the VAT column with available options
const VatSelectRenderer = (params: ICellRendererParams<RowData, number>) => {
  const { value, data, context, node } = params;
  const { updateRow } = context as GridContext;
  if (!data) return null;

  const cellLabel = `VAT rate, row ${(node.rowIndex ?? 0) + 1}`;

  return (
    <>
      <span className="sr-only">{cellLabel}</span>
      <Select
        aria-label={cellLabel}
        transparent
        value={String(value ?? 0)}
        onChange={(e) => {
          updateRow(data.id, { vat: Number(e.target.value) });
          if (isConfirmedSelection(e)) focusNextCell(params);
        }}
      >
        {VAT_OPTIONS.map(({ value: optionValue, label }) => (
          <Option key={optionValue} value={optionValue} text={label}>
            {label}
          </Option>
        ))}
      </Select>
    </>
  );
};

// Renders the Actions menu for each row with move and other options
const RowActionComponent = (params: ICellRendererParams<RowData>) => {
  const { api, context, node } = params;
  const { moveRow } = context as GridContext;
  const index = node.rowIndex ?? 0;
  const lastIndex = api.getDisplayedRowCount() - 1;

  const moveTo = (target: MoveTarget) => {
    const from = node.rowIndex ?? 0;
    const to = getMoveTargetIndex(target, from, api.getDisplayedRowCount() - 1);
    moveRow(from, to);

    // Deferred so the grid has applied the new order and focus can move to the
    // moved row's actions cell.
    setTimeout(() => focusCell(params));
  };

  return (
    <ActionPopover onClose={() => focusCell(params)}>
      <ActionPopoverItem icon="email">Email invoice</ActionPopoverItem>
      <ActionPopoverItem icon="print">Print invoice</ActionPopoverItem>
      <ActionPopoverItem
        download
        href="data:text/csv;charset=utf-8,Invoice%2CAmount%0A123%2C100"
        icon="download"
      >
        Download invoice
      </ActionPopoverItem>
      <ActionPopoverItem disabled icon="delete">
        Delete invoice
      </ActionPopoverItem>
      <ActionPopoverDivider />
      <ActionPopoverItem
        disabled={index === 0}
        icon="arrow_up"
        onClick={() => moveTo("up")}
      >
        Move up
      </ActionPopoverItem>
      <ActionPopoverItem
        disabled={index === lastIndex}
        icon="arrow_down"
        onClick={() => moveTo("down")}
      >
        Move down
      </ActionPopoverItem>
      <ActionPopoverItem disabled={index === 0} onClick={() => moveTo("top")}>
        Move to top
      </ActionPopoverItem>
      <ActionPopoverItem
        disabled={index === lastIndex}
        onClick={() => moveTo("bottom")}
      >
        Move to bottom
      </ActionPopoverItem>
      <ActionPopoverDivider />
      <ActionPopoverItem icon="settings">Manage invoices</ActionPopoverItem>
    </ActionPopover>
  );
};

// Defines the column definitions for the AG Grid, including drag, code, description, quantity, rate, VAT, and total columns
const columnDefs: ColDef<RowData>[] = [
  {
    colId: "drag",
    headerName: "Move",
    rowDrag: true,
    width: 80,
    sortable: false,
    suppressHeaderMenuButton: true,
  },
  {
    field: "code",
    headerName: "Code",
    cellClass: "select-cell",
    suppressKeyboardEvent: suppressTriggerKeyboardEvent,
    cellRenderer: CodeSelectRenderer,
  },
  {
    field: "description",
    headerName: "Description",
    cellDataType: "text",
    editable: false,
    cellClass: "input-cell",
    cellRenderer: CarbonTextboxRenderer,
    suppressKeyboardEvent: suppressTextboxKeyboardEvent,
  },
  {
    field: "quantity",
    headerName: "Quantity",
    cellDataType: "number",
    editable: true,
  },
  {
    field: "rate",
    headerName: "Rate",
    cellDataType: "number",
    editable: true,
  },
  {
    field: "vat",
    headerName: "VAT",
    cellClass: "select-cell",
    suppressKeyboardEvent: suppressTriggerKeyboardEvent,
    cellRenderer: VatSelectRenderer,
  },
  {
    colId: "total",
    headerName: "Total",
    cellDataType: "number",
    editable: false,
    valueGetter: ({ data }) => (data ? calculateTotal(data) : null),
    valueFormatter: ({ value }) =>
      typeof value === "number" ? value.toFixed(2) : "",
  },
  {
    field: "billable",
    headerName: "Billable",
    cellDataType: "boolean",
    editable: true,
    onCellValueChanged: (event: NewValueParams<RowData>) => {
      (event.context as GridContext).updateRow(event.data.id, {
        billable: event.newValue,
      });
    },
  },
  {
    field: "notes",
    headerName: "Notes",
    flex: 1,
    minWidth: 200,
    cellDataType: "text",
    cellEditor: "agLargeTextCellEditor",
    cellEditorPopup: true,
    editable: true,
    onCellValueChanged: (event: NewValueParams<RowData>) => {
      (event.context as GridContext).updateRow(event.data.id, {
        notes: event.newValue,
      });
    },
  },
  {
    colId: "actions",
    headerName: "Actions",
    pinned: "right",
    suppressKeyboardEvent: suppressTriggerKeyboardEvent,
    cellRenderer: RowActionComponent,
  },
];

// AGGridCommunity component that renders an AG Grid with editable rows, drag-and-drop, and custom cell renderers.
function AGGridCommunity() {
  // Ref to keep track of the next row ID for new rows
  const nextId = useRef(13);
  const gridApi = useRef<GridApi<RowData> | null>(null);
  const [status, setStatus] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  // State to keep track of the row data in the grid
  const [rowData, setRowData] = useState<RowData[]>([
    {
      id: 1,
      code: "001",
      description: "Consulting services",
      quantity: 10,
      rate: 75,
      vat: 20,
      billable: true,
      notes: "Discovery workshops",
    },
    {
      id: 2,
      code: "002",
      description: "Software licence",
      quantity: 2,
      rate: 120,
      vat: 20,
      billable: true,
      notes: "Annual subscription",
    },
    {
      id: 3,
      code: "003",
      description: "Office supplies",
      quantity: 5,
      rate: 14.5,
      vat: 0,
      billable: false,
      notes: "",
    },
    {
      id: 4,
      code: "004",
      description: "Website hosting",
      quantity: 12,
      rate: 15,
      vat: 20,
      billable: true,
      notes: "Monthly plan",
    },
    {
      id: 5,
      code: "005",
      description: "Travel expenses",
      quantity: 1,
      rate: 245.8,
      vat: 0,
      billable: true,
      notes: "Train tickets to client site",
    },
    {
      id: 6,
      code: "001",
      description: "Project management",
      quantity: 8,
      rate: 65,
      vat: 20,
      billable: true,
      notes: "",
    },
    {
      id: 7,
      code: "002",
      description: "Print materials",
      quantity: 150,
      rate: 0.35,
      vat: 5,
      billable: false,
      notes: "A4 brochures",
    },
    {
      id: 8,
      code: "003",
      description: "Hardware maintenance",
      quantity: 3,
      rate: 90,
      vat: 20,
      billable: true,
      notes: "Quarterly service",
    },
    {
      id: 9,
      code: "004",
      description: "Training workshop",
      quantity: 2,
      rate: 350,
      vat: 10,
      billable: true,
      notes: "Half-day sessions",
    },
    {
      id: 10,
      code: "005",
      description: "Catering",
      quantity: 20,
      rate: 12,
      vat: 10,
      billable: false,
      notes: "",
    },
    {
      id: 11,
      code: "001",
      description: "Domain renewal",
      quantity: 1,
      rate: 18,
      vat: 20,
      billable: false,
      notes: "Renews every 12 months",
    },
    {
      id: 12,
      code: "002",
      description: "Design revisions",
      quantity: 4,
      rate: 55,
      vat: 20,
      billable: true,
      notes: "Round two feedback",
    },
    {
      id: 13,
      code: "003",
      description: "Postage",
      quantity: 6,
      rate: 3.2,
      vat: 0,
      billable: false,
      notes: "",
    },
  ]);

  // Rows are matched by id, so updates keep the existing row DOM and focus.
  const updateRow = useCallback((id: number, changes: Partial<RowData>) => {
    setRowData((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...changes } : row)),
    );
  }, []);

  // Callback to move a row from one index to another within the grid
  const moveRow = useCallback((fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    setRowData((prev) => reorderRows(prev, fromIndex, toIndex));
    setStatus(`Row moved to position ${toIndex + 1}`);
  }, []);

  // AG Grid reports a drop as an index above or below the row it is over.
  // Adjust for the source row being removed before it is inserted.
  const handleRowDragEnd = useCallback(
    ({ rowsDrop }: RowDragEndEvent<RowData>) => {
      if (!rowsDrop) return;
      const { source, overIndex, position } = rowsDrop;
      const fromIndex = source.rowIndex;
      if (fromIndex == null || overIndex < 0) return;
      if (position !== "above" && position !== "below") return;

      const insertAt = overIndex + (position === "below" ? 1 : 0);
      moveRow(fromIndex, insertAt > fromIndex ? insertAt - 1 : insertAt);
    },
    [moveRow],
  );

  // Adds a new row to the grid with default values
  const addRow = () => {
    nextId.current += 1;
    const id = nextId.current;
    setRowData((prev) => [
      ...prev,
      {
        id,
        code: "",
        description: "",
        quantity: 0,
        rate: 0,
        vat: 0,
        billable: false,
        notes: "",
      },
    ]);
  };

  // Memoized context object for the grid, providing update and move row callbacks
  const gridContext = useMemo<GridContext>(
    () => ({ updateRow, moveRow, showErrors }),
    [updateRow, moveRow, showErrors],
  );

  // Changing the context does not re-render cells, so refresh the description cells whenever error visibility changes
  useEffect(() => {
    gridApi.current?.refreshCells({
      columns: ["description"],
      force: true,
    });
  }, [showErrors]);

  // Rows with a description error, with their position for display
  const errorRows = rowData.flatMap((row, index) => {
    const error = getDescriptionError(row.description);
    return error ? [{ row, index, error }] : [];
  });

  // Validates all rows on save. Errors are only shown once Save finds invalid data
  const handleSave = () => {
    const invalidRows = errorRows.map(({ row }) => row);

    if (invalidRows.length === 0) {
      setShowErrors(false);
      setStatus("Changes saved");
      return;
    }

    setShowErrors(true);
    setStatus(
      `${invalidRows.length} ${invalidRows.length === 1 ? "row has" : "rows have"} errors. Fix them and save again.`,
    );

    // Move focus to the first invalid description cell so keyboard users can fix it
    const api = gridApi.current;
    const rowIndex = api?.getRowNode(String(invalidRows[0].id))?.rowIndex;
    if (api && rowIndex != null) {
      api.setFocusedCell(rowIndex, "description");
    }
  };

  return (
    <div>
      <title>AG Grid Community Component | Carbon Playground</title>
      <h1>AG Grid Community Component</h1>
      <Button variantType="secondary" onClick={addRow} mb={2}>
        Add row
      </Button>
      <p className="sr-only" role="status">
        {status}
      </p>
      <div id="myGrid" style={{ height: "500px" }}>
        <AgGridReact<RowData>
          onGridReady={({ api }) => {
            gridApi.current = api;
          }}
          // Needed for mobile. Ensures all columns are rendered even if they are not visible in the viewport.
          suppressColumnVirtualisation
          ensureDomOrder
          rowData={rowData}
          columnDefs={columnDefs}
          context={gridContext}
          getRowId={({ data }) => String(data.id)}
          onCellKeyDown={(event) => {
            if (!("column" in event)) return;
            handleTriggerCellKeyDown(event);
            handleTextboxCellKeyDown(event);
          }}
          onCellEditingStarted={handleCellEditingStarted}
          onRowDragEnd={handleRowDragEnd}
          onRowDataUpdated={refreshActionsCells}
          invalidEditValueMode={"block"}
        />
      </div>
      <Button variantType="primary" onClick={handleSave} mt={2}>
        Save
      </Button>
      {/* Debugging only: shows the errors currently displayed and the data that would be saved */}
      <section className="output-panel" aria-label="Output">
        <h2 className="output-panel-heading">Output</h2>
        {showErrors && errorRows.length > 0 && (
          <div className="output-panel-errors">
            <h3>Errors ({errorRows.length})</h3>
            <ul>
              {errorRows.map(({ row, index, error }) => (
                <li key={row.id}>{`Row ${index + 1}: ${error}`}</li>
              ))}
            </ul>
          </div>
        )}
        <h3>Data</h3>
        <pre className="output-panel-data">
          {JSON.stringify(rowData, null, 2)}
        </pre>
      </section>
    </div>
  );
}

export default AGGridCommunity;
