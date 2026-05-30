const assert = require("node:assert/strict");
const test = require("node:test");

test("markdown renderer supports basic formatting and safe external links", async () => {
  global.window = { location: { href: "https://taskforge.example/" } };
  const { renderMarkdownDescription } = await import("../src/markdown.mjs");

  assert.equal(
    renderMarkdownDescription(
      "**Bold** and *italic* with `code`\n[TaskForge](https://example.com)",
    ),
    '<strong>Bold</strong> and <em>italic</em> with <code>code</code><br><a href="https://example.com" target="_blank" rel="noopener noreferrer">TaskForge</a>',
  );
});

test("markdown renderer escapes html and strips unsafe links", async () => {
  global.window = { location: { href: "https://taskforge.example/" } };
  const { renderMarkdownDescription } = await import("../src/markdown.mjs");

  assert.equal(
    renderMarkdownDescription(
      '<img src=x onerror=alert(1)> [bad](javascript:alert(1))',
    ),
    "&lt;img src=x onerror=alert(1)&gt; bad",
  );
});
