import { useState } from "react";
import {
  FaClock,
  FaEnvelope,
  FaFacebook,
  FaLinkedin,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaTwitter,
} from "react-icons/fa";
import { config } from "../../../wildfind.config.js";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";
import SuccessMessage from "../../components/SuccessMessage/SuccessMessage";
import { useForm } from "../../hooks/useForm";
import { sendMessage } from "../../services/messages";
import { isComplete, isEmail } from "../../utils/validation";
import styles from "./ContactPage.module.css";

const EMPTY_FORM = { name: "", email: "", subject: "", message: "" };

const { contact } = config;
const DETAILS = [
  { label: "Address", value: contact.address, Icon: FaMapMarkerAlt },
  { label: "Mobile", value: contact.phone, Icon: FaPhoneAlt },
  { label: "Availability", value: contact.hours, Icon: FaClock },
  { label: "E-Mail", value: contact.email, Icon: FaEnvelope },
].filter(({ value }) => value);

const SOCIAL_LINKS = [
  { label: "Facebook", url: contact.facebook, Icon: FaFacebook, className: styles.facebook },
  { label: "Twitter", url: contact.twitter, Icon: FaTwitter, className: styles.twitter },
  { label: "LinkedIn", url: contact.linkedin, Icon: FaLinkedin, className: styles.linkedin },
].filter(({ url }) => url);

const ContactPage = () => {
  const { values, handleChange, reset } = useForm(EMPTY_FORM);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async () => {
    setShowSuccess(false);
    if (!isComplete(values)) {
      setError("All fields are required!");
      return;
    }
    if (!isEmail(values.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setIsSending(true);
    try {
      await sendMessage(values);
      reset();
      setShowSuccess(true);
    } catch (err) {
      console.error("Error sending message:", err);
      setError(`Your message could not be sent. ${err.message}`);
    } finally {
      setIsSending(false);
    }
  };

  const handleClear = () => {
    reset();
    setError("");
    setShowSuccess(false);
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Connect with our team</h1>
      <p>
        Have questions or need assistance? Our team is here to help! Whether you have inquiries
        about our services, need support, or just want to connect, feel free to reach out. Fill out
        the form, and we’ll get back to you as soon as possible.
      </p>

      <div className={styles.columns}>
        <div className={styles.form}>
          <h2 className={styles.formHeading}>Get in Touch with Us</h2>
          <div className={styles.inputGroup}>
            <input
              type="text"
              name="name"
              maxLength="100"
              placeholder="Input your name"
              className={styles.input}
              value={values.name}
              onChange={handleChange}
            />
            <input
              type="email"
              name="email"
              maxLength="200"
              placeholder="Input your email"
              className={styles.input}
              value={values.email}
              onChange={handleChange}
            />
          </div>
          <input
            type="text"
            name="subject"
            maxLength="200"
            placeholder="Subject"
            className={styles.input}
            value={values.subject}
            onChange={handleChange}
          />
          <textarea
            name="message"
            maxLength="2000"
            placeholder="Submit your message request"
            className={styles.textarea}
            value={values.message}
            onChange={handleChange}
          />

          {error && <ErrorMessage>{error}</ErrorMessage>}
          {showSuccess && <SuccessMessage>Message sent successfully!</SuccessMessage>}

          <div className={styles.buttons}>
            <button className={styles.submitButton} onClick={handleSubmit} disabled={isSending}>
              {isSending ? "Sending..." : "Submit"}
            </button>
            <button className={styles.clearButton} onClick={handleClear}>
              Clear
            </button>
          </div>
        </div>

        <div>
          <h2>Contact details</h2>
          <p className={styles.detailsText}>
            Need to reach us? Here’s how! Whether you prefer email, phone, or visiting us in person,
            we’re available to assist you. Check our contact details below and connect with us
            anytime during our working hours.
          </p>

          <div className={styles.details}>
            {DETAILS.map(({ label, value, Icon }) => (
              <div key={label} className={styles.detail}>
                <Icon className={styles.detailIcon} />
                <div>
                  <strong>{label}</strong>
                  <p>{value}</p>
                </div>
              </div>
            ))}
          </div>

          {SOCIAL_LINKS.length > 0 && (
            <div className={styles.social}>
              <strong>Social Media:</strong>
              <div className={styles.socialIcons}>
                {SOCIAL_LINKS.map(({ label, url, Icon, className }) => (
                  <a key={label} href={url} target="_blank" rel="noreferrer" aria-label={label}>
                    <Icon className={`${styles.socialIcon} ${className}`} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
