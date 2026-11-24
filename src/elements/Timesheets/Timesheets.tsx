import { Accordion } from "carbon-react/lib/components/accordion";
import Box from "carbon-react/esm/components/box";
import Button from "carbon-react/lib/components/button/__next__";
import Icon from "carbon-react/lib/components/icon";
import NavigationBar from "carbon-react/lib/components/navigation-bar";
import Typography from "carbon-react/esm/components/typography";
import Textbox from "carbon-react/lib/components/textbox";
import { useEffect, useId, useRef, useState } from "react";
import styles from "./Timesheets.module.css";
import sharedStyles from "../style.module.css";

// Mount an empty region first, then announce complete messages after updates settle.
const LiveAnnouncement = ({ message }: { message: string }) => {
  const [announcement, setAnnouncement] = useState("");
  const lastMessage = useRef(message);

  useEffect(() => {
    if (message === lastMessage.current) return;
    const timeout = window.setTimeout(() => {
      lastMessage.current = message;
      setAnnouncement(message);
    }, 400);
    return () => window.clearTimeout(timeout);
  }, [message]);

  return (
    <span
      className={sharedStyles["sr-only"]}
      aria-live="polite"
      aria-atomic="true"
    >
      {announcement}
    </span>
  );
};

const WEEK_COMMENCING = "2026-11-02";
const TIME_ENTRY_PATTERN = /^[0-9]{2,}:[0-5][0-9]$/;
const UNITS_ENTRY_PATTERN = /^[0-9]+(?:\.[0-9]+)?$/;
const dayDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "2-digit",
  timeZone: "UTC",
});

const PAY_TYPES = [
  {
    id: "pay-type-1",
    name: "Daily Time",
    inputFrequency: "DAILY",
    inputMethod: "TIME",
  },
  {
    id: "pay-type-2",
    name: "Daily Units",
    inputFrequency: "DAILY",
    inputMethod: "UNITS",
  },
  {
    id: "pay-type-3",
    name: "Weekly Time",
    inputFrequency: "WEEKLY",
    inputMethod: "TIME",
  },
  {
    id: "pay-type-4",
    name: "Weekly Units",
    inputFrequency: "WEEKLY",
    inputMethod: "UNITS",
  },
] as const;

type TimesheetItem = {
  id: string;
  payTypeId: (typeof PAY_TYPES)[number]["id"];
  weekCommencing: string;
  entries: string[];
};

type EmployeeTimesheets = {
  id: string;
  firstname: string;
  surname: string;
  services: string[];
  items: TimesheetItem[];
};

const TIMESHEETS: EmployeeTimesheets[] = [
  {
    id: "employment-1",
    firstname: "Eric",
    surname: "Morecambe",
    services: ["TIMESHEETS"],
    items: [
      {
        id: "eric-daily-time",
        payTypeId: "pay-type-1",
        weekCommencing: WEEK_COMMENCING,
        entries: [
          "07:30",
          "08:00",
          "07:30",
          "08:00",
          "06:00",
          "00:00",
          "00:00",
        ],
      },
      {
        id: "eric-daily-units",
        payTypeId: "pay-type-2",
        weekCommencing: WEEK_COMMENCING,
        entries: ["5", "5.5", "4", "6", "3.5", "0", "0"],
      },
      {
        id: "eric-weekly-time",
        payTypeId: "pay-type-3",
        weekCommencing: WEEK_COMMENCING,
        entries: ["37:00"],
      },
      {
        id: "eric-weekly-units",
        payTypeId: "pay-type-4",
        weekCommencing: WEEK_COMMENCING,
        entries: ["24"],
      },
    ],
  },
  {
    id: "employment-2",
    firstname: "Ernie",
    surname: "Wise",
    services: ["TIMESHEETS"],
    items: [
      {
        id: "ernie-daily-time",
        payTypeId: "pay-type-1",
        weekCommencing: WEEK_COMMENCING,
        entries: [
          "08:00",
          "08:00",
          "08:00",
          "08:00",
          "08:00",
          "00:00",
          "00:00",
        ],
      },
      {
        id: "ernie-daily-units",
        payTypeId: "pay-type-2",
        weekCommencing: WEEK_COMMENCING,
        entries: ["2", "3", "4", "5", "6", "0", "0"],
      },
      {
        id: "ernie-weekly-time",
        payTypeId: "pay-type-3",
        weekCommencing: WEEK_COMMENCING,
        entries: ["40:00"],
      },
      {
        id: "ernie-weekly-units",
        payTypeId: "pay-type-4",
        weekCommencing: WEEK_COMMENCING,
        entries: ["20"],
      },
    ],
  },
];

const TimesheetAccordion = ({
  mode,
  payType,
  schedule,
  weekCommencing,
  entries,
  setEntries,
}: {
  mode: "time" | "units";
  payType: string;
  schedule: "daily" | "weekly";
  weekCommencing: string;
  entries: string[];
  setEntries: (update: (previous: string[]) => string[]) => void;
}) => {
  const isTime = mode === "time";
  const isDaily = schedule === "daily";
  const emptyValue = isTime ? "00:00" : "0";
  const entryPattern = isTime ? TIME_ENTRY_PATTERN : UNITS_ENTRY_PATTERN;
  const [expanded, setExpanded] = useState(true);
  const [touched, setTouched] = useState<boolean[]>(() =>
    Array(isDaily ? 7 : 1).fill(false),
  );
  const inputId = useId();
  const total = entries.reduce((sum, entry) => {
    if (!entryPattern.test(entry)) return sum;
    if (!isTime)
      return Number.isFinite(Number(entry)) ? sum + Number(entry) : sum;
    const [hours, minutes] = entry.split(":").map(Number);
    return sum + hours * 60 + minutes;
  }, 0);
  const formattedTotal = isTime
    ? `${Math.floor(total / 60)
        .toString()
        .padStart(2, "0")}:${(total % 60).toString().padStart(2, "0")}`
    : String(Number(total.toFixed(10)));
  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  const weekStart = new Date(`${weekCommencing}T00:00:00Z`);
  const weekEnd = new Date(weekStart);
  weekEnd.setUTCDate(weekEnd.getUTCDate() + 6);
  const weekRange = `${dayDateFormatter.format(weekStart).replaceAll(" ", "-")} to ${dayDateFormatter.format(weekEnd).replaceAll(" ", "-")}`;
  const labels = isDaily
    ? days.map((day, index) => {
        const date = new Date(`${weekCommencing}T00:00:00Z`);
        date.setUTCDate(date.getUTCDate() + index);
        return `${day} (${dayDateFormatter.format(date).replaceAll(" ", "-")})`;
      })
    : [weekRange];
  const totalLabel = `Total ${isTime ? "time" : "units"}: ${isTime ? `${Math.floor(total / 60)} hours, ${total % 60} minutes` : formattedTotal}.`;

  return (
    <>
      <LiveAnnouncement message={`${payType}. ${totalLabel}`} />
      <Accordion
        title={
          <span className={styles.accordionTitle} id={`accordion-${inputId}`}>
            <span aria-label={`Pay type: ${payType}.`}>{payType}</span>
            <span className={styles.accordionTotal} aria-label={totalLabel}>
              {totalLabel}
            </span>
          </span>
        }
        iconAlign="right"
        size="small"
        expanded={expanded}
        onChange={() => setExpanded((previous) => !previous)}
      >
        <div className={styles.daysContainer}>
          <Typography id={`${inputId}-instructions`} mb={2}>
            {isTime
              ? `Enter ${isDaily ? "daily" : "weekly"} hours and minutes in hh:mm format (for example, 07:30). Use 00:00 for no time worked.`
              : `Enter ${isDaily ? "daily" : "weekly"} units as a number (for example, 5 or 2.5). Use 0 for no units.`}
          </Typography>
          <div className={styles.days}>
            {labels.map((label, index) => {
              const fieldId = `${inputId}-${index}`;
              const valid =
                entryPattern.test(entries[index]) &&
                (isTime || Number.isFinite(Number(entries[index])));
              const invalid = touched[index] && entries[index] !== "" && !valid;

              return (
                <div className={styles.day} key={fieldId}>
                  <label className={styles.dayLabel} htmlFor={fieldId}>
                    {label}
                  </label>
                  <div className={styles.entry}>
                    <Textbox
                      maxWidth="10rem"
                      type="text"
                      inputMode={isTime ? "text" : "decimal"}
                      id={fieldId}
                      value={entries[index]}
                      placeholder={emptyValue}
                      pattern={
                        isTime ? "[0-9]{2,}:[0-5][0-9]" : "[0-9]+([.][0-9]+)?"
                      }
                      aria-invalid={invalid || undefined}
                      aria-describedby={`${inputId}-instructions${invalid ? ` ${fieldId}-error` : ""}`}
                      onChange={(event) => {
                        const value = event.target.value;
                        setEntries((previous) =>
                          previous.map((entry, i) =>
                            i === index ? value : entry,
                          ),
                        );
                      }}
                      onBlur={() => {
                        setTouched((previous) =>
                          previous.map((value, i) =>
                            i === index ? true : value,
                          ),
                        );
                        setEntries((previous) =>
                          previous.map((entry, i) =>
                            i === index && entry === "" ? emptyValue : entry,
                          ),
                        );
                      }}
                    />
                    {invalid && (
                      <span id={`${fieldId}-error`} role="alert">
                        {isTime
                          ? "Enter hh:mm with minutes from 00 to 59."
                          : "Enter a number of units, such as 5 or 2.5."}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Accordion>
    </>
  );
};

const Timesheets = () => {
  const [viewMode] = useState<"accordion" | "table">("accordion");
  const [employees, setEmployees] = useState(TIMESHEETS);
  const [employeeIndex, setEmployeeIndex] = useState(0);
  const employee = employees[employeeIndex];
  const employeeName = `${employee.firstname} ${employee.surname}`;
  const pageHeading = `Timesheets for ${employeeName}`;

  return (
    <>
      <NavigationBar variant="black">Black variant</NavigationBar>
      <Box id="container" mx={4} my={2}>
        <LiveAnnouncement message={pageHeading} />
        <Typography as="h1" variant="h1" id="timesheet-heading">
          {pageHeading}
        </Typography>
        <Box
          id="control-row"
          my={2}
          display="flex"
          justifyContent="space-between"
          flexDirection="row"
          flexWrap="wrap"
          gap={2}
          alignItems="center"
        >
          <Box
            display="flex"
            flexDirection="row"
            alignItems="center"
            gap={2}
            width="100%"
          >
            <Typography mb={0} className={styles["week-commencing"]}>
              Week commencing <strong>Monday 2nd November 2026</strong>
            </Typography>

            <Box
              flexWrap="wrap"
              gap={3}
              width="100%"
              alignItems="center"
              justifyContent="flex-end"
              className={styles["fullscreen-controls"]}
            >
              <Button
                variantType="subtle"
                disabled={employeeIndex === 0}
                aria-label="Previous Employee"
                onClick={() => setEmployeeIndex((index) => index - 1)}
              >
                <Icon type="chevron_left" />
                <span>
                  Previous
                  <span className={styles.employeeButtonSuffix}> Employee</span>
                </span>
              </Button>
              <Button
                variantType="subtle"
                disabled={employeeIndex === employees.length - 1}
                aria-label="Next Employee"
                onClick={() => setEmployeeIndex((index) => index + 1)}
              >
                <span>
                  Next
                  <span className={styles.employeeButtonSuffix}> Employee</span>
                </span>
                <Icon type="chevron_right" />
              </Button>
            </Box>
          </Box>

          <Box
            flexWrap="wrap"
            gap={3}
            width="100%"
            alignItems="center"
            justifyContent="space-around"
            className={styles["responsive-controls"]}
          >
            <Button
              variantType="subtle"
              disabled={employeeIndex === 0}
              aria-label="Previous Employee"
              onClick={() => setEmployeeIndex((index) => index - 1)}
            >
              <Icon type="chevron_left" />
              <span>
                Previous
                <span className={styles.employeeButtonSuffix}> Employee</span>
              </span>
            </Button>
            <Button
              variantType="subtle"
              disabled={employeeIndex === employees.length - 1}
              aria-label="Next Employee"
              onClick={() => setEmployeeIndex((index) => index + 1)}
            >
              <span>
                Next
                <span className={styles.employeeButtonSuffix}> Employee</span>
              </span>
              <Icon type="chevron_right" />
            </Button>
          </Box>
        </Box>
        <div
          style={{
            marginTop: "16px",
            marginBottom: "16px",
            border: "1px solid #ccc",
          }}
        ></div>
        <Box id="timesheet-elements">
          {viewMode === "accordion" ? (
            <>
              <Typography id="timesheet-instructions" mb={2}>
                Enter time in hh:mm format or units as a number, as indicated
                for each pay type. Daily entries are added to the weekly total;
                weekly pay types have a single entry for the displayed date
                range. Totals include valid entries only.
              </Typography>

              {employee.items.map((item) => {
                const type = PAY_TYPES.find(
                  (payType) => payType.id === item.payTypeId,
                );
                if (!type) return null;

                return (
                  <TimesheetAccordion
                    key={item.id}
                    payType={type.name}
                    mode={type.inputMethod === "TIME" ? "time" : "units"}
                    schedule={
                      type.inputFrequency === "DAILY" ? "daily" : "weekly"
                    }
                    weekCommencing={item.weekCommencing}
                    entries={item.entries}
                    setEntries={(update) =>
                      setEmployees((previous) =>
                        previous.map((person) =>
                          person.id === employee.id
                            ? {
                                ...person,
                                items: person.items.map((row) =>
                                  row.id === item.id
                                    ? { ...row, entries: update(row.entries) }
                                    : row,
                                ),
                              }
                            : person,
                        ),
                      )
                    }
                  />
                );
              })}
            </>
          ) : (
            <Typography>Table View</Typography>
          )}
        </Box>
      </Box>
    </>
  );
};

export default Timesheets;
