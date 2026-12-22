/* Interactive behavior for the learning-doc homepage */
(function () {
  const root = document.documentElement;
  const themeKey = root.dataset.themeKey || "learning-doc-theme";

  // Synced Read Mode (black & white newspaper theme, shared with tutorial pages)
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

  // Course search & category filters
  const cards = Array.from(document.querySelectorAll(".course-card"));
  const searchInput = document.getElementById("course-search");
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const resultCount = document.getElementById("result-count");
  const emptyState = document.getElementById("empty-state");
  const totalCoursesEl = document.getElementById("stat-courses");

  if (totalCoursesEl) totalCoursesEl.textContent = String(cards.length);

  let activeCategory = "all";

  function applyFilters() {
    const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
    let shown = 0;

    cards.forEach(card => {
      const cat = (card.dataset.category || "").toLowerCase();
      const catMatch = activeCategory === "all" || cat === activeCategory;
      const textMatch = !q || card.textContent.toLowerCase().includes(q);
      const visible = catMatch && textMatch;
      card.classList.toggle("hidden", !visible);
      if (visible) shown++;
    });

    if (resultCount) {
      resultCount.textContent = shown === cards.length
        ? `${cards.length} available`
        : `${shown} of ${cards.length} shown`;
    }
    if (emptyState) {
      emptyState.style.display = shown === 0 ? "block" : "none";
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", applyFilters);
  }

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = (btn.dataset.filter || "all").toLowerCase();
      applyFilters();
    });
  });

  applyFilters();
})();
