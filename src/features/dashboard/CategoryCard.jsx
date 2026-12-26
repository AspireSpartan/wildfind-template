import PropTypes from "prop-types";
import styles from "./CategoryCard.module.css";

const CategoryCard = ({ title, count, emoji }) => (
  <div className={styles.card}>
    <div className={styles.tile}>
      <div className={styles.base} />
      <div className={styles.title}>{title}</div>
      <div className={styles.count}>{String(count).padStart(2, "0")}</div>
      <div className={styles.circle} />
      <div className={styles.line} />
      <div className={styles.emoji}>{emoji}</div>
    </div>
  </div>
);

CategoryCard.propTypes = {
  title: PropTypes.string.isRequired,
  count: PropTypes.number.isRequired,
  emoji: PropTypes.string.isRequired,
};

export default CategoryCard;
