import Box from "carbon-react/esm/components/box";
import Button from "carbon-react/lib/components/button";
import { Checkbox } from "carbon-react/lib/components/checkbox";
import {
  FlatTable,
  FlatTableHead,
  FlatTableBody,
  FlatTableRow,
  FlatTableHeader,
  FlatTableCell,
} from "carbon-react/lib/components/flat-table";
import MultiActionButton from "carbon-react/lib/components/multi-action-button";
import { useState } from "react";

import styles from "./style.module.css";

const BulkSelection = () => {
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [batchModeActive, setBatchModeActive] = useState(false);

  const ariaInstructions =
    "Bulk selection mode active. Select one or more employees. Bulk action controls are available in the 'Bulk Actions' landmark section via the Rotor.";

  const selectAll = selectedRows.length === 4;

  const handleSelectAllRows = () => {
    const newValue = !selectAll;
    setSelectedRows(newValue ? ["one", "two", "three", "four"] : []);
  };

  const handleSelectRow = (row: string) => {
    setSelectedRows((prev) =>
      prev.includes(row) ? prev.filter((r) => r !== row) : [...prev, row],
    );
  };

  return (
    <>
      <title>Bulk Selection | Carbon Playground</title>
      <h1>Bulk Selection</h1>

      <Box
        as="section"
        role="region"
        display="flex"
        gap={3}
        aria-label="Bulk Actions"
      >
        <Box display="flex" justifyContent="flex-start" alignItems="center">
          {batchModeActive ? (
            <Button
              buttonType="tertiary"
              onClick={() => {
                setSelectedRows([]);
                setBatchModeActive(false);
              }}
            >
              Cancel Selection
            </Button>
          ) : (
            <Button
              buttonType="primary"
              onClick={() => setBatchModeActive(true)}
            >
              Select Employees
            </Button>
          )}

          <div
            id="employee-selection-help"
            className={styles["sr-only"]}
            aria-live="polite"
            aria-atomic="true"
          >
            {batchModeActive ? ariaInstructions : ""}
          </div>
        </Box>

        {batchModeActive && (
          <Box
            display="flex"
            alignItems="center"
            justifyContent="flex-start"
            flex={1}
            gap={2}
          >
            <span role="status" aria-atomic="true">
              {`${selectedRows.length} ${selectedRows.length === 1 ? "employee" : "employees"} selected`}
            </span>
            <MultiActionButton
              text="Bulk Actions"
              aria-describedby="employee-selection-help"
            >
              <Button>Add Finish Date</Button>
              <Button>Edit Payslip Message</Button>
            </MultiActionButton>
          </Box>
        )}
      </Box>

      <FlatTable title="Employees" caption="Employees">
        <FlatTableHead>
          <FlatTableRow>
            {batchModeActive && (
              <FlatTableHeader width={64}>
                <Checkbox
                  aria-label="Select all employees"
                  aria-describedby="employee-selection-help"
                  checked={selectAll}
                  indeterminate={selectedRows.length > 0 && !selectAll}
                  onChange={handleSelectAllRows}
                  size="small"
                />
              </FlatTableHeader>
            )}
            <FlatTableHeader id="ft-header-1">Name</FlatTableHeader>
            <FlatTableHeader id="ft-header-2">Location</FlatTableHeader>
            <FlatTableHeader id="ft-header-3">
              Relationship Status
            </FlatTableHeader>
            <FlatTableHeader id="ft-header-4">Dependants</FlatTableHeader>
          </FlatTableRow>
        </FlatTableHead>
        <FlatTableBody>
          <FlatTableRow
            selected={selectedRows.includes("one")}
            aria-selected={
              batchModeActive ? selectedRows.includes("one") : undefined
            }
          >
            {batchModeActive && (
              <FlatTableCell width={64}>
                <Checkbox
                  aria-label="Select John Doe"
                  checked={selectedRows.includes("one")}
                  onChange={() => handleSelectRow("one")}
                  size="small"
                />
              </FlatTableCell>
            )}
            <FlatTableCell id="ft-row-1-cell-1">John Doe</FlatTableCell>
            <FlatTableCell id="ft-row-1-cell-2">London</FlatTableCell>
            <FlatTableCell id="ft-row-1-cell-3">Single</FlatTableCell>
            <FlatTableCell>0</FlatTableCell>
          </FlatTableRow>
          <FlatTableRow
            selected={selectedRows.includes("two")}
            aria-selected={
              batchModeActive ? selectedRows.includes("two") : undefined
            }
          >
            {batchModeActive && (
              <FlatTableCell width={64}>
                <Checkbox
                  aria-label="Select Jane Doe"
                  checked={selectedRows.includes("two")}
                  onChange={() => handleSelectRow("two")}
                  size="small"
                />
              </FlatTableCell>
            )}
            <FlatTableCell id="ft-row-2-cell-1">Jane Doe</FlatTableCell>
            <FlatTableCell id="ft-row-2-cell-2">York</FlatTableCell>
            <FlatTableCell id="ft-row-2-cell-3">Married</FlatTableCell>
            <FlatTableCell>2</FlatTableCell>
          </FlatTableRow>
          <FlatTableRow
            selected={selectedRows.includes("three")}
            aria-selected={
              batchModeActive ? selectedRows.includes("three") : undefined
            }
          >
            {batchModeActive && (
              <FlatTableCell width={64}>
                <Checkbox
                  aria-label="Select John Smith"
                  checked={selectedRows.includes("three")}
                  onChange={() => handleSelectRow("three")}
                  size="small"
                />
              </FlatTableCell>
            )}
            <FlatTableCell id="ft-row-3-cell-1">John Smith</FlatTableCell>
            <FlatTableCell id="ft-row-3-cell-2">Edinburgh</FlatTableCell>
            <FlatTableCell id="ft-row-3-cell-3">Single</FlatTableCell>
            <FlatTableCell>1</FlatTableCell>
          </FlatTableRow>
          <FlatTableRow
            selected={selectedRows.includes("four")}
            aria-selected={
              batchModeActive ? selectedRows.includes("four") : undefined
            }
          >
            {batchModeActive && (
              <FlatTableCell width={64}>
                <Checkbox
                  aria-label="Select Jane Smith"
                  checked={selectedRows.includes("four")}
                  onChange={() => handleSelectRow("four")}
                  size="small"
                />
              </FlatTableCell>
            )}
            <FlatTableCell id="ft-row-4-cell-1">Jane Smith</FlatTableCell>
            <FlatTableCell id="ft-row-4-cell-2">Newcastle</FlatTableCell>
            <FlatTableCell id="ft-row-4-cell-3">Married</FlatTableCell>
            <FlatTableCell>5</FlatTableCell>
          </FlatTableRow>
        </FlatTableBody>
      </FlatTable>
    </>
  );
};

export default BulkSelection;
