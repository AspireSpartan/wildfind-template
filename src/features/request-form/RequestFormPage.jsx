import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { config } from "../../../wildfind.config.js";
import BrandLogo from "../../components/Brand/BrandLogo";
import FormField from "../../components/FormField/FormField";
import { useForm } from "../../hooks/useForm";
import { useImagePicker } from "../../hooks/useImagePicker";
import { useList } from "../../hooks/useList";
import { ROUTES } from "../../routes";
import { LISTS } from "../../services/lists";
import { submitRequest } from "../../services/requests";
import { fillFormat } from "../../utils/format";
import { isComplete, isEmail, matchesFormat } from "../../utils/validation";
import styles from "./RequestFormPage.module.css";

const EMPTY_FORM = { name: "", idNumber: "", email: "", phoneNumber: "", description: "" };
const FORMATTERS = {
  idNumber: (value) => fillFormat(value, config.idNumber.format),
  phoneNumber: (value) => fillFormat(value, config.phoneNumber.format),
};

// The item chosen on the dashboard, refreshed from the database in case it changed since.
// Nothing when none was chosen, or when it was released to someone else in the meantime.
const useChosenItem = () => {
  const chosen = useLocation().state?.item;
  const { items, loading, error } = useList(LISTS.publicItems);
  return loading || error ? chosen : items.find(({ id }) => id === chosen?.id);
};

// Returns what is wrong with the form, or "" when it can be sent.
const formError = ({ idNumber, phoneNumber, email }) => {
  const entered = [
    [idNumber, config.idNumber],
    [phoneNumber, config.phoneNumber],
  ];
  const wrong = entered.find(([value, { format }]) => !matchesFormat(value.trim(), format));
  if (wrong) return `Please enter your ${wrong[1].label} as ${wrong[1].format}, with a digit for each #.`;
  if (!isEmail(email.trim())) return "Please enter a valid email address.";
  return "";
};

const RequestFormPage = () => {
  const navigate = useNavigate();
  const item = useChosenItem();
  const { values, handleChange } = useForm(EMPTY_FORM, FORMATTERS);
  const photo = useImagePicker();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit = isComplete(values) && !isSubmitting;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) return;

    const problem = formError(values);
    if (problem) {
      alert(problem);
      return;
    }

    setIsSubmitting(true);
    try {
      await submitRequest(item, values, photo.file);
      alert("Request submitted successfully!");
      navigate(ROUTES.dashboard);
    } catch (error) {
      console.error("Submission error:", error);
      alert(`Failed to submit request. ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!item) {
    return (
      <div className={styles.page}>
        <div className={styles.notice}>
          <h1>No item to request</h1>
          <p>Choose an item on the dashboard first. If you just did, it is no longer available.</p>
          <Link to={ROUTES.dashboard}>Go to the dashboard</Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <BrandLogo className={styles.logo} />
        <h1 className={styles.title}>REQUEST FOR RETRIEVAL FORM</h1>
        <p className={styles.subtitle}>
          Your personal information will be handled with the utmost confidentiality. Please enter
          the required details below.
        </p>
      </header>

      <div className={styles.panel}>
        <div className={styles.watermark} aria-hidden="true">
          {config.wordmark.join("")}
        </div>
        <form className={styles.form} onSubmit={handleSubmit}>
          <FormField
            label="Name"
            name="name"
            type="text"
            placeholder="Full Name"
            maxLength="100"
            value={values.name}
            onChange={handleChange}
            required
          />
          <FormField
            label={config.idNumber.label}
            name="idNumber"
            type="text"
            placeholder={config.idNumber.format}
            maxLength={config.idNumber.format.length || 50}
            value={values.idNumber}
            onChange={handleChange}
            required
          />
          <FormField
            label="Email"
            name="email"
            type="email"
            placeholder="Email Address"
            maxLength="200"
            value={values.email}
            onChange={handleChange}
            required
          />
          <FormField
            label="Date Lost"
            name="dateLost"
            type="date"
            value={item.date}
            readOnly
            required
          />
          <FormField
            label={config.phoneNumber.label}
            name="phoneNumber"
            type="tel"
            placeholder={config.phoneNumber.format}
            maxLength={config.phoneNumber.format.length || 50}
            value={values.phoneNumber}
            onChange={handleChange}
            required
          />
          <FormField
            as="textarea"
            label="Item Description"
            name="description"
            placeholder="Detail description"
            maxLength="2000"
            value={values.description}
            onChange={handleChange}
            required
          />
        </form>

        <div className={styles.photo}>
          <div className={styles.preview}>
            {photo.preview ? <img src={photo.preview} alt="Uploaded Preview" /> : <p>+</p>}
          </div>

          <div className={styles.itemBox}>
            <span className={styles.itemText}>{item.category}</span> |
            <span className={styles.itemText}>{item.title}</span>
            <p className={styles.uploadText}>Upload a Photo (Optional)</p>
          </div>

          <button type="button" className={styles.uploadButton} onClick={photo.open}>
            +
          </button>
          <input {...photo.inputProps} />
        </div>
      </div>

      <div className={styles.submitSection}>
        <button className={styles.submitButton} onClick={handleSubmit} disabled={!canSubmit}>
          Submit
        </button>
      </div>
    </div>
  );
};

export default RequestFormPage;
