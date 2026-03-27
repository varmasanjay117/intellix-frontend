/** Strips HTML tags and returns plain text. Works in both browser and Node environments. */
export function stripHtml(html: string): string {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
