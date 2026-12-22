/* Shared interactive behavior for standalone tutorials in learning-doc */
(function () {
  const root = document.documentElement;
  const themeKey = root.dataset.themeKey || "learning-doc-theme";

  // Synced Read Mode (black & white newspaper theme, shared with homepage)
  const themeBtn = document.getElementById("theme-toggle");
  function applyReadMode(enabled) {
    if (enabled) {
      root.setAttribute("data-theme", "read");
    } else {
      root.removeAttribute("data-theme");
    }
    if (themeBtn) {
      themeBtn.textContent = enabled ? "Exit Read Mode" : "Read Mode";
      themeBtn.setAttribute("aria-pressed", String(enabled));
    }
  }
  applyReadMode(localStorage.getItem(themeKey) === "read");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") !== "read";
      applyReadMode(next);
      localStorage.setItem(themeKey, next ? "read" : "default");
    });
  }

  // Mobile TOC toggle
  const tocToggle = document.getElementById("toc-toggle");
  const sidebar = document.getElementById("sidebar");
  if (tocToggle && sidebar) {
    tocToggle.addEventListener("click", () => {
      const open = sidebar.classList.toggle("open");
      tocToggle.setAttribute("aria-expanded", String(open));
    });

    document.querySelectorAll("#toc-list a").forEach(link => {
      link.addEventListener("click", () => {
        if (window.innerWidth <= 900) {
          sidebar.classList.remove("open");
          tocToggle.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  // TOC search filter
  const searchInput = document.getElementById("toc-search");
  const tocItems = Array.from(document.querySelectorAll("#toc-list li"));
  if (searchInput && tocItems.length > 0) {
    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase();
      tocItems.forEach(li => {
        const match = li.textContent.toLowerCase().includes(q);
        li.classList.toggle("hidden", !match);
      });
    });
  }

  // Lightweight multi-language syntax highlighter (safe on textContent)
  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  const HIGHLIGHT_RULES = {
    java: {
      kw: new Set([
        "abstract","assert","boolean","break","byte","case","catch","char","class",
        "const","continue","default","do","double","else","enum","extends","final",
        "finally","float","for","if","implements","import","instanceof","int",
        "interface","long","native","new","null","package","permits","private",
        "protected","public","record","return","sealed","short","static","strictfp",
        "super","switch","synchronized","this","throw","throws","transient","try",
        "true","false","var","void","volatile","while","yield"
      ]),
      re: /("""[\s\S]*?"""|\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@[A-Za-z_]\w*|\b\d[\d_]*(?:\.\d[\d_]*)?[fFlLdD]?\b|\b[A-Za-z_]\w*\b)/g
    },
    python: {
      kw: new Set([
        "False","None","True","and","as","assert","async","await","break","case",
        "class","continue","def","del","elif","else","except","finally","for",
        "from","global","if","import","in","is","lambda","match","nonlocal","not",
        "or","pass","raise","return","try","type","while","with","yield"
      ]),
      re: /([furbFURB]{0,2}"""[\s\S]*?"""|[furbFURB]{0,2}'''[\s\S]*?'''|#[^\n]*|[furbFURB]{0,2}"(?:\\.|[^"\\])*"|[furbFURB]{0,2}'(?:\\.|[^'\\])*'|@[A-Za-z_]\w*|\b0[xXoObB][\da-fA-F_]+\b|\b\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?j?\b|\b[A-Za-z_]\w*\b)/g
    },
    javascript: {
      kw: new Set([
        "async","await","break","case","catch","class","const","continue","debugger",
        "default","delete","do","else","export","extends","false","finally","for",
        "from","function","get","if","import","in","instanceof","let","new","null",
        "of","return","set","static","super","switch","this","throw","true","try",
        "typeof","undefined","var","void","while","with","yield"
      ]),
      re: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b0[xXoObB][\da-fA-F_]+\b|\b\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?n?\b|\b[A-Za-z_$][\w$]*\b)/g
    },
    typescript: {
      kw: new Set([
        "abstract","any","as","asserts","async","await","bigint","boolean","break","case",
        "catch","class","const","continue","debugger","declare","default","delete","do",
        "else","enum","export","extends","false","finally","for","from","function","get",
        "if","implements","import","in","infer","instanceof","interface","is","keyof","let",
        "module","namespace","never","new","null","number","object","of","out","override",
        "private","protected","public","readonly","return","satisfies","set","static",
        "string","super","switch","symbol","this","throw","true","try","type","typeof",
        "undefined","unique","unknown","var","void","while","with","yield"
      ]),
      re: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@[A-Za-z_]\w*|\b0[xXoObB][\da-fA-F_]+\b|\b\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?n?\b|\b[A-Za-z_$][\w$]*\b)/g
    },
    rust: {
      kw: new Set([
        "as","async","await","break","const","continue","crate","dyn","else","enum",
        "extern","false","fn","for","if","impl","in","let","loop","match","mod","move",
        "mut","pub","ref","return","self","Self","static","struct","super","trait",
        "true","type","unsafe","use","where","while"
      ]),
      re: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#!?\[[^\]]*\]|"(?:\\.|[^"\\])*"|'[A-Za-z_]\w*\b|'(?:\\.|[^'\\])'|\b0[xXoObB][\da-fA-F_]+\b|\b\d[\d_]*(?:\.\d[\d_]*)?(?:[iu](?:8|16|32|64|128|size)|f(?:32|64))?\b|\b[A-Za-z_]\w*!?\b)/g
    },
    sql: {
      kw: new Set([
        "CREATE","TABLE","INDEX","CONCURRENTLY","PRIMARY","FOREIGN","REFERENCES","KEY",
        "UNIQUE","CHECK","VARCHAR","TEXT","INT","INTEGER","BIGINT","BIGSERIAL","SERIAL",
        "NUMERIC","DECIMAL","DATE","BOOLEAN","TIMESTAMPTZ","UUID","JSONB","NOT","NULL",
        "DEFAULT","BEGIN","COMMIT","ROLLBACK","TRANSACTION","SELECT","DISTINCT","FROM",
        "WHERE","GROUP","HAVING","ORDER","BY","ASC","DESC","LIMIT","OFFSET","AS","ON",
        "JOIN","INNER","LEFT","RIGHT","FULL","OUTER","CROSS","INSERT","INTO","VALUES",
        "UPDATE","SET","DELETE","TRUNCATE","DROP","ALTER","ADD","COLUMN","RETURNING",
        "WITH","UNION","ALL","AND","OR","IN","EXISTS","BETWEEN","LIKE","ILIKE","IS",
        "CASE","WHEN","THEN","ELSE","END","OVER","PARTITION","ROWS","RANGE","FOR",
        "EXPLAIN","ANALYZE","VACUUM","USING","COUNT","SUM","AVG","MAX","MIN","COALESCE",
        "NULLIF","ROW_NUMBER","RANK","DENSE_RANK","LAG","LEAD","FILTER","CASCADE",
        "RESTRICT","CONSTRAINT"
      ]),
      re: /(--[^\n]*|'(?:''|[^'])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g
    },
    proto: {
      kw: new Set([
        "syntax","package","service","rpc","returns","stream","message",
        "string","int32","int64","bool","reserved","repeated","optional"
      ]),
      re: /(\/\/[^\n]*|"(?:\\.|[^"\\])*"|\b\d+\b|\b[A-Za-z_]\w*\b)/g
    },
    dockerfile: {
      kw: new Set(["FROM","AS","WORKDIR","COPY","RUN","USER","EXPOSE","ENTRYPOINT","ENV","CMD"]),
      re: /(#[^\n]*|"(?:\\.|[^"\\])*"|\b\d+\b|\b[A-Z_][A-Z0-9_]*\b)/g
    },
    yaml: {
      kw: new Set(["true","false","null"]),
      re: /(#[^\n]*|"(?:\\.|[^"\\])*"|^[ \t-]*[A-Za-z0-9_.-]+(?=:)|\b\d+\b|\b(?:true|false|null)\b)/gm
    },
    json: {
      kw: new Set(["true","false","null"]),
      re: /("(?:\\.|[^"\\])*"(?=\s*:)|"(?:\\.|[^"\\])*"|-?\b\d+(?:\.\d+)?\b|\b(?:true|false|null)\b)/g
    },
    http: {
      kw: new Set(["GET","POST","PUT","DELETE","PATCH","HTTP"]),
      re: /(\b(?:GET|POST|PUT|DELETE|PATCH)\b|"(?:\\.|[^"\\])*"|^[A-Za-z-]+(?=:)|HTTP\/\d\.\d \d{3} [A-Za-z ]+)/gm
    }
  };

  function highlight(code, lang) {
    const rule = HIGHLIGHT_RULES[lang];
    if (!rule) return escapeHtml(code);
    let out = "";
    let lastIndex = 0;
    let match;
    rule.re.lastIndex = 0;
    while ((match = rule.re.exec(code)) !== null) {
      out += escapeHtml(code.slice(lastIndex, match.index));
      const tok = match[0];
      const escaped = escapeHtml(tok);
      if (tok.startsWith("//") || tok.startsWith("/*") || (lang !== "rust" && tok.startsWith("#")) || tok.startsWith("--")) {
        out += `<span class="tok-cmt">${escaped}</span>`;
      } else if (lang === "rust" && (tok.startsWith("#[") || tok.startsWith("#![") || (tok.startsWith("'") && !tok.endsWith("'")))) {
        out += `<span class="tok-ann">${escaped}</span>`;
      } else if ((lang === "java" || lang === "python" || lang === "typescript") && tok.startsWith("@")) {
        out += `<span class="tok-ann">${escaped}</span>`;
      } else if (lang === "json" && tok.startsWith('"') && code[rule.re.lastIndex] === ":") {
        out += `<span class="tok-key">${escaped}</span>`;
      } else if ((lang === "yaml" || lang === "http") && !tok.startsWith('"') && code[rule.re.lastIndex] === ":") {
        out += `<span class="tok-key">${escaped}</span>`;
      } else if (tok.startsWith('"') || tok.startsWith("'") || ((lang === "javascript" || lang === "typescript") && tok.startsWith("`")) || (lang === "python" && /^[furbFURB]{1,2}["']/.test(tok))) {
        out += `<span class="tok-str">${escaped}</span>`;
      } else if (tok.startsWith("HTTP/")) {
        out += `<span class="tok-type">${escaped}</span>`;
      } else if (/^-?\d/.test(tok)) {
        out += `<span class="tok-num">${escaped}</span>`;
      } else if (rule.kw.has(tok) || (lang === "sql" && rule.kw.has(tok.toUpperCase()))) {
        out += `<span class="tok-kw">${escaped}</span>`;
      } else if ((lang === "java" || lang === "python" || lang === "javascript" || lang === "typescript" || lang === "rust") && /^[A-Z]/.test(tok) && !/^[A-Z0-9_]+$/.test(tok)) {
        out += `<span class="tok-type">${escaped}</span>`;
      } else {
        out += escaped;
      }
      lastIndex = rule.re.lastIndex;
    }
    out += escapeHtml(code.slice(lastIndex));
    return out;
  }

  document.querySelectorAll("code[class^='language-'], pre[class^='language-']").forEach(el => {
    const langMatch = el.className.match(/language-([a-z0-9]+)/i);
    if (!langMatch) return;
    el.innerHTML = highlight(el.textContent, langMatch[1].toLowerCase());
  });

  // Copy buttons
  document.querySelectorAll(".code-block").forEach(block => {
    const btn = block.querySelector(".copy-btn");
    const target = block.querySelector("code") || block.querySelector("pre");
    if (!btn || !target) return;
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(target.textContent);
        btn.textContent = "Copied!";
        btn.classList.add("copied");
        setTimeout(() => {
          btn.textContent = "Copy";
          btn.classList.remove("copied");
        }, 1500);
      } catch {
        btn.textContent = "Failed";
        setTimeout(() => { btn.textContent = "Copy"; }, 1500);
      }
    });
  });

  // Reading progress & back-to-top
  const progressBar = document.getElementById("progress-bar");
  const backToTop = document.getElementById("back-to-top");
  if (progressBar || backToTop) {
    window.addEventListener("scroll", () => {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      const pct = maxScroll > 0 ? (doc.scrollTop / maxScroll) * 100 : 0;
      if (progressBar) progressBar.style.width = `${pct}%`;
      if (backToTop) backToTop.classList.toggle("show", doc.scrollTop > 400);
    }, { passive: true });
  }
  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Active TOC highlight on scroll
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = new Map();
  document.querySelectorAll("#toc-list a").forEach(a => {
    const href = a.getAttribute("href");
    if (href && href.startsWith("#")) navLinks.set(href.slice(1), a);
  });
  if (sections.length > 0 && navLinks.size > 0 && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(a => a.classList.remove("active"));
          const active = navLinks.get(entry.target.id);
          if (active) active.classList.add("active");
        }
      });
    }, { rootMargin: "-15% 0px -75% 0px" });
    sections.forEach(sec => observer.observe(sec));
  }
})();
