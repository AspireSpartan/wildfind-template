import PropTypes from "prop-types";
import styles from "./ErrorMessage.module.css";

const ErrorMessage = ({ children }) => (
  <p className={styles.error} role="alert">
    {children}
  </p>
);

ErrorMessage.propTypes = { children: PropTypes.node.isRequired };

export default ErrorMessage;
