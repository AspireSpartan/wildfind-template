import PropTypes from "prop-types";
import { STATUS } from "../../../constants/status";
import { placeholderImage } from "../../../utils/format";
import styles from "./ItemTile.module.css";

const ItemTile = ({ item, onOpen }) => {
  const title = item.title || "No Name";

  return (
    <button type="button" className={styles.tile} title="Show the details" onClick={onOpen}>
      <img className={styles.image} src={item.image || placeholderImage(100, 100)} alt={title} />
      <div className={styles.body}>
        <div className={styles.infoBackground} />
        <div className={styles.title}>
          {title} | {item.category || "No Category"}
        </div>
        <div className={styles.date}>Date Lost: {item.date || "N/A"}</div>
        <div className={styles.status}>{item.status || STATUS.unclaimed}</div>
      </div>
    </button>
  );
};

ItemTile.propTypes = {
  item: PropTypes.shape({
    title: PropTypes.string,
    image: PropTypes.string,
    category: PropTypes.string,
    date: PropTypes.string,
    status: PropTypes.string,
  }).isRequired,
  onOpen: PropTypes.func.isRequired,
};

export default ItemTile;
