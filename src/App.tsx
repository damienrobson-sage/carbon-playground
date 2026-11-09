import Box from "carbon-react/esm/components/box";
import Typography from "carbon-react/esm/components/typography";
import Message from "carbon-react/esm/components/message";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import BulkSelection from "./elements/BulkSelection";
import CheckYourAnswers from "./elements/CheckYourAnswers";
import FormErrors from "./elements/FormErrors";
import AGGridCommunity from "./elements/AGGridCommunity/AGGridCommunity";

function Home() {
  return (
    <>
      <h1>Home</h1>
      <Typography variant="h1">Hello Carbon 👋</Typography>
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
    <main>
      <Box
        margin="var(--spacing200)"
        display="flex"
        flexDirection="column"
        gap="var(--spacing100)"
        minWidth="320px"
      >
        <title>Carbon Playground</title>
        <BrowserRouter>
          <nav style={{ display: "flex", gap: "1rem" }}>
            <Link to="/">Home</Link>
            <Link to="/bulk-selection">Bulk Selection</Link>
            <Link to="/check-your-answers">Check Your Answers</Link>
            <Link to="/form-errors">Form Errors</Link>
            <Link to="/ag-grid-community">AG Grid Community</Link>
          </nav>

          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/bulk-selection" element={<BulkSelection />} />
            <Route path="/check-your-answers" element={<CheckYourAnswers />} />
            <Route path="/form-errors" element={<FormErrors />} />
            <Route path="/ag-grid-community" element={<AGGridCommunity />} />
          </Routes>
        </BrowserRouter>
      </Box>
    </main>
  );
};

export default App;
