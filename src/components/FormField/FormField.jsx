import PropTypes from "prop-types";
import styles from "./FormField.module.css";

// A label with its input. "as" switches to a select or textarea, "children" go inside a
// select, and anything else is passed to the input itself.
const FormField = ({
  label,
  name,
  id = name,
  as: Input = "input",
  className = "",
  ...inputProps
}) => (
  <div className={`${styles.field} ${className}`}>
    <label htmlFor={id}>{label}</label>
    <Input id={id} name={name} {...inputProps} />
  </div>
);

FormField.propTypes = {
  label: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  id: PropTypes.string,
  as: PropTypes.elementType,
  className: PropTypes.string,
};

export default FormField;
