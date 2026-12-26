import { useState } from "react";
import { config } from "../../../../wildfind.config.js";
import FormField from "../../../components/FormField/FormField";
import { CATEGORIES } from "../../../constants/categories";
import { useForm } from "../../../hooks/useForm";
import { useImagePicker } from "../../../hooks/useImagePicker";
import { reportItem } from "../../../services/items";
import { isComplete } from "../../../utils/validation";
import styles from "./ReportItemPage.module.css";

const EMPTY_FORM = {
  schoolId: "",
  name: "",
  location: "",
  dateFound: "",
  itemName: "",
  category: "",
  description: "",
};

const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, in the admin's time zone

const ReportItemPage = () => {
  const { values, handleChange, reset } = useForm(EMPTY_FORM);
  const photo = useImagePicker();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // What every field on this form has in common.
  const field = (name) => ({
    name,
    className: styles.field,
    value: values[name],
    onChange: handleChange,
    required: true,
  });

  const clearForm = () => {
    reset();
    photo.reset();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (!isComplete(values)) {
      alert("Please fill out all required fields before submitting.");
      return;
    }

    setIsSubmitting(true);
    try {
      await reportItem(values, photo.file);
      clearForm();
      alert("Lost & Found Report Submitted Successfully!");
    } catch (error) {
      console.error("Error submitting form:", error);
      alert(`Failed to report item. ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.panel}>
      <h2 className={styles.title}>Report Found Item</h2>

      <form className={styles.form} onSubmit={handleSubmit}>
        <FormField label={config.idNumber.label} type="text" placeholder={config.idNumber.label} {...field("schoolId")} />
        <FormField label="Name" type="text" placeholder="Full Name" {...field("name")} />
        <FormField label="Location" type="text" placeholder="Location" {...field("location")} />
        <FormField label="Date Found" type="date" max={today()} {...field("dateFound")} />
        <FormField
          label="Item Name"
          type="text"
          placeholder="e.g. Water Bottle, Backpack"
          {...field("itemName")}
        />
        <FormField as="select" label="Item Category" {...field("category")}>
          <option value="" disabled>
            Select a category
          </option>
          {CATEGORIES.map(({ name }) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </FormField>
        <FormField
          as="textarea"
          label="Item Description"
          placeholder="Detailed description"
          {...field("description")}
        />

        <div className={styles.photo}>
          <div className={styles.preview}>
            {photo.preview && <img src={photo.preview} alt="Uploaded" />}
          </div>
          <input {...photo.inputProps} />
          <button type="button" className={styles.uploadButton} onClick={photo.open}>
            <span className={styles.plusIcon}>+</span>
          </button>
        </div>

        <div className={styles.actions}>
          <button type="button" className={styles.cancelButton} onClick={clearForm}>
            Cancel
          </button>
          <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReportItemPage;
