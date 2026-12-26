import { useState } from "react";
import PropTypes from "prop-types";
import styles from "./StatusDropdown.module.css";

// Opens when a mouse is over it, or by tapping it.
const StatusDropdown = ({ selected, options, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const choose = (option) => {
    setIsOpen(false);
    onSelect(option);
  };

  return (
    <div className={styles.dropdown}>
      <div className={`${styles.container} ${isOpen ? styles.open : ""}`}>
        <div className={styles.selected} onClick={() => setIsOpen((wasOpen) => !wasOpen)}>
          {selected}
          <span className={styles.arrow}>▼</span>
        </div>
        <div className={styles.menu}>
          {options.map((option) => (
            <div key={option} className={styles.option} onClick={() => choose(option)}>
              {option}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

StatusDropdown.propTypes = {
  selected: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(PropTypes.string).isRequired,
  onSelect: PropTypes.func.isRequired,
};

export default StatusDropdown;
