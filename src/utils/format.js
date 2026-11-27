const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrWholeFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inrCompactFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  notation: "compact",
  maximumFractionDigits: 1,
});

/** ₹1,23,456.50 */
export const formatINR = (value) => inrFormatter.format(Number(value) || 0);

/** ₹1,23,457 (no paise) for summaries and bars */
export const formatINRWhole = (value) => inrWholeFormatter.format(Number(value) || 0);

/** ₹1.2L / ₹12K for chart axes */
export const formatINRCompact = (value) => inrCompactFormatter.format(Number(value) || 0);

/** Parses the backend's ISO strings (with or without "Z"). Returns null if invalid. */
export const parseDate = (value) => {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

/** "27 Nov, 9:14 pm", adding the year only when it isn't the current one */
export const formatDateTime = (value) => {
  const d = parseDate(value);
  if (!d) return "Unknown date";
  const sameYear = d.getFullYear() === new Date().getFullYear();
  const date = d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
  });
  const time = d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
  return `${date}, ${time.toLowerCase()}`;
};

/** Local-time YYYY-MM-DD key, for grouping by calendar day */
export const dayKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
