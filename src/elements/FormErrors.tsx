import Button from "carbon-react/lib/components/button/__next__";
import Form, {
  RequiredFieldsIndicator,
} from "carbon-react/lib/components/form";
import { useState, useRef } from "react";
import Message from "carbon-react/lib/components/message";
import Textbox from "carbon-react/lib/components/textbox";

interface FormData {
  name: string;
  email: string;
}

function FormErrors() {
  const errorContainerRef = useRef<HTMLDivElement | null>(null);
  const [formValues, setFormValues] = useState<FormData>({
    name: "",
    email: "",
  });
  const [formErrors, setFormErrors] = useState<Partial<FormData>>({});

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormValues((prevValues) => ({
      ...prevValues,
      [name]: value,
    }));
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formValues.name) {
      errors.name = "Name is required";
    }
    if (!formValues.email) {
      errors.email = "Email is required";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      // Form is valid, handle submission
    } else {
      errorContainerRef.current?.focus();
    }
  };

  const hasErrors = Object.keys(formErrors).length > 0;

  return (
    <>
      <title>Form Errors | Carbon Playground</title>

      <h1>Form Errors</h1>

      <Form
        saveButton={
          <Button variantType="primary" type="submit">
            Save
          </Button>
        }
        onSubmit={handleSubmit}
      >
        <RequiredFieldsIndicator mb={2}>
          Indicates required information
        </RequiredFieldsIndicator>
        <div
          id="form-errors"
          ref={errorContainerRef}
          tabIndex={hasErrors ? -1 : 0}
          role="alert"
        >
          {hasErrors && formErrors && (
            <Message variant="error" mb={2}>
              <>There are errors in the form:</>
              <ul>
                {Object.keys(formErrors).map((error: string, index: number) => (
                  <li key={index}>
                    <a href={`#${error}`}>
                      {formErrors[error as keyof FormData]}
                    </a>
                  </li>
                ))}
              </ul>
            </Message>
          )}
        </div>
        <Textbox
          label="Name"
          name="name"
          id="name"
          required
          onChange={handleChange}
          value={formValues.name || ""}
          error={formErrors.name ?? ""}
        />
        <Textbox
          label="Email"
          name="email"
          id="email"
          required
          onChange={handleChange}
          value={formValues.email || ""}
          error={formErrors.email ?? ""}
        />
      </Form>
    </>
  );
}

export default FormErrors;
