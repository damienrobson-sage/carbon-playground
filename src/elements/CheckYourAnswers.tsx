import { useState, type JSX, type ReactNode } from "react";
import Typography from "carbon-react/esm/components/typography";
import Box from "carbon-react/esm/components/box";
import Button from "carbon-react/lib/components/button/__next__";
import { Dl, Dt, Dd } from "carbon-react/lib/components/definition-list";
import Message from "carbon-react/lib/components/message";

import Textbox from "carbon-react/lib/components/textbox";

interface FormData {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  address?: string;
  city?: string;
  postalCode?: string;
}

interface PageData {
  pageTitle: string;
  children: ReactNode;
}

const validatePage = (pageIndex: number, formData: FormData): FormData => {
  const errorSummary: FormData = {};

  switch (pageIndex) {
    case 1:
      if (!formData.firstName)
        errorSummary.firstName = "First Name is required";
      if (!formData.lastName) errorSummary.lastName = "Last Name is required";
      break;
    case 2:
      if (!formData.email) errorSummary.email = "Email is required";
      if (!formData.phoneNumber)
        errorSummary.phoneNumber = "Phone Number is required";
      break;

    case 3:
      if (!formData.address) errorSummary.address = "Address is required";
      if (!formData.city) errorSummary.city = "City is required";
      if (!formData.postalCode)
        errorSummary.postalCode = "Postal Code is required";
      break;

    default:
      return errorSummary;
  }
  return errorSummary;
};

const Page = ({
  pageTitle,
  children,
  pageErrors,
}: PageData & { pageErrors: FormData | null }): JSX.Element => {
  return (
    <div>
      <Typography variant="h2">{pageTitle}</Typography>
      {pageErrors && Object.keys(pageErrors).length > 0 && (
        <Message variant="error" mb={2}>
          <>There are errors in the form:</>
          <ul>
            {Object.keys(pageErrors).map((error: string, index: number) => (
              <li key={index}>
                <a href={`#${error}`}>{pageErrors[error as keyof FormData]}</a>
              </li>
            ))}
          </ul>
        </Message>
      )}
      {children}
    </div>
  );
};

const TextInput = ({
  label,
  value,
  onChange,
  error,
  id,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  id?: string;
}): JSX.Element => {
  return (
    <Box>
      <Textbox
        label={label}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        error={error}
        id={id}
      />
    </Box>
  );
};

function CheckYourAnswers() {
  const [formData, setFormData] = useState<FormData>({});
  const [pageIndex, setPageIndex] = useState<number>(0);
  const [fromSummary, setFromSummary] = useState<boolean>(false);
  const [pageErrors, setPageErrors] = useState<FormData>({});

  const updateFormData = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const pageData: Record<number, JSX.Element> = {
    0: (
      <Page pageTitle="Start Page" pageErrors={null}>
        <Typography variant="p">Welcome to the start page.</Typography>
      </Page>
    ),
    1: (
      <Page pageTitle="Personal Information" pageErrors={pageErrors}>
        <Box my={2}>
          <TextInput
            label="First Name"
            value={formData.firstName || ""}
            onChange={(value) => updateFormData("firstName", value)}
            error={pageErrors.firstName}
            id="firstName"
          />
          <TextInput
            label="Last Name"
            value={formData.lastName || ""}
            onChange={(value) => updateFormData("lastName", value)}
            error={pageErrors.lastName}
            id="lastName"
          />
        </Box>
      </Page>
    ),
    2: (
      <Page pageTitle="Contact Information" pageErrors={pageErrors}>
        <Box my={2}>
          <TextInput
            label="Email"
            value={formData.email || ""}
            onChange={(value) => updateFormData("email", value)}
            error={pageErrors.email}
            id="email"
          />
          <TextInput
            label="Phone Number"
            value={formData.phoneNumber || ""}
            onChange={(value) => updateFormData("phoneNumber", value)}
            error={pageErrors.phoneNumber}
            id="phoneNumber"
          />
        </Box>
      </Page>
    ),
    3: (
      <Page pageTitle="Shipping Information" pageErrors={pageErrors}>
        <Box my={2}>
          <TextInput
            label="Address"
            value={formData.address || ""}
            onChange={(value) => updateFormData("address", value)}
            error={pageErrors.address}
            id="address"
          />
          <TextInput
            label="City"
            value={formData.city || ""}
            onChange={(value) => updateFormData("city", value)}
            error={pageErrors.city}
            id="city"
          />
          <TextInput
            label="Postal Code"
            value={formData.postalCode || ""}
            onChange={(value) => updateFormData("postalCode", value)}
            error={pageErrors.postalCode}
            id="postalCode"
          />
        </Box>
      </Page>
    ),
    4: (
      <Page pageTitle="Review Information" pageErrors={null}>
        <Box my={2}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            flexDirection={"row"}
            p={2}
          >
            <Typography variant="h3">Personal Information</Typography>
            <Button
              onClick={() => {
                setPageIndex(1);
                setFromSummary(true);
              }}
            >
              Edit
            </Button>
          </Box>

          <Box width="320px">
            <Dl>
              <Dt>First Name</Dt>
              <Dd>{formData.firstName}</Dd>
              <Dt>Last Name</Dt>
              <Dd>{formData.lastName}</Dd>
            </Dl>
          </Box>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            flexDirection={"row"}
            p={2}
          >
            <Typography variant="h3">Contact Information</Typography>
            <Button
              onClick={() => {
                setPageIndex(2);
                setFromSummary(true);
              }}
            >
              Edit
            </Button>
          </Box>
          <Box width="320px">
            <Dl>
              <Dt>Email</Dt>
              <Dd>{formData.email}</Dd>
              <Dt>Phone Number</Dt>
              <Dd>{formData.phoneNumber}</Dd>
            </Dl>
          </Box>

          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            flexDirection={"row"}
            p={2}
          >
            <Typography variant="h3">Shipping Information</Typography>
            <Button
              onClick={() => {
                setPageIndex(3);
                setFromSummary(true);
              }}
            >
              Edit
            </Button>
          </Box>
          <Box width="320px">
            <Dl>
              <Dt>Address</Dt>
              <Dd>{formData.address}</Dd>
              <Dt>City</Dt>
              <Dd>{formData.city}</Dd>
              <Dt>Postal Code</Dt>
              <Dd>{formData.postalCode}</Dd>
            </Dl>
          </Box>
        </Box>
      </Page>
    ),
    5: (
      <Page pageTitle="Summary" pageErrors={null}>
        <Message
          mt={2}
          variant="success"
          title="Thank you for your submission."
        />
      </Page>
    ),
  };

  const pageToRender = () => {
    return pageData[pageIndex] || null;
  };

  const handlePageChange = (direction: "next" | "previous") => {
    const errors = validatePage(pageIndex, formData);
    const isPageValid = Object.keys(errors).length === 0;

    if (!isPageValid) {
      setPageErrors(errors);
      return;
    }

    setPageErrors({});

    if (direction === "next" && isPageValid) {
      if (fromSummary) {
        setPageIndex(Object.keys(pageData).length - 1);
      } else {
        setPageIndex((prev) => prev + 1);
      }
    } else if (direction === "previous") {
      setPageIndex((prev) => prev - 1);
    }
    setFromSummary(false);
  };

  return (
    <Box>
      <title>Check Your Answers Component | Carbon Playground</title>

      <Typography variant="h1">Check Your Answers Component</Typography>

      <Box p={2}>
        {pageToRender()}

        {pageIndex < Object.keys(pageData).length - 1 ? (
          <Box mt={3} display="flex" gap={2} justifyContent="flex-end">
            <Button
              onClick={() => handlePageChange("previous")}
              disabled={pageIndex === 0}
            >
              Previous Page
            </Button>
            {pageIndex === Object.keys(pageData).length - 1 ? (
              <Button
                onClick={() => handlePageChange("next")}
                disabled={pageIndex === Object.keys(pageData).length - 1}
              >
                {fromSummary || pageIndex === Object.keys(pageData).length - 2
                  ? `${fromSummary ? "Return to Summary" : "Review Summary"}`
                  : "Next Page"}
              </Button>
            ) : (
              <Button onClick={() => handlePageChange("next")}>
                Next Page
              </Button>
            )}
          </Box>
        ) : (
          <Box mt={3} display="flex" gap={2} justifyContent="flex-end">
            <Button
              onClick={() => {
                setPageIndex(0);
                setFromSummary(false);
                setPageErrors({});
                setFormData({});
              }}
            >
              Start Over
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );
}

export default CheckYourAnswers;
