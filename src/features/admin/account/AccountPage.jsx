import { useState } from "react";
import ErrorMessage from "../../../components/ErrorMessage/ErrorMessage";
import FormField from "../../../components/FormField/FormField";
import SuccessMessage from "../../../components/SuccessMessage/SuccessMessage";
import { useForm } from "../../../hooks/useForm";
import { changePassword } from "../../../services/account";
import { useAdmin } from "../../../services/admin-context";
import { MIN_PASSWORD_LENGTH } from "../../../utils/validation";
import styles from "./AccountPage.module.css";

// Opened with "Manage Account".
const AccountPage = () => {
  const admin = useAdmin();
  const { values, handleChange, reset } = useForm({ current: "", password: "", repeated: "" });
  const [error, setError] = useState("");
  const [isDone, setIsDone] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsDone(false);
    if (values.password !== values.repeated) {
      setError("The two new passwords are not the same.");
      return;
    }
    setError("");
    setIsSaving(true);
    try {
      await changePassword(values.current, values.password);
      reset();
      setIsDone(true);
    } catch (err) {
      console.error("Password change error:", err);
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const passwordField = (name) => ({
    name,
    type: "password",
    value: values[name],
    onChange: handleChange,
    required: true,
  });
  const newPassword = { autoComplete: "new-password", minLength: MIN_PASSWORD_LENGTH };

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Manage Account</h1>
      <p>
        {admin.name}, {admin.role}
      </p>
      <form className={styles.form} onSubmit={handleSubmit}>
        <h2 className={styles.heading}>Change your password</h2>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        {isDone && <SuccessMessage>Your password is changed.</SuccessMessage>}
        <FormField
          label="Current password"
          autoComplete="current-password"
          {...passwordField("current")}
        />
        <FormField
          label="New password"
          placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
          {...newPassword}
          {...passwordField("password")}
        />
        <FormField label="New password again" {...newPassword} {...passwordField("repeated")} />
        <button type="submit" className={styles.save} disabled={isSaving}>
          {isSaving ? "Saving..." : "Save"}
        </button>
      </form>
    </div>
  );
};

export default AccountPage;
