import { calculateStats } from "./stats.js";

// Returns ordered groups with their original entries and completed-only stat totals.
// Future calendar dates appear in an additional Future group when present.
export function groupQuestHistory(history, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  const week = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (today.getDay() + 6) % 7);
  const month = new Date(today.getFullYear(), today.getMonth(), 1);
  const groups = ["Future", "Today", "This week", "This month", "Earlier", "Undated"]
    .map((label) => ({ label, entries: [] }));

  for (const entry of Array.isArray(history) ? history : []) {
    const value = entry?.status === "active" ? entry.acceptedAt
      : entry?.status === "completed" || entry?.status === "abandoned" ? entry.endedAt : null;
    const date = value == null || value === "" ? NaN : new Date(value).getTime();
    const index = !Number.isFinite(date) ? 5 : date >= tomorrow.getTime() ? 0
      : date >= today.getTime() ? 1 : date >= week.getTime() ? 2
        : date >= month.getTime() ? 3 : 4;
    groups[index].entries.push(entry);
  }

  return groups.filter((group) => group.label !== "Future" || group.entries.length)
    .map((group) => ({ ...group, stats: calculateStats(group.entries) }));
}