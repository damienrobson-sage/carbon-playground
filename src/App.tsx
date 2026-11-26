import {
  useNavigate,
  BrowserRouter,
  Routes,
  Route,
  Link,
} from "react-router-dom";
import Box from "carbon-react/esm/components/box";
import Typography from "carbon-react/esm/components/typography";
import useMediaQuery from "carbon-react/esm/hooks/useMediaQuery";
import {
  ResponsiveVerticalMenu,
  ResponsiveVerticalMenuItem,
} from "carbon-react/lib/components/vertical-menu";

import AGGridCommunity from "./elements/AGGridCommunity/AGGridCommunity";
import BulkSelection from "./elements/BulkSelection";
import CheckYourAnswers from "./elements/CheckYourAnswers";
import FormErrors from "./elements/FormErrors";
import MobileColourSchemes from "./elements/MobileColourSchemes/MobileColourSchemes";
import Timesheets from "./elements/Timesheets/Timesheets";
import TreeViewItemComponent from "./elements/TreeView/TreeView";

const demos = [
  {
    title: "Bulk Selection",
    to: "/bulk-selection",
    description: "Selecting and acting on multiple rows at once.",
  },
  {
    title: "Check Your Answers",
    to: "/check-your-answers",
    description: "Reviewing entered form data before submission.",
  },
  {
    title: "Form Errors",
    to: "/form-errors",
    description: "Displaying and summarising form validation errors.",
  },
  {
    title: "AG Grid Community",
    to: "/ag-grid-community",
    description: "Data grid integration with the AG Grid Community edition.",
  },
  {
    title: "Tree View",
    to: "/tree-view",
    description: "Hierarchical, expandable tree of items.",
  },
  {
    title: "Timesheets",
    to: "/timesheets",
    description: "Managing and viewing timesheets.",
  },
  {
    title: "Mobile Colour Schemes",
    to: "/mobile-colour-schemes",
    description: "Exploring mobile colour schemes.",
  },
];

function Home() {
  return (
    <Box>
      <Typography variant="h2" mb={2}>
        Carbon Playground
      </Typography>
      <Typography variant="b">
        A sandbox for trying out Carbon components and patterns. Pick a demo
        from the menu or from the list below.
      </Typography>
      <ul>
        {demos
          .sort((a, b) => a.title.localeCompare(b.title))
          .map((demo) => (
            <li key={demo.to}>
              <Link to={demo.to}>{demo.title}</Link> — {demo.description}
            </li>
          ))}
      </ul>
    </Box>
  );
}

function NavMenu({ isMobile }: { isMobile: boolean }) {
  const navigate = useNavigate();
  const sortedDemos = [...demos].sort((a, b) => a.title.localeCompare(b.title));

  return (
    <ResponsiveVerticalMenu
      height={isMobile ? undefined : "100%"}
      responsiveBreakpoint={768}
    >
      <ResponsiveVerticalMenuItem
        id="carbon-playground"
        label="Home"
        onClick={() => navigate("/")}
      />
      {sortedDemos.map((demo) => (
        <ResponsiveVerticalMenuItem
          key={demo.to}
          id={demo.to}
          label={demo.title}
          onClick={() => navigate(demo.to)}
        />
      ))}
    </ResponsiveVerticalMenu>
  );
}

const App = () => {
  const isMobile = useMediaQuery("(max-width: 768px)") ?? false;

  return (
    <main style={{ backgroundColor: "rgb(38,38,38)" }}>
      <title>Carbon Playground</title>
      <Box
        margin="var(--spacing200)"
        display="flex"
        flexDirection="column"
        gap="var(--spacing100)"
        minWidth="320px"
        height="100dvh"
        m={0}
      >
        <BrowserRouter>
          <Box
            display="flex"
            flexDirection={isMobile ? "column" : "row"}
            flex="1"
            minHeight="0"
          >
            <NavMenu isMobile={isMobile} />
            <div
              id="main-content"
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid darkgray",
                borderRadius: "var(--spacing100)",

                paddingTop: "var(--spacing200)",
                paddingBottom: "var(--spacing200)",
                flex: 1,
                minWidth: 0,
                minHeight: 0,
                overflow: "auto",
                boxSizing: "border-box",
              }}
            >
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/bulk-selection" element={<BulkSelection />} />
                <Route
                  path="/check-your-answers"
                  element={<CheckYourAnswers />}
                />
                <Route path="/form-errors" element={<FormErrors />} />
                <Route
                  path="/ag-grid-community"
                  element={<AGGridCommunity />}
                />
                <Route path="/timesheets" element={<Timesheets />} />
                <Route path="/tree-view" element={<TreeViewItemComponent />} />
                <Route
                  path="/mobile-colour-schemes"
                  element={<MobileColourSchemes />}
                />
              </Routes>
            </div>
          </Box>
        </BrowserRouter>
      </Box>
    </main>
  );
};

export default App;
