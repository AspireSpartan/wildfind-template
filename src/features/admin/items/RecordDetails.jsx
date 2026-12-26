import { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { config } from "../../../../wildfind.config.js";
import styles from "./RecordDetails.module.css";

const Row = ({ label, value }) => (
  <>
    <dt>{label}</dt>
    <dd>{value || "N/A"}</dd>
  </>
);

Row.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.string };

// Everything that was filled in for an item. A request also has "item", which is what the
// finder reported, and its other details are then those of the visitor who asked for it.
const RecordDetails = ({ record, onClose }) => {
  const dialog = useRef(null);
  useEffect(() => dialog.current.showModal(), []);
  const found = record.item || record;

  return (
    <dialog ref={dialog} className={styles.dialog} onClose={onClose}>
      <h2>{record.title}</h2>
      {found.image && <img className={styles.photo} src={found.image} alt={record.title} />}
      <dl className={styles.rows}>
        <Row label="Status" value={record.status} />
        <Row label="Category" value={record.category} />
        <Row label="Date Found" value={record.date} />
        <Row label="Location" value={record.location} />
        <Row label="Description" value={found.description} />
        <Row label="Handed in by" value={found.personName} />
        <Row label={config.idNumber.label} value={found.schoolId} />
      </dl>
      {record.item && (
        <>
          <h3>{record.item.isReleased ? "Released to" : "Requested by"}</h3>
          {record.image && <img className={styles.photo} src={record.image} alt="Sent with the request" />}
          <dl className={styles.rows}>
            <Row label="Name" value={record.personName} />
            <Row label={config.idNumber.label} value={record.schoolId} />
            <Row label={config.phoneNumber.label} value={record.phone} />
            <Row label="Email" value={record.email} />
            <Row label="Description" value={record.description} />
          </dl>
        </>
      )}
      <button type="button" className={styles.close} onClick={() => dialog.current.close()}>
        Close
      </button>
    </dialog>
  );
};

RecordDetails.propTypes = {
  record: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default RecordDetails;
