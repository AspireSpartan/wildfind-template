import PropTypes from "prop-types";
import { CATEGORIES } from "../../constants/categories";
import styles from "./FilterPanel.module.css";

// Picks one category to list. Choosing it again, or "Show all items", removes the filter.
const FilterPanel = ({ category, onSelect }) => (
  <div className={styles.panel}>
    <h3 className={styles.title}>Add filter</h3>
    <div className={styles.grid}>
      {CATEGORIES.map(({ name, emoji }) => {
        const isActive = name === category;
        return (
          <button
            key={name}
            type="button"
            className={`${styles.option} ${isActive ? styles.active : ""}`}
            aria-pressed={isActive}
            onClick={() => onSelect(isActive ? "" : name)}
          >
            <span className={styles.icon}>{emoji}</span>
            <span className={styles.label}>{name}</span>
          </button>
        );
      })}
    </div>
    <button
      type="button"
      className={styles.clear}
      disabled={!category}
      onClick={() => onSelect("")}
    >
      Show all items
    </button>
  </div>
);

FilterPanel.propTypes = {
  category: PropTypes.string.isRequired, // "" when there is no filter
  onSelect: PropTypes.func.isRequired,
};

export default FilterPanel;
