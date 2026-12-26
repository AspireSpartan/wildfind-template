import PropTypes from "prop-types";
import { FiCheckCircle, FiXCircle } from "react-icons/fi";
import { STATUS } from "../../../constants/status";
import { placeholderImage } from "../../../utils/format";
import styles from "./HistoryEntry.module.css";

const HistoryEntry = ({ entry }) => (
  <div className={styles.entry}>
    {entry.status === STATUS.claimed ? (
      <FiCheckCircle className={styles.claimed} aria-label="Claimed" />
    ) : (
      <FiXCircle className={styles.denied} aria-label="Denied" />
    )}
    <div className={styles.line} />
    <div className={styles.person}>
      <div className={styles.name}>{entry.personName}</div>
      <div className={styles.schoolId}>{entry.schoolId}</div>
      <div className={styles.contact}>
        {entry.phone}
        <br />
        {entry.email}
      </div>
    </div>
    <div className={styles.line} />
    <div className={styles.details}>
      <div className={styles.title}>{entry.title}</div>
      <div className={styles.description}>{entry.description}</div>
      <div className={styles.facts}>
        <div className={styles.fact}>Item Category: {entry.category}</div>
        <div className={styles.fact}>Date Found: {entry.date}</div>
        <div className={styles.fact}>Location Found: {entry.location}</div>
      </div>
    </div>
    <img src={entry.image || placeholderImage(100, 100)} alt="Item" className={styles.image} />
  </div>
);

HistoryEntry.propTypes = {
  entry: PropTypes.shape({
    status: PropTypes.string,
    personName: PropTypes.string,
    schoolId: PropTypes.string,
    phone: PropTypes.string,
    email: PropTypes.string,
    title: PropTypes.string,
    description: PropTypes.string,
    category: PropTypes.string,
    date: PropTypes.string,
    location: PropTypes.string,
    image: PropTypes.string,
  }).isRequired,
};

export default HistoryEntry;
