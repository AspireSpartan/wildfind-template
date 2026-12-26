import { useState } from "react";
import { FaUserCircle } from "react-icons/fa";
import {
  FiBell,
  FiClipboard,
  FiClock,
  FiEdit,
  FiEye,
  FiHome,
  FiLogOut,
  FiMail,
  FiMenu,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import BrandHeader from "../../../components/Brand/BrandHeader";
import { useList } from "../../../hooks/useList";
import { ROUTES } from "../../../routes";
import { signOut } from "../../../services/account";
import { useAdmin } from "../../../services/admin-context";
import { LISTS } from "../../../services/lists";
import AccountPage from "../account/AccountPage";
import HistoryPage from "../history/HistoryPage";
import AdminHomePage from "../home/AdminHomePage";
import ItemsPage from "../items/ItemsPage";
import ReportItemPage from "../report/ReportItemPage";
import MessagesPage from "../messages/MessagesPage";
import RequestsPage from "../requests/RequestsPage";
import styles from "./AdminLayout.module.css";

// The sidebar, in order. To add a section, add a line here.
const SECTIONS = [
  { name: "Home", Icon: FiHome, Page: AdminHomePage },
  { name: "Report", Icon: FiEdit, Page: ReportItemPage },
  { name: "View", Icon: FiEye, Page: ItemsPage },
  { name: "Request", Icon: FiClipboard, Page: RequestsPage },
  { name: "Messages", Icon: FiMail, Page: MessagesPage },
  { name: "History", Icon: FiClock, Page: HistoryPage },
];

const REQUESTS = SECTIONS.find(({ Page }) => Page === RequestsPage);
const ACCOUNT = { name: "Account", Page: AccountPage }; // Opened from the profile panel

// On a phone the sidebar covers the page, so it starts closed and closes after each choice.
// The same width is in AdminLayout.module.css.
const isPhone = () => window.matchMedia("(max-width: 768px)").matches;

const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => !isPhone());
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(SECTIONS[0]);
  const { items: requests } = useList(LISTS.requests);
  const admin = useAdmin();
  const navigate = useNavigate();

  const openSection = (section) => {
    setActiveSection(section);
    setIsProfileOpen(false);
    if (isPhone()) setIsSidebarOpen(false);
  };

  const handleLogout = async () => {
    try {
      await signOut();
      navigate(ROUTES.home);
    } catch (error) {
      console.error("Logout error:", error);
      alert("You are still signed in. Please try again.");
    }
  };

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <BrandHeader />
      </header>

      <nav className={styles.navbar}>
        <ul>
          <li className={styles.menuIcon}>
            <a href="#" onClick={() => setIsSidebarOpen((isOpen) => !isOpen)}>
              <FiMenu aria-label="Menu" />
            </a>
          </li>
        </ul>
        <ul className={styles.navbarRight}>
          <li className={styles.notificationIcon}>
            <a
              href="#"
              title={`Pending requests: ${requests.length}`}
              onClick={() => openSection(REQUESTS)}
            >
              <FiBell aria-label="Notification" />
              {requests.length > 0 && <span className={styles.badge}>{requests.length}</span>}
            </a>
          </li>
          <li className={styles.profileIcon}>
            <a href="#" onClick={() => setIsProfileOpen((isOpen) => !isOpen)}>
              <FaUserCircle aria-label="Profile" />
            </a>
          </li>
          <li className={styles.adminName}>
            <a>{admin.name}</a>
          </li>
        </ul>
      </nav>

      <div className={styles.body}>
        <aside className={`${styles.sidebar} ${isSidebarOpen ? "" : styles.collapsed}`}>
          <nav>
            <ul>
              {SECTIONS.map((section) => (
                <li key={section.name}>
                  <a
                    href="#"
                    onClick={() => openSection(section)}
                    className={section === activeSection ? styles.active : ""}
                  >
                    <section.Icon />
                    {section.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <button className={styles.logout} onClick={handleLogout}>
            <FiLogOut />
            Logout
          </button>
        </aside>

        <main className={`${styles.main} ${isSidebarOpen ? styles.besideSidebar : ""}`}>
          <div className={`${styles.profilePanel} ${isProfileOpen ? styles.open : styles.closed}`}>
            <div className={styles.profileCard}>
              <FaUserCircle className={styles.profilePicture} />
              <div className={styles.profileDetails}>
                <h2 className={styles.profileName}>{admin.name}</h2>
                <p className={styles.profileRole}>{admin.role}</p>
              </div>
            </div>
            <div className={styles.accountActions}>
              <button
                type="button"
                className={styles.manageAccount}
                onClick={() => openSection(ACCOUNT)}
              >
                Manage Account
              </button>
              <button className={styles.signOut} onClick={handleLogout}>
                Sign out
              </button>
            </div>
          </div>

          <div className={styles.section}>
            <activeSection.Page />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
