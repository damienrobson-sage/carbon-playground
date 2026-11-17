import Box from "carbon-react/esm/components/box";
import Typography from "carbon-react/esm/components/typography";
import {
  VerticalMenu,
  VerticalMenuItem,
} from "carbon-react/lib/components/vertical-menu";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import BulkSelection from "./elements/BulkSelection";
import CheckYourAnswers from "./elements/CheckYourAnswers";
import FormErrors from "./elements/FormErrors";
import AGGridCommunity from "./elements/AGGridCommunity/AGGridCommunity";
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
];

function Home() {
  return (
    <>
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
    </>
  );
}

const App = () => {
  return (
    <main style={{ backgroundColor: "rgb(38,38,38)" }}>
      <title>Carbon Playground</title>
      <Box
        margin="var(--spacing200)"
        display="flex"
        flexDirection="column"
        gap="var(--spacing100)"
        minWidth="320px"
        m={0}
      >
        <BrowserRouter>
          <Box display="flex" gap={2} flexDirection={"row"}>
            <Box height="100vh">
              <VerticalMenu>
                <Box width="100%" display="flex" justifyContent="center" py={2}>
                  <Typography
                    variant="h1"
                    color="white"
                    textDecoration="underline"
                  >
                    Carbon Playground
                  </Typography>
                </Box>
                {demos
                  .sort((a, b) => a.title.localeCompare(b.title))
                  .map((demo) => (
                    <VerticalMenuItem
                      key={demo.to}
                      title={demo.title}
                      component={Link}
                      to={demo.to}
                    ></VerticalMenuItem>
                  ))}
              </VerticalMenu>
            </Box>
            <div
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid darkgray",
                borderRadius: "var(--spacing100)",
                padding: "var(--spacing100)",
                paddingTop: "var(--spacing200)",
                paddingBottom: "var(--spacing200)",
                width: "100%",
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
                <Route path="/tree-view" element={<TreeViewItemComponent />} />
              </Routes>
            </div>
          </Box>
        </BrowserRouter>
      </Box>
    </main>
  );
};

export default App;
