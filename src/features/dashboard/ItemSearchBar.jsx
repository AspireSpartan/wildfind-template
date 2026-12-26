import PropTypes from "prop-types";
import styles from "./ItemSearchBar.module.css";

const SEARCH_ICON =
  "M17.5 18.375L13.875 14.5687M15.8333 9.625C15.8333 13.491 12.8486 16.625 9.16667 16.625C5.48477 16.625 2.5 13.491 2.5 9.625C2.5 5.75901 5.48477 2.625 9.16667 2.625C12.8486 2.625 15.8333 5.75901 15.8333 9.625Z";
const FILTER_ICON =
  "M18.3337 2.625H1.66699L8.33366 10.9025V16.625L11.667 18.375V10.9025L18.3337 2.625Z";

const Icon = ({ path, isFilled = false }) => (
  <svg width="20" height="21" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d={path}
      fill={isFilled ? "var(--color-primary-strong)" : "none"}
      stroke="var(--color-primary-strong)"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

Icon.propTypes = { path: PropTypes.string.isRequired, isFilled: PropTypes.bool };

const ItemSearchBar = ({ search, onSearch, isFiltered, onToggleFilter }) => (
  <div className={styles.wrapper}>
    <div className={styles.bar}>
      <input
        type="text"
        className={styles.input}
        placeholder="Search Item here"
        value={search}
        onChange={(event) => onSearch(event.target.value)}
      />
      <div className={styles.searchIcon}>
        <Icon path={SEARCH_ICON} />
      </div>
      <button
        type="button"
        className={styles.filterIcon}
        aria-label="Filter by category"
        onClick={onToggleFilter}
      >
        <Icon path={FILTER_ICON} isFilled={isFiltered} />
      </button>
      <div className={styles.separator} />
    </div>
  </div>
);

ItemSearchBar.propTypes = {
  search: PropTypes.string.isRequired,
  onSearch: PropTypes.func.isRequired,
  isFiltered: PropTypes.bool.isRequired,
  onToggleFilter: PropTypes.func.isRequired,
};

export default ItemSearchBar;
