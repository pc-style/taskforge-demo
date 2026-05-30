const TOKEN_PREFIX = "%%TASKFORGE_TOKEN_";
const TOKEN_SUFFIX = "%%";

export function renderMarkdownDescription(markdown = "") {
  const source = String(markdown).trim();
  if (!source) return "";

  const tokens = [];
  let html = escapeHtml(source);

  html = html.replace(/`([^`\n]+)`/g, (_, code) =>
    stash(tokens, `<code>${code}</code>`),
  );

  html = html.replace(
    /\[([^\]\n]+)\]\(([^()\s]*(?:\([^)]*\)[^()\s]*)?)\)/g,
    (_, label, href) => {
      const safeHref = sanitizeHref(unescapeHtml(href));
      if (!safeHref) return label;
      return stash(
        tokens,
        `<a href="${escapeAttribute(safeHref)}" target="_blank" rel="noopener noreferrer">${label}</a>`,
      );
    },
  );

  html = html
    .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*\n]+)\*/g, "<em>$1</em>")
    .replace(/\n/g, "<br>");

  return restore(tokens, html);
}

function stash(tokens, value) {
  const index = tokens.push(value) - 1;
  return `${TOKEN_PREFIX}${index}${TOKEN_SUFFIX}`;
}

function restore(tokens, html) {
  return html.replace(
    new RegExp(`${TOKEN_PREFIX}(\\d+)${TOKEN_SUFFIX}`, "g"),
    (_, index) => tokens[Number(index)],
  );
}

function sanitizeHref(href) {
  try {
    const url = new URL(href, window.location.href);
    if (!["http:", "https:", "mailto:"].includes(url.protocol)) return "";
    return href;
  } catch {
    return "";
  }
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttribute(value) {
  return escapeHtml(value).replaceAll("`", "&#96;");
}

function unescapeHtml(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'");
}
