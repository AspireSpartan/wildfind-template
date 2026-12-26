const digitsOnly = (value) => value.replace(/\D/g, "");

// Shapes what is typed to a format such as "##-####-###", where each # is a digit. Whatever
// stands before the first # is added when it is left out, like the country code in "63##########".
export const fillFormat = (value, format) => {
  if (!format) return value;
  const start = format.split("#")[0];
  const code = digitsOnly(start);
  const typed = digitsOnly(value);
  // Still typing the code, or deleting it
  if (code.startsWith(typed)) return start.startsWith(value) ? value : typed;

  // Without the code it is a local number, which can have a 0 in front that the code replaces.
  let digits = typed.startsWith(code) ? typed.slice(code.length) : typed.replace(/^0/, "");
  let filled = start;
  for (const character of format.slice(start.length)) {
    if (!digits) break;
    filled += character === "#" ? digits[0] : character;
    if (character === "#" || character === digits[0]) digits = digits.slice(1);
  }
  return filled;
};

// A plain grey picture for records without a photo.
export const placeholderImage = (width, height) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#ddd"/><text x="50%" y="50%" fill="#777" font-family="sans-serif" font-size="14" text-anchor="middle" dominant-baseline="middle">No photo</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};
