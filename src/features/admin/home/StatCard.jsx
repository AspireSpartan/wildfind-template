import PropTypes from "prop-types";
import styles from "./StatCard.module.css";

const StatCard = ({ label, count, Icon, colors: [from, to] }) => (
  <div className={styles.card}>
    <div
      className={styles.background}
      style={{ background: `linear-gradient(223deg, ${from} 0%, ${to} 100%)` }}
    />
    <Icon className={styles.icon} />
    <div className={styles.count}>{count}</div>
    <div className={styles.label}>{label}</div>
  </div>
);

StatCard.propTypes = {
  label: PropTypes.string.isRequired,
  count: PropTypes.number.isRequired,
  Icon: PropTypes.elementType.isRequired,
  colors: PropTypes.arrayOf(PropTypes.string).isRequired,
};

export default StatCard;
