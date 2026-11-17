import Box from "carbon-react/esm/components/box";
import Typography from "carbon-react/esm/components/typography";
import Message from "carbon-react/esm/components/message";
import {
  VerticalMenu,
  VerticalMenuItem,
} from "carbon-react/lib/components/vertical-menu";
import { BrowserRouter, Routes, Route, Link, Outlet } from "react-router-dom";

import BulkSelection from "./elements/BulkSelection";
import CheckYourAnswers from "./elements/CheckYourAnswers";
import FormErrors from "./elements/FormErrors";
import AGGridCommunity from "./elements/AGGridCommunity/AGGridCommunity";
import TreeViewItemComponent from "./elements/TreeView/TreeView";

function Home() {
  return (
    <>
      <h2>Home</h2>
      <Typography variant="h3">Hello Carbon 👋</Typography>
      <Message variant="warning">
        <Typography variant="b" m={0}>
          Edit the <code>package.json</code> file manually and reinstall to
          update the versions of any packages if needed.
        </Typography>
      </Message>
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
                <VerticalMenuItem
                  title="Home"
                  component={Link}
                  to="/"
                ></VerticalMenuItem>
                <VerticalMenuItem
                  title="Bulk Selection"
                  component={Link}
                  to="/bulk-selection"
                ></VerticalMenuItem>
                <VerticalMenuItem
                  title="Check Your Answers"
                  component={Link}
                  to="/check-your-answers"
                ></VerticalMenuItem>
                <VerticalMenuItem
                  title="Form Errors"
                  component={Link}
                  to="/form-errors"
                ></VerticalMenuItem>
                <VerticalMenuItem
                  title="AG Grid Community"
                  component={Link}
                  to="/ag-grid-community"
                ></VerticalMenuItem>
                <VerticalMenuItem
                  title="Tree View"
                  component={Link}
                  to="/tree-view"
                ></VerticalMenuItem>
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
