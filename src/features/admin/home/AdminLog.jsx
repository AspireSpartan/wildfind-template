import { useList } from "../../../hooks/useList";
import { LISTS } from "../../../services/lists";
import styles from "./AdminLog.module.css";

const ACTION_STYLES = {
  "Reported an item": styles.red,
  "Denied a request": styles.red,
  Approved: styles.orange,
  "Deleted a message": styles.red,
};

// Imports also say how many items there were, so they are recognised by how they start.
const actionStyle = (action) =>
  action.startsWith("Imported") ? styles.orange : ACTION_STYLES[action] || "";

const AdminLog = () => {
  const { items: entries } = useList(LISTS.adminLog);

  return (
    <div className={styles.container}>
      <h2>Admin Log</h2>
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Date and Time</th>
              <th>Admin Name</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id}>
                <td>{new Date(entry.createdAt).toLocaleString()}</td>
                <td>{entry.adminName}</td>
                <td>
                  <span className={`${styles.action} ${actionStyle(entry.action)}`}>{entry.action}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminLog;
