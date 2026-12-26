// Spreadsheet programs run a cell that starts with one of these as a formula. Visitors write
// some of what we export, so such text gets a ' in front, and parseCsv takes it off again.
const FORMULA_START = /^[=+\-@\t\r]/;
const ESCAPED_FORMULA = /^'(?=[=+\-@\t\r])/;

const toCell = (value) => {
  const text = String(value ?? "");
  const safe = FORMULA_START.test(text) ? `'${text}` : text;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

// Turns rows (lists of cells) into CSV text. The first character tells Excel it is UTF-8.
export const toCsv = (rows) =>
  `\uFEFF${rows.map((row) => row.map(toCell).join(",")).join("\r\n")}\r\n`;

// Turns CSV text into rows of cells. Cells in quotes can hold commas, quotes and line breaks.
export const parseCsv = (text) => {
  const rows = [];
  let row = [];
  let cell = "";
  let isQuoted = false;

  const endCell = () => {
    row.push(cell.replace(ESCAPED_FORMULA, ""));
    cell = "";
  };
  const endRow = () => {
    endCell();
    rows.push(row);
    row = [];
  };

  const source = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  for (let i = 0; i < source.length; i += 1) {
    const character = source[i];
    if (isQuoted) {
      if (character !== '"') cell += character;
      else if (source[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else isQuoted = false;
    } else if (character === '"' && cell === "") isQuoted = true;
    else if (character === ",") endCell();
    else if (character === "\n") endRow();
    else cell += character;
  }
  if (cell !== "" || row.length > 0) endRow();
  return rows;
};
