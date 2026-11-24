export function formatSentAt(timestamp) {
  if (!timestamp) return "—";

  const date = new Date(timestamp);

  if (isNaN(date.getTime())) return "—";

  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
