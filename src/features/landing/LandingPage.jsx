import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { config } from "../../../wildfind.config.js";
import { ROUTES } from "../../routes";
import DashboardButton from "./DashboardButton";
import styles from "./LandingPage.module.css";

// Clicking the welcome text this many times opens the admin login.
const CLICKS_TO_LOGIN = 5;
const { lead, welcome, description } = config.landing;

const LandingPage = () => {
  const navigate = useNavigate();
  const [clickCount, setClickCount] = useState(0);

  const handleWelcomeClick = () => {
    const clicks = clickCount + 1;
    setClickCount(clicks);
    if (clicks === CLICKS_TO_LOGIN) navigate(ROUTES.login);
  };

  return (
    <div className={styles.page}>
      <img src={config.background} alt="" className={styles.background} />

      <div className={styles.intro}>
        <div className={styles.title}>
          <span className={styles.lead}>{lead}</span>
          <span className={styles.name}>{config.name.toUpperCase()}</span>
        </div>
        <div className={styles.welcome} onClick={handleWelcomeClick}>
          {welcome}
        </div>
        <div className={styles.description}>
          {description}
        </div>
      </div>

      <div className={styles.action}>
        <DashboardButton onClick={() => navigate(ROUTES.dashboard)} />
      </div>

      <Link to={ROUTES.contact} className={styles.contact}>
        Contact us
      </Link>
    </div>
  );
};

export default LandingPage;
