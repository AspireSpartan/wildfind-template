import PropTypes from "prop-types";
import styles from "./SuccessMessage.module.css";

const SuccessMessage = ({ children }) => (
  <p className={styles.success} role="status">
    {children}
  </p>
);

SuccessMessage.propTypes = { children: PropTypes.node.isRequired };

export default SuccessMessage;
