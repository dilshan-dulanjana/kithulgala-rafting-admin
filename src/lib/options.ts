export const DIFFICULTY: [string, string][] = [
  ["EASY", "Easy"],
  ["MODERATE", "Moderate"],
  ["HARD", "Hard"],
  ["EXTREME", "Extreme"],
];
export const PUBLISH: [string, string][] = [
  ["PUBLISHED", "On the website"],
  ["DRAFT", "Draft, hidden"],
  ["ARCHIVED", "Archived, hidden"],
];
export const hiddenLabel = (status: string) => (status === "DRAFT" ? "Draft" : status === "ARCHIVED" ? "Archived" : undefined);
