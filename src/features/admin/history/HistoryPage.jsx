import { useState } from "react";
import SearchToolbar from "../../../components/SearchToolbar/SearchToolbar";
import { STATUS } from "../../../constants/status";
import { useList } from "../../../hooks/useList";
import { downloadRecords } from "../../../services/export";
import { LISTS } from "../../../services/lists";
import { matchesSearch } from "../../../utils/search";
import HistoryEntry from "./HistoryEntry";
import styles from "./HistoryPage.module.css";

const FILTERS = [
  { status: STATUS.claimed, label: "Claimed Items" },
  { status: STATUS.unclaimed, label: "Denied Requests" },
];

const searchedFields = (entry) => [
  entry.title,
  entry.category,
  entry.personName,
  entry.schoolId,
  entry.email,
  entry.phone,
  entry.date,
  entry.location,
  entry.description,
];

const HistoryPage = () => {
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const { items: history, error, loading } = useList(LISTS.history);
  const entries = history.filter(
    (entry) =>
      (!status || entry.status === status) && matchesSearch(searchedFields(entry), search)
  );

  const renderEntries = () => {
    if (loading) return <div>Loading History...</div>;
    if (error) return <div>Error loading history: {error.message}</div>;
    return (
      <div>
        {entries.map((entry) => (
          <HistoryEntry key={entry.id} entry={entry} />
        ))}
        {entries.length === 0 && <p>{history.length > 0 ? "No entries match." : "No history logs available."}</p>}
      </div>
    );
  };

  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <SearchToolbar
          search={search}
          onSearch={setSearch}
          onExport={() => downloadRecords("History", entries)}
        >
          <select
            className={styles.status}
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">Select Status</option>
            {FILTERS.map(({ status: value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </SearchToolbar>
        <div className={styles.panel}>
          <div className={styles.title}>HISTORY</div>
          <div className={styles.list}>{renderEntries()}</div>
        </div>
      </div>
    </div>
  );
};

export default HistoryPage;
