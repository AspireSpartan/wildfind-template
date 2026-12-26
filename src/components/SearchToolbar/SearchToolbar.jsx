import { useRef } from "react";
import PropTypes from "prop-types";
import { FiDownload, FiSearch, FiUpload } from "react-icons/fi";
import styles from "./SearchToolbar.module.css";

// The bar above the admin lists: a search box, the page's own status filter as "children",
// and the export button. The import button only shows on pages that pass "onImport", which
// receives the chosen CSV file.
const SearchToolbar = ({ search, onSearch, onExport, onImport, children }) => {
  const fileInput = useRef(null);

  const handleFile = ({ target }) => {
    const [file] = target.files;
    target.value = ""; // So that choosing the same file again still counts as a change
    if (file) onImport(file);
  };

  return (
    <div className={styles.toolbar}>
      <div className={styles.bar}>
        <FiSearch className={styles.icon} />
        <div className={styles.line} />
        <input
          type="text"
          placeholder="Search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          className={styles.input}
        />
      </div>
      {children}
      <div className={styles.buttons}>
        {onImport && (
          <>
            <input ref={fileInput} type="file" accept=".csv,text/csv" onChange={handleFile} hidden />
            <button
              type="button"
              className={styles.importButton}
              title="Add items from a CSV file"
              onClick={() => fileInput.current.click()}
            >
              <FiUpload aria-label="Import" />
            </button>
          </>
        )}
        <button
          type="button"
          className={styles.exportButton}
          title="Download this list as a CSV file"
          onClick={onExport}
        >
          <FiDownload aria-label="Export" />
        </button>
      </div>
    </div>
  );
};

SearchToolbar.propTypes = {
  search: PropTypes.string.isRequired,
  onSearch: PropTypes.func.isRequired,
  onExport: PropTypes.func.isRequired,
  onImport: PropTypes.func,
  children: PropTypes.node.isRequired,
};

export default SearchToolbar;
