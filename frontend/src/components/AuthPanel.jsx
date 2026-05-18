import { useState } from "react";
import { api } from "../api";

// initial form state 
const initialFormState = {
  username: "",
  email: "",
  age: "",
  password: "",
  confirmPassword: "",
};

export default function AuthPanel({ onAuthSuccess }) {
  // "login" and "signup" share the same component,
  // so mode decides which version of the form we show.
  const [mode, setMode] = useState("login");

  // Stores all form input values in one object.
  const [formData, setFormData] = useState(initialFormState);

  // Used to disable the button while a request is in progress.
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Holds any validation or server error message.
  const [errorMessage, setErrorMessage] = useState("");

  // Update the matching field whenever the user types.
  function handleInputChange(event) {
    const { name, value } = event.target;
    setFormData((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  }

  // Switch between login and signup, and reset the form each time.
  function changeMode(nextMode) {
    setMode(nextMode);
    setErrorMessage("");
    setFormData(initialFormState);
  }

  // Check form values before making an API call.
  function validateForm() {
    if (!formData.username || !formData.password) {
      return "Username and password are required.";
    }

    if (mode === "signup") {
      if (!formData.email) {
        return "Email is required.";
      }

      if (!formData.age) {
        return "Age is required.";
      }

      const parsedAge = Number(formData.age);
      if (!Number.isInteger(parsedAge) || parsedAge <= 0) {
        return "Age must be a valid positive whole number.";
      }

      if (formData.password !== formData.confirmPassword) {
        return "Passwords do not match.";
      }
    }

    return "";
  }

  // Submit either a login or signup request depending on the current mode.
  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");

    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setIsSubmitting(true);

    try {
      let response;

      if (mode === "login") {
        response = await api.login({
          username: formData.username,
          password: formData.password,
        });
      } else {
        response = await api.signup({
          username: formData.username,
          email: formData.email,
          age: Number(formData.age),
          password: formData.password,
        });
      }

      onAuthSuccess(response.user);
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  const isLoginMode = mode === "login";

  return (
    <div className="auth-shell">
      <div className="form-section auth-card">
        <h2>{isLoginMode ? "Login" : "Sign Up"}</h2>

        <p className="auth-subtext">
          {isLoginMode
            ? "Sign in to access your media tracker."
            : "Create a new account."}
        </p>

        {errorMessage && <div className="msg error">{errorMessage}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid auth-grid">
            <input
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              placeholder="Username"
              autoComplete="username"
            />

            {!isLoginMode && (
              <>
                <input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Email"
                  autoComplete="email"
                />

                <input
                  name="age"
                  type="number"
                  min="1"
                  value={formData.age}
                  onChange={handleInputChange}
                  placeholder="Age"
                />
              </>
            )}

            <input
              name="password"
              type="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="Password"
              autoComplete={isLoginMode ? "current-password" : "new-password"}
            />

            {!isLoginMode && (
              <input
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                placeholder="Confirm Password"
                autoComplete="new-password"
              />
            )}
          </div>

          <div className="form-actions">
            <button
              className="btn btn-primary"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Please wait..."
                : isLoginMode
                ? "Login"
                : "Create Account"}
            </button>
          </div>
        </form>

        <div className="auth-toggle">
          {isLoginMode ? (
            <p>
              Don&apos;t have an account?{" "}
              <button
                type="button"
                className="auth-link"
                onClick={() => changeMode("signup")}
              >
                Sign up
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{" "}
              <button
                type="button"
                className="auth-link"
                onClick={() => changeMode("login")}
              >
                Login
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}