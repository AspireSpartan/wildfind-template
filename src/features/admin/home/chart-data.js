import { STATUS } from "../../../constants/status.js";

const sameDay = (a, b) => a.toDateString() === b.toDateString();

// Counts per day for the last "length" days, ending today. Every closed request leaves one
// history entry: "Claimed" when it was approved, "Unclaimed" when it was denied.
export const statusTrends = (history, requests, length = 7, today = new Date()) => {
  const days = Array.from(
    { length },
    (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - length + 1 + i)
  );
  const perDay = (records) => {
    const dates = records.map(({ timestamp }) => new Date(timestamp));
    return days.map((day) => dates.filter((date) => sameDay(date, day)).length);
  };
  const closedAs = (status) => perDay(history.filter((entry) => entry.status === status));

  return {
    days,
    claimed: closedAs(STATUS.claimed),
    pending: perDay(requests),
    denied: closedAs(STATUS.unclaimed),
  };
};

// For items found in "year": how many of each category were claimed, out of all of them.
// Older items can have a category that is no longer in the list, which gets its own row.
export const claimedByCategory = (
  unclaimedItems,
  claimedItems,
  categoryNames,
  year = new Date().getFullYear()
) => {
  const foundThisYear = ({ date }) => date.startsWith(`${year}-`);
  const claimed = claimedItems.filter(foundThisYear).map(({ category }) => category);
  const all = [...claimed, ...unclaimedItems.filter(foundThisYear).map((item) => item.category)];
  const count = (list, name) => list.filter((category) => category === name).length;

  return [...new Set([...categoryNames, ...all.filter(Boolean)])].map((name) => {
    const total = count(all, name);
    const claimedCount = count(claimed, name);
    return {
      name,
      claimed: claimedCount,
      total,
      percentage: total ? Math.round((claimedCount / total) * 100) : 0,
    };
  });
};
