import { marked } from "marked";

marked.setOptions({ gfm: true, breaks: false });

/** Renders admin-written markdown. Raw HTML from outside sources is escaped first. */
export function renderMarkdown(md: string, { trusted = true } = {}) {
  const src = trusted ? md : md.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return marked.parse(src, { async: false }) as string;
}
