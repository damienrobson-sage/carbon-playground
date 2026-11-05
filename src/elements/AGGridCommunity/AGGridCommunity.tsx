import {
  AllCommunityModule,
  type CellKeyDownEvent,
  type ColDef,
  type ICellRendererParams,
  ModuleRegistry,
  type NewValueParams,
  type SuppressKeyboardEventParams,
} from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";
import {
  ActionPopover,
  ActionPopoverDivider,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import { Option, Select } from "carbon-react/lib/components/select";
import { useCallback, useMemo, useState } from "react";

import "./AGGridCommunity.css";

ModuleRegistry.registerModules([AllCommunityModule]);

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

interface GridContext {
  updateRow: (id: number, changes: Partial<RowData>) => void;
}

const CODE_OPTIONS = ["001", "002", "003", "004", "005"];
const VAT_OPTIONS = [
  { value: "0", label: "0%" },
  { value: "20", label: "20%" },
  { value: "5", label: "5%" },
  { value: "10", label: "10%" },
];

/** Keys that open a Select when its grid cell is focused. */
const OPEN_KEYS = new Set(["Enter", " ", "ArrowDown"]);

/** Elements that open a popup on click: the Carbon Select and ActionPopover. */
const TRIGGER_SELECTOR = '[role="combobox"], [aria-haspopup]';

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
  if (!(keyEvent instanceof KeyboardEvent)) return;
  if (!(keyEvent.target instanceof HTMLElement)) return;

  if (isTriggerTarget(keyEvent.target)) {
    if (keyEvent.key === "Escape" && event.rowIndex != null) {
      event.api.setFocusedCell(event.rowIndex, event.column.getColId());
    }
    return;
  }

  if (!OPEN_KEYS.has(keyEvent.key)) return;

  const trigger = keyEvent.target.querySelector<HTMLElement>(TRIGGER_SELECTOR);
  if (!trigger) return;

  keyEvent.preventDefault();
  trigger.focus();
  trigger.click();
};

/** Returns focus to a cell once its popup has closed. */
const focusCell = (params: ICellRendererParams<RowData>) => {
  const { api, column, node } = params;
  if (!column || node.rowIndex == null) return;

  // Deferred so it runs after the popup has restored its own focus.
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
  if (!next) return;

  setTimeout(() => api.setFocusedCell(node.rowIndex!, next.getColId()));
};

const MIN_DESCRIPTION_LENGTH = 3;

const getDescriptionError = (
  value: string | null | undefined,
): string | null => {
  const text = (value ?? "").trim();
  return text.length > 0 && text.length < MIN_DESCRIPTION_LENGTH
    ? `Description must be at least ${MIN_DESCRIPTION_LENGTH} characters`
    : null;
};

const DescriptionRenderer = ({
  value,
  node,
}: ICellRendererParams<RowData, string>) => {
  const error = getDescriptionError(value);

  return (
    <>
      <span>{value}</span>
      {/* The live region stays mounted. Each value gets its own keyed message, so a repeated error is re-announced. */}
      <span className="sr-only">
        {error && <span key={`${node.id}-${value}`}>{error}</span>}
      </span>
    </>
  );
};

const trackDescriptionValidity = () => {
  const cell = document.querySelector<HTMLElement>(
    '[col-id="description"].ag-cell-inline-editing',
  );
  const input = cell?.querySelector("input");
  if (!cell || !input) {
    return;
  }

  // Created before any error exists, so each inserted message is announced.
  const liveRegion = document.createElement("span");
  liveRegion.className = "sr-only description-edit-live";
  liveRegion.setAttribute("aria-live", "assertive");
  cell.appendChild(liveRegion);

  let errorId = 0;
  const update = () => {
    const message = getDescriptionError(input.value);
    input.toggleAttribute("invalid", message !== null);
    cell.classList.toggle("description-invalid", message !== null);

    liveRegion.replaceChildren();
    if (message) {
      errorId += 1;
      const error = document.createElement("span");
      error.id = `description-error-${errorId}`;
      error.textContent = message;
      liveRegion.appendChild(error);
    }
  };

  input.addEventListener("input", update);
  update();
};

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

const handleCellEditingStarted = () => {
  placeCaretAtEnd();
  trackDescriptionValidity();
};

const clearDescriptionEditState = () => {
  document
    .querySelectorAll(".description-edit-live")
    .forEach((element) => element.remove());
};

const calculateTotal = ({ quantity, rate, vat }: RowData): number =>
  quantity * rate * (1 + vat / 100);

const CodeSelectRenderer = (params: ICellRendererParams<RowData, string>) => {
  const { value, data, context, node } = params;
  const { updateRow } = context as GridContext;
  if (!data) return null;

  return (
    <Select
      aria-label={`Code, row ${(node.rowIndex ?? 0) + 1}`}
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
  );
};

const VatSelectRenderer = (params: ICellRendererParams<RowData, number>) => {
  const { value, data, context, node } = params;
  const { updateRow } = context as GridContext;
  if (!data) return null;

  return (
    <Select
      aria-label={`VAT rate, row ${(node.rowIndex ?? 0) + 1}`}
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
  );
};

const RowActionComponent = (params: ICellRendererParams<RowData>) => {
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
      <ActionPopoverItem icon="settings">Manage invoices</ActionPopoverItem>
    </ActionPopover>
  );
};

const columnDefs: ColDef<RowData>[] = [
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
    editable: true,
    cellRenderer: DescriptionRenderer,
    cellClassRules: {
      "description-invalid": ({ value }) => getDescriptionError(value) !== null,
    },
    onCellValueChanged: (event: NewValueParams<RowData>) => {
      (event.context as GridContext).updateRow(event.data.id, {
        description: event.newValue,
      });
    },
  },
  {
    field: "quantity",
    headerName: "Quantity",
    cellDataType: "number",
    editable: true,
    onCellValueChanged: (event: NewValueParams<RowData>) => {
      (event.context as GridContext).updateRow(event.data.id, {
        quantity: event.newValue,
      });
    },
  },
  {
    field: "rate",
    headerName: "Rate",
    cellDataType: "number",
    editable: true,
    onCellValueChanged: (event: NewValueParams<RowData>) => {
      (event.context as GridContext).updateRow(event.data.id, {
        rate: event.newValue,
      });
    },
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

function AGGridCommunity() {
  const [rowData, setRowData] = useState<RowData[]>([
    {
      id: 1,
      code: "",
      description: "",
      quantity: 0,
      rate: 0,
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

  const gridContext = useMemo<GridContext>(() => ({ updateRow }), [updateRow]);

  return (
    <div>
      <h1>AG Grid Community Component</h1>
      <div id="myGrid" style={{ height: "500px" }}>
        <AgGridReact<RowData>
          rowData={rowData}
          columnDefs={columnDefs}
          context={gridContext}
          getRowId={({ data }) => String(data.id)}
          // rowHeight={45}
          onCellKeyDown={handleTriggerCellKeyDown}
          onCellEditingStarted={handleCellEditingStarted}
          onCellEditingStopped={clearDescriptionEditState}
          invalidEditValueMode={"block"}
        />
      </div>
      <div>{JSON.stringify(rowData)}</div>
    </div>
  );
}

export default AGGridCommunity;
