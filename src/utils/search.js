// True when any of the texts contains what was typed. An empty search matches everything.
export const matchesSearch = (texts, search) => {
  const keyword = search.trim().toLowerCase();
  return texts.some((text) => text.toLowerCase().includes(keyword));
};
