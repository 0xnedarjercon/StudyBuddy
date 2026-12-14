/** implements:REQ-CE-Cht-008 */
function formatLatex(tex) {
  let s = tex.trim();

  // Strip \text{...}, \textbf{...}, \mathrm{...}, \mathbf{...} wrappers
  s = s.replace(
    /\\(?:text|textbf|textit|mathrm|mathbf|mathit|operatorname)\{([^{}]*)\}/g,
    "$1",
  );

  // Convert \frac{num}{den} into readable (num) / (den)
  s = s.replace(
    /\\frac\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g,
    "($1) / ($2)",
  );

  // Convert common math symbols to crisp Unicode
  const symbols = {
    "\\sum": "∑",
    "\\prod": "∏",
    "\\int": "∫",
    "\\cdot": "·",
    "\\times": "×",
    "\\div": "÷",
    "\\pm": "±",
    "\\approx": "≈",
    "\\neq": "≠",
    "\\leq": "≤",
    "\\geq": "≥",
    "\\to": "→",
    "\\rightarrow": "→",
    "\\leftarrow": "←",
    "\\Rightarrow": "⇒",
    "\\infty": "∞",
    "\\alpha": "α",
    "\\beta": "β",
    "\\gamma": "γ",
    "\\theta": "θ",
    "\\lambda": "λ",
    "\\sigma": "σ",
    "\\mu": "μ",
    "\\pi": "π",
    "\\log": "log",
    "\\exp": "exp",
    "\\sin": "sin",
    "\\cos": "cos",
    "\\min": "min",
    "\\max": "max",
    "\\left": "",
    "\\right": "",
    "\\,": " ",
    "\\;": " ",
    "\\ ": " ",
  };

  for (const [cmd, uni] of Object.entries(symbols)) {
    s = s.split(cmd).join(uni);
  }

  // Convert subscripts x_{n} or x_n -> x<sub>n</sub> and superscripts x^{2} or x^2 -> x<sup>2</sup>
  s = s.replace(/_\{([^{}]+)\}/g, "<sub>$1</sub>");
  s = s.replace(/_([a-zA-Z0-9])/g, "<sub>$1</sub>");
  s = s.replace(/\^\{([^{}]+)\}/g, "<sup>$1</sup>");
  s = s.replace(/\^([a-zA-Z0-9])/g, "<sup>$1</sup>");

  // Remove any remaining stray curly braces or backslashes
  s = s.replace(/[{}]/g, "").replace(/\\([a-zA-Z]+)/g, "$1");

  return s.trim();
}

/** implements:REQ-CE-Cht-008 */
function renderMarkdown(md) {
  if (!md) return "";

  let text = md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const codeBlocks = [];
  text = text.replace(/```[\w]*\n([\s\(\S\)]*?)```/g, /** implements:REQ-CE-Cht-008 */ (_, code) => {
    codeBlocks.push(`<pre><code>${code}</code></pre>`);
    return `__CODE_BLOCK_${codeBlocks.length - 1}__`;
  });

  text = text.replace(/((?:\|.+?\|\r?\n)+)/g, /** implements:REQ-CE-Cht-008 */ (tableBlock) => {
    const rows = tableBlock.trim().split(/\r?\n/);
    if (rows.length < 2 || !rows[1].includes("---")) return tableBlock;

    let html = "<table><thead><tr>";
    rows[0]
      .split("|")
      .slice(1, -1)
      .forEach(/** implements:REQ-CE-Cht-008 */ (h) => {
        html += `<th>${h.trim()}</th>`;
      });
    html += "</tr></thead><tbody>";

    for (let i = 2; i < rows.length; i++) {
      const cells = rows[i].split("|").slice(1, -1);
      if (!cells.length) continue;
      html += "<tr>";
      cells.forEach(/** implements:REQ-CE-Cht-008 */ (c) => {
        html += `<td>${c.trim()}</td>`;
      });
      html += "</tr>";
    }
    html += "</tbody></table>";
    return html;
  });
  // 4. Inline formatting: inline code / math, bold, and italic
  text = text.replace(/`([^`]+)`/g, (_, content) => {
    if (content.includes("\\") || /[_^]/.test(content)) {
      return `<span class="math-inline">${formatLatex(content)}</span>`;
    }
    return `<code>${content}</code>`;
  });
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

  text = text.replace(/`([^`]+)`/g, "<code>$1</code>");

  text = text.replace(/\*([^*]+)\*/g, "<em>$1</em>");

  text = text.replace(/^### (.+)$/gm, "<h3>$1</h3>");
  text = text.replace(/^## (.+)$/gm, "<h2>$1</h2>");
  text = text.replace(/^# (.+)$/gm, "<h1>$1</h1>");
  text = text.replace(/^\s*[-*]\s+(.+)$/gm, "<li>$1</li>");
  text = text.replace(/(<li>.*<\/li>\n?)+/g, /** implements:REQ-CE-Cht-008 */ (match) => `<ul>${match}</ul>`);

  text = text.replace(/\n{2,}/g, "</p><p>").replace(/\n/g, "<br>");
  text = `<p>${text}</p>`;
  text = text.replace(/<p>\s*(<(?:table|ul|pre|h[1-3])>)/g, "$1");
  text = text.replace(/(<\/(?:table|ul|pre|h[1-3])>)\s*<\/p>/g, "$1");
  text = text.replace(/<p><\/p>/g, "");

  codeBlocks.forEach(/** implements:REQ-CE-Cht-008 */ (block, idx) => {
    text = text.replace(`__CODE_BLOCK_${idx}__`, block);
  });

  return text;
}
