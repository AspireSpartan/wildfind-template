import PropTypes from "prop-types";
import { config } from "../../../wildfind.config.js";
import styles from "./Brand.module.css";

// The logo with the app's name next to it. The size follows the font size of "className".
const BrandLogo = ({ className = "" }) => (
  <div className={`${styles.logo} ${className}`}>
    <img src={config.logo} alt="" className={styles.mark} />
    <span>{config.name}</span>
  </div>
);

BrandLogo.propTypes = { className: PropTypes.string };

export default BrandLogo;
