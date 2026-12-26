import BrandLogo from "./BrandLogo";
import styles from "./Brand.module.css";

// The strip across the top of the admin pages. It fills whatever it is placed in.
const BrandHeader = () => (
  <div className={styles.header}>
    <BrandLogo className={styles.headerLogo} />
    <div className={styles.stripe} />
  </div>
);

export default BrandHeader;
