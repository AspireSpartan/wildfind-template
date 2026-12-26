import { useState } from "react";
import SearchToolbar from "../../../components/SearchToolbar/SearchToolbar";
import { CATEGORY_NAMES } from "../../../constants/categories";
import { useList } from "../../../hooks/useList";
import { downloadRecords } from "../../../services/export";
import { itemsFromCsv } from "../../../services/item-csv";
import { importItems } from "../../../services/items";
import { LISTS } from "../../../services/lists";
import { matchesSearch } from "../../../utils/search";
import ItemTile from "./ItemTile";
import RecordDetails from "./RecordDetails";
import StatusDropdown from "./StatusDropdown";
import styles from "./ItemsPage.module.css";

const STATUS_LISTS = {
  "Claimed Items": LISTS.claimedItems,
  "Unclaimed Items": LISTS.items,
  "Pending Request": LISTS.requests,
};

const MAX_ERRORS_SHOWN = 5;

const describeErrors = (errors) => {
  const more = errors.length - MAX_ERRORS_SHOWN;
  return [
    "Nothing was imported. Please fix this in the file first:",
    ...errors.slice(0, MAX_ERRORS_SHOWN),
    ...(more > 0 ? [`...and ${more} more`] : []),
  ].join("\n");
};

const ItemsPage = () => {
  const [status, setStatus] = useState(null); // Null until the admin picks one
  const [search, setSearch] = useState("");
  const [opened, setOpened] = useState(null); // The record whose details are shown
  const shownStatus = status || "Unclaimed Items";
  const { items: records, error, loading } = useList(STATUS_LISTS[shownStatus]);
  const items = records.filter(({ title, category, id }) =>
    matchesSearch([title, category, id], search)
  );

  // Every imported item is a found item nobody has claimed, whichever list is open.
  const handleImport = async (file) => {
    try {
      const { items: added, skipped, errors } = itemsFromCsv(await file.text(), CATEGORY_NAMES);
      const note = skipped > 0 ? ` ${skipped} already have a Record ID and will be skipped.` : "";

      if (errors.length > 0) {
        alert(describeErrors(errors));
      } else if (added.length === 0) {
        alert(`There are no new items in this file.${note}`);
      } else if (
        window.confirm(`Add ${added.length} item(s)? The public dashboard will list them.${note}`)
      ) {
        await importItems(added);
        setStatus("Unclaimed Items");
        alert(`${added.length} item(s) imported.`);
      }
    } catch (err) {
      console.error("Error importing items:", err);
      alert(`Nothing was imported. ${err.message}`);
    }
  };

  const renderItems = () => {
    if (loading) return <div>Loading items...</div>;
    if (error) return <div>Error loading items: {error.message}</div>;
    return (
      <div className={styles.list}>
        <div className={styles.listContent}>
          <div className={styles.grid}>
            {items.map((item) => (
              <ItemTile key={item.id} item={item} onOpen={() => setOpened(item)} />
            ))}
            {items.length === 0 && (
              <p>{records.length > 0 ? "No items match." : "There is nothing in this list."}</p>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <div className={styles.title}>{shownStatus.toUpperCase()}</div>
        <SearchToolbar
          search={search}
          onSearch={setSearch}
          onExport={() => downloadRecords(shownStatus, items)}
          onImport={handleImport}
        >
          <StatusDropdown
            selected={status || "Status"}
            options={Object.keys(STATUS_LISTS)}
            onSelect={setStatus}
          />
        </SearchToolbar>
        {renderItems()}
        {opened && <RecordDetails record={opened} onClose={() => setOpened(null)} />}
      </div>
    </div>
  );
};

export default ItemsPage;
