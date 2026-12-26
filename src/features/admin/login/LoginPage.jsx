import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { config } from "../../../../wildfind.config.js";
import BrandHeader from "../../../components/Brand/BrandHeader";
import ErrorMessage from "../../../components/ErrorMessage/ErrorMessage";
import FormField from "../../../components/FormField/FormField";
import SuccessMessage from "../../../components/SuccessMessage/SuccessMessage";
import { useForm } from "../../../hooks/useForm";
import { ROUTES } from "../../../routes";
import { requestPasswordReset, signIn } from "../../../services/account";
import { isEmail } from "../../../utils/validation";
import styles from "./LoginPage.module.css";

const LoginPage = () => {
  const { values, handleChange } = useForm({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      await signIn(values.email, values.password);
      navigate(ROUTES.admin);
    } catch (err) {
      setError(err.message);
      console.error("Login error:", err);
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    setNotice("");
    const email = values.email.trim();
    if (!isEmail(email)) {
      setError("Type your email above first, then click here again.");
      return;
    }
    try {
      await requestPasswordReset(email);
      setNotice(
        `If ${email} has an account, a link to reset its password is now in the window where ${config.name} was started.`
      );
    } catch (err) {
      console.error("Password reset error:", err);
      setError(err.message);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <BrandHeader />
      </header>

      <main className={styles.card}>
        <h2 className={styles.title}>Welcome to {config.name}</h2>
        <form onSubmit={handleLogin}>
          {error && <ErrorMessage>{error}</ErrorMessage>}
          {notice && <SuccessMessage>{notice}</SuccessMessage>}
          <FormField
            label="Username"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={values.email}
            onChange={handleChange}
            required
          />
          <FormField
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            value={values.password}
            onChange={handleChange}
            required
          />
          <div className={styles.passwordToggle}>
            <span onClick={() => setShowPassword((isShown) => !isShown)}>
              {showPassword ? "🙈" : "👁️"}
            </span>
          </div>
          <button type="submit" className={styles.submitButton}>
            Login
          </button>
          <div className={styles.forgot}>
            Forgot Password?{" "}
            <button type="button" className={styles.forgotButton} onClick={handleForgotPassword}>
              Click Here
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default LoginPage;
