import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import ErrorMessage from "../../../components/ErrorMessage/ErrorMessage";
import FormField from "../../../components/FormField/FormField";
import SuccessMessage from "../../../components/SuccessMessage/SuccessMessage";
import { useForm } from "../../../hooks/useForm";
import { ROUTES } from "../../../routes";
import { resetPassword } from "../../../services/account";
import { MIN_PASSWORD_LENGTH } from "../../../utils/validation";
import styles from "./LoginPage.module.css";

// Opened from a reset link. The part after the # is the token, which browsers never send along
// with the address, so it can't end up in a log.
const ResetPasswordPage = () => {
  const token = useLocation().hash.slice(1);
  const { values, handleChange } = useForm({ password: "", repeated: "" });
  const [error, setError] = useState("");
  const [isDone, setIsDone] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (values.password !== values.repeated) {
      setError("The two passwords are not the same.");
      return;
    }
    setError("");
    try {
      await resetPassword(token, values.password);
      setIsDone(true);
    } catch (err) {
      console.error("Password reset error:", err);
      setError(err.message);
    }
  };

  const passwordField = (name) => ({
    name,
    type: "password",
    autoComplete: "new-password",
    minLength: MIN_PASSWORD_LENGTH,
    value: values[name],
    onChange: handleChange,
    required: true,
  });

  return (
    <div className={styles.page}>
      <main className={styles.card}>
        <h2 className={styles.title}>Choose a new password</h2>
        {isDone ? (
          <SuccessMessage>Your password is changed.</SuccessMessage>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && <ErrorMessage>{error}</ErrorMessage>}
            <FormField
              label="New password"
              placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
              {...passwordField("password")}
            />
            <FormField
              label="New password again"
              placeholder="Type it once more"
              {...passwordField("repeated")}
            />
            <button type="submit" className={styles.submitButton}>
              Save
            </button>
          </form>
        )}
        <div className={styles.forgot}>
          <Link className={styles.forgotButton} to={ROUTES.login}>
            Go to login
          </Link>
        </div>
      </main>
    </div>
  );
};

export default ResetPasswordPage;
