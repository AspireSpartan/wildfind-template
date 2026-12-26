import { useState } from "react";
import PropTypes from "prop-types";
import { config } from "../../../../wildfind.config.js";
import { approveRequest, denyRequest } from "../../../services/requests";
import { placeholderImage } from "../../../utils/format";
import styles from "./RequestCard.module.css";

const InfoRow = ({ label, value, className = "" }) => (
  <div className={`${styles.infoRow} ${className}`}>
    <span className={styles.infoLabel}>{label}:</span>
    <span className={styles.infoValue}>{value}</span>
  </div>
);

InfoRow.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string,
  className: PropTypes.string,
};

const RequestCard = ({ request }) => {
  const { item } = request; // What the finder reported, to compare with the request
  const [showChoices, setShowChoices] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Once it works, the request is gone and so is this card, so only a failure re-enables it.
  const handleDeny = async () => {
    setIsProcessing(true);
    try {
      await denyRequest(request);
    } catch (error) {
      console.error("Error denying request:", error);
      alert(`Failed to deny the request. ${error.message}`);
      setIsProcessing(false);
    }
  };

  const handleApprove = async () => {
    setIsProcessing(true);
    try {
      await approveRequest(request);
      alert(`Request for ${request.title} approved.`);
    } catch (error) {
      console.error("Error approving request:", error);
      alert(`Failed to approve the request. ${error.message}`);
      setIsProcessing(false);
    }
  };

  const choices = [
    { label: "Deny", className: styles.deny, onClick: handleDeny },
    { label: "Cancel", className: styles.cancel, onClick: () => setShowChoices(false) },
    {
      label: "Approve",
      className: styles.approve,
      onClick: handleApprove,
      disabled: item.isReleased,
    },
  ];

  return (
    <div className={styles.card}>
      <div className={styles.body}>
        <div className={styles.badge}>{request.title}</div>
        <img
          className={styles.image}
          src={request.image || placeholderImage(299, 185)}
          alt={request.title}
        />
        <div className={styles.content}>
          <h3 className={styles.infoTitle}>Info</h3>
          <InfoRow label="Name" value={request.personName} />
          <InfoRow label={config.idNumber.label} value={request.schoolId} />
          <InfoRow label={config.phoneNumber.label} value={request.phone} />
          <InfoRow label="Email" value={request.email} />
          <InfoRow label="Date Lost" value={request.date} />
          {request.category && <InfoRow label="Category" value={request.category} />}
          {request.location && <InfoRow label="Location" value={request.location} />}
          <InfoRow
            label="Description"
            value={request.description}
            className={styles.descriptionRow}
          />
          <div className={styles.reported}>
            <h3 className={styles.infoTitle}>Reported item</h3>
            {item.image && (
              <img className={styles.reportedImage} src={item.image} alt="From the finder" />
            )}
            <InfoRow label="Handed in by" value={item.personName} />
            <InfoRow label={config.idNumber.label} value={item.schoolId} />
            <InfoRow
              label="Description"
              value={item.description}
              className={styles.descriptionRow}
            />
          </div>
          {item.isReleased && (
            <p className={styles.released}>Already released to someone else. Please deny this.</p>
          )}
          {showChoices ? (
            <div className={styles.choices}>
              {choices.map(({ label, className, onClick, disabled }) => (
                <button
                  key={label}
                  className={`${styles.choice} ${className}`}
                  onClick={onClick}
                  disabled={isProcessing || disabled}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : (
            <button className={styles.releaseButton} onClick={() => setShowChoices(true)}>
              Release
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

RequestCard.propTypes = {
  request: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string,
    image: PropTypes.string,
    personName: PropTypes.string,
    schoolId: PropTypes.string,
    phone: PropTypes.string,
    date: PropTypes.string,
    category: PropTypes.string,
    location: PropTypes.string,
    description: PropTypes.string,
    email: PropTypes.string,
    item: PropTypes.shape({
      image: PropTypes.string,
      personName: PropTypes.string,
      schoolId: PropTypes.string,
      description: PropTypes.string,
      isReleased: PropTypes.bool,
    }).isRequired,
  }).isRequired,
};

export default RequestCard;
