import { FiCheckSquare, FiClock, FiFileText, FiPackage } from "react-icons/fi";
import { config } from "../../../../wildfind.config.js";
import ErrorMessage from "../../../components/ErrorMessage/ErrorMessage";
import { useList } from "../../../hooks/useList";
import { LISTS } from "../../../services/lists";
import AdminLog from "./AdminLog";
import ClaimedItemsByCategory from "./ClaimedItemsByCategory";
import StatCard from "./StatCard";
import StatusTrends from "./StatusTrends";
import styles from "./AdminHomePage.module.css";

// Each card counts everything in its lists. Reported items are all of them, returned or not.
// "colors" are names from wildfind.config.js.
const STATS = [
  {
    label: "Unclaimed Items",
    paths: [LISTS.items],
    Icon: FiPackage,
    colors: ["primary", "primaryBright"],
  },
  {
    label: "Reported Items",
    paths: [LISTS.items, LISTS.claimedItems],
    Icon: FiFileText,
    colors: ["primaryStrong", "accentWarm"],
  },
  {
    label: "Items Returned",
    paths: [LISTS.claimedItems],
    Icon: FiCheckSquare,
    colors: ["accentWarm", "accent"],
  },
  {
    label: "Pending Request",
    paths: [LISTS.requests],
    Icon: FiClock,
    colors: ["primary", "primaryStrong"],
  },
];

const AdminHomePage = () => {
  const lists = {
    [LISTS.items]: useList(LISTS.items),
    [LISTS.claimedItems]: useList(LISTS.claimedItems),
    [LISTS.requests]: useList(LISTS.requests),
    [LISTS.history]: useList(LISTS.history),
  };
  const recordsAt = (path) => lists[path].items;
  const hasError = Object.values(lists).some(({ error }) => error);

  return (
    <div className={styles.page}>
      {hasError && <ErrorMessage>Some numbers on this page could not be loaded.</ErrorMessage>}
      <div className={styles.stats}>
        {STATS.map(({ label, paths, Icon, colors }) => (
          <StatCard
            key={label}
            label={label}
            count={paths.flatMap(recordsAt).length}
            Icon={Icon}
            colors={colors.map((name) => config.colors[name])}
          />
        ))}
      </div>
      <div className={styles.charts}>
        <StatusTrends history={recordsAt(LISTS.history)} requests={recordsAt(LISTS.requests)} />
        <ClaimedItemsByCategory
          unclaimed={recordsAt(LISTS.items)}
          claimed={recordsAt(LISTS.claimedItems)}
        />
      </div>
      <AdminLog />
    </div>
  );
};

export default AdminHomePage;
