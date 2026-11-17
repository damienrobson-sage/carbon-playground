import Box from "carbon-react/esm/components/box";
import Button, {
  type ButtonProps,
} from "carbon-react/lib/components/button/__next__";
import { Checkbox } from "carbon-react/lib/components/checkbox";
import {
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
} from "carbon-react/lib/components/table";
import MultiActionButton from "carbon-react/lib/components/multi-action-button";
import { useState } from "react";

const BulkSelection = () => {
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [batchModeActive, setBatchModeActive] = useState(false);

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
  const cancelButtonProps: ButtonProps = {
    onClick: () => {
      setSelectedRows([]);
      setBatchModeActive(false);
    },
    type: "button",
    variant: "default",
    variantType: "tertiary",
  };

  const confirmButtonProps: ButtonProps = {
    onClick: () => {
      setBatchModeActive(true);
    },
    type: "button",
    variant: "default",
    variantType: "primary",
  };

  return (
    <>
      <h2>Bulk Selection</h2>

      <Box
        as="section"
        role="region"
        display="flex"
        gap={3}
        aria-label="Bulk Actions"
      >
        <Box
          display="flex"
          justifyContent="flex-start"
          alignItems="center"
          gap={3}
        >
          <Button
            aria-controls="employee-selection"
            {...(batchModeActive ? cancelButtonProps : confirmButtonProps)}
            mb={2}
          >
            {batchModeActive ? "Cancel Selection" : "Select Employees"}
          </Button>

          {batchModeActive && (
            <div id="employee-selection-help">
              Select employees using the checkboxes, or select all employees.
            </div>
          )}
        </Box>

        <Box
          display="flex"
          alignItems="center"
          justifyContent="flex-start"
          flex={1}
          gap={2}
        >
          <span role="status" aria-atomic="true">
            {batchModeActive &&
              `${selectedRows.length} ${selectedRows.length === 1 ? "employee" : "employees"} selected`}
          </span>
          {batchModeActive && (
            <>
              <MultiActionButton
                text="Bulk Actions"
                aria-describedby="employee-selection-help"
                disabled={selectedRows.length === 0}
              >
                <Button onClick={() => console.log("Add Finish Date")}>
                  Add Finish Date
                </Button>
                <Button onClick={() => console.log("Edit Payslip Message")}>
                  Edit Payslip Message
                </Button>
              </MultiActionButton>
              {selectedRows.length === 0 && (
                <p>Select at least one employee to enable bulk actions.</p>
              )}
            </>
          )}
        </Box>
      </Box>

      <div id="employee-selection">
        <Table>
          <caption>Employee List</caption>
          <TableHead>
            <TableRow id="ft-header-row">
              {batchModeActive && (
                <TableHeader scope="col">
                  <Checkbox
                    aria-label="Select all employees"
                    aria-describedby="employee-selection-help"
                    checked={selectAll}
                    indeterminate={selectedRows.length > 0 && !selectAll}
                    onChange={handleSelectAllRows}
                    size="small"
                  />
                </TableHeader>
              )}
              <TableHeader id="ft-header-1" scope="col">
                Name
              </TableHeader>
              <TableHeader id="ft-header-2" scope="col">
                Location
              </TableHeader>
              <TableHeader id="ft-header-3" scope="col">
                Relationship Status
              </TableHeader>
              <TableHeader id="ft-header-4" scope="col">
                Dependants
              </TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow id="ft-row-1">
              {batchModeActive && (
                <TableCell>
                  <Checkbox
                    aria-label="Select John Doe"
                    checked={selectedRows.includes("one")}
                    onChange={() => handleSelectRow("one")}
                    size="small"
                  />
                </TableCell>
              )}
              <TableCell id="ft-row-1-cell-1">John Doe</TableCell>
              <TableCell id="ft-row-1-cell-2">London</TableCell>
              <TableCell id="ft-row-1-cell-3">Single</TableCell>
              <TableCell>0</TableCell>
            </TableRow>
            <TableRow id="ft-row-2">
              {batchModeActive && (
                <TableCell>
                  <Checkbox
                    aria-label="Select Jane Doe"
                    checked={selectedRows.includes("two")}
                    onChange={() => handleSelectRow("two")}
                    size="small"
                  />
                </TableCell>
              )}
              <TableCell id="ft-row-2-cell-1">Jane Doe</TableCell>
              <TableCell id="ft-row-2-cell-2">York</TableCell>
              <TableCell id="ft-row-2-cell-3">Married</TableCell>
              <TableCell>2</TableCell>
            </TableRow>
            <TableRow id="ft-row-3">
              {batchModeActive && (
                <TableCell>
                  <Checkbox
                    aria-label="Select John Smith"
                    checked={selectedRows.includes("three")}
                    onChange={() => handleSelectRow("three")}
                    size="small"
                  />
                </TableCell>
              )}
              <TableCell id="ft-row-3-cell-1">John Smith</TableCell>
              <TableCell id="ft-row-3-cell-2">Edinburgh</TableCell>
              <TableCell id="ft-row-3-cell-3">Single</TableCell>
              <TableCell>1</TableCell>
            </TableRow>
            <TableRow id="ft-row-4">
              {batchModeActive && (
                <TableCell>
                  <Checkbox
                    aria-label="Select Jane Smith"
                    checked={selectedRows.includes("four")}
                    onChange={() => handleSelectRow("four")}
                    size="small"
                  />
                </TableCell>
              )}
              <TableCell id="ft-row-4-cell-1">Jane Smith</TableCell>
              <TableCell id="ft-row-4-cell-2">Newcastle</TableCell>
              <TableCell id="ft-row-4-cell-3">Married</TableCell>
              <TableCell>5</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </>
  );
};

export default BulkSelection;
