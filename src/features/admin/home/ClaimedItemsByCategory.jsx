import PropTypes from "prop-types";
import { CATEGORY_NAMES } from "../../../constants/categories";
import { claimedByCategory } from "./chart-data";
import styles from "./ClaimedItemsByCategory.module.css";

const ClaimedItemsByCategory = ({ unclaimed, claimed }) => (
  <div className={styles.container}>
    <div className={styles.header}>
      <h2>Claimed Items / Category</h2>
      <span className={styles.period}>This Year</span>
    </div>
    <div className={styles.list}>
      {claimedByCategory(unclaimed, claimed, CATEGORY_NAMES).map((row) => (
        <div key={row.name} className={styles.row}>
          <span className={styles.name}>{row.name}</span>
          <div className={styles.track}>
            <div className={styles.fill} style={{ width: `${row.percentage}%` }} />
          </div>
          <span className={styles.fraction} title={`${row.percentage}% claimed`}>
            {row.claimed}/{row.total}
          </span>
        </div>
      ))}
    </div>
  </div>
);

ClaimedItemsByCategory.propTypes = {
  unclaimed: PropTypes.arrayOf(PropTypes.object).isRequired,
  claimed: PropTypes.arrayOf(PropTypes.object).isRequired,
};

export default ClaimedItemsByCategory;
