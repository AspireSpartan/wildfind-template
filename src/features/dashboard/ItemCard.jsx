import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import { emojiFor } from "../../constants/categories";
import { ROUTES } from "../../routes";
import styles from "./ItemCard.module.css";

const ItemCard = ({ item }) => {
  const navigate = useNavigate();

  return (
    <div className={styles.card}>
      <div className={styles.content}>
        <h3 className={styles.title}>{item.title}</h3>
        <p className={styles.detail}>Date Lost: {item.date}</p>
        {item.location && <p className={styles.detail}>Location: {item.location}</p>}
        <span className={styles.icon} role="img" aria-label={item.category}>
          {emojiFor(item.category)}
        </span>
      </div>
      <div className={styles.actions}>
        <button
          className={styles.button}
          onClick={() => navigate(ROUTES.requestForm, { state: { item } })}
        >
          Retrieve
        </button>
      </div>
    </div>
  );
};

ItemCard.propTypes = {
  item: PropTypes.shape({
    title: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    location: PropTypes.string,
    category: PropTypes.string.isRequired,
  }).isRequired,
};

export default ItemCard;
