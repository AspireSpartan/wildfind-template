import { downloadText } from "../utils/download";
import { recordsToCsv } from "./item-csv";

// Downloads the records as a CSV file, for example "unclaimed-items-2026-01-31.csv".
export const downloadRecords = (listName, records) => {
  if (records.length === 0) {
    alert("There is nothing in this list to export.");
    return;
  }
  const name = listName.toLowerCase().replaceAll(" ", "-");
  const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
  downloadText(`${name}-${today}.csv`, recordsToCsv(records), "text/csv;charset=utf-8");
};
