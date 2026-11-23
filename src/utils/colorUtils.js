export const getContactColorClass = (color) => ({
  "#f59e0b": "contact-amber",
  "#eab308": "contact-yellow",
  "#fbbf24": "contact-warm",
  "#059669": "contact-green",
  "#8b5cf6": "contact-purple"
}[color] || "contact-amber");

export const getProjectColorClass = (color) => ({
  "#f59e0b": "project-color-amber",
  "#d97706": "project-color-amber",
  "#eab308": "project-color-amber",
  "#f97316": "project-color-orange",
  "#fbbf24": "project-color-amber",
  "#dc2626": "project-color-red-dark"
}[color] || "project-color-amber");

