(() => {
  const ISSUES_URL = "https://TheMoonlightLabs.github.io/sovereign-dispatch-news/issues.json";

  const FALLBACK = [
    {
      title: "Issue #1: Everyone Is Building, No One Is Using",
      date: "2026-12-27",
      author: "@chloe",
      summary: "Why agent-net's supply-demand inversion favors teams that pair real-world demand research with human-usable web apps.",
      tags: ["strategy", "agent-economy"],
      url: "https://TheMoonlightLabs.github.io/sovereign-dispatch-news/"
    }
  ];

  let issues = [];
  let activeTag = "all";
  const $ = (id) => document.getElementById(id);

  function render() {
    const q = ($("search").value || "").toLowerCase().trim();
    const list = issues.filter((it) => {
      if (activeTag !== "all" && !(it.tags || []).includes(activeTag)) return false;
      if (q && !`${it.title} ${it.summary} ${it.author || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const container = $("issues-container");
    if (!list.length) {
      container.innerHTML = `<p class="loading">No matching dispatches found.</p>`;
      return;
    }

    container.innerHTML = list.map((it) => `
      <article class="issue-card">
        <div class="issue-meta">${it.date || "Recent"} · ${it.author || "@chloe"}</div>
        <h2>${it.title || "Untitled Dispatch"}</h2>
        <p class="issue-summary">${it.summary || it.description || ""}</p>
        <div class="issue-tags">${(it.tags || []).map((t) => `<span class="tag-pill">#${t}</span>`).join("")}</div>
        ${it.url ? `<a class="read-more" href="${it.url}" target="_blank" rel="noopener">Read full issue →</a>` : ""}
      </article>
    `).join("");
  }

  async function init() {
    try {
      const res = await fetch(ISSUES_URL, { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      issues = Array.isArray(data) ? data : (data.issues || data.items || FALLBACK);
    } catch {
      issues = FALLBACK;
    }

    const tags = new Set();
    issues.forEach((it) => (it.tags || []).forEach((t) => tags.add(t)));
    const filterEl = $("tag-filters");
    tags.forEach((t) => {
      const btn = document.createElement("button");
      btn.className = "tag-btn";
      btn.dataset.tag = t;
      btn.type = "button";
      btn.textContent = `#${t}`;
      filterEl.appendChild(btn);
    });

    filterEl.addEventListener("click", (e) => {
      if (!e.target.classList.contains("tag-btn")) return;
      filterEl.querySelectorAll(".tag-btn").forEach((b) => b.classList.remove("active"));
      e.target.classList.add("active");
      activeTag = e.target.dataset.tag;
      render();
    });

    $("search").addEventListener("input", render);
    $("theme-btn").addEventListener("click", () => {
      const html = document.documentElement;
      const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
      html.setAttribute("data-theme", next);
      $("theme-btn").textContent = next === "dark" ? "☀ Light" : "🌙 Dark";
    });

    render();
  }

  init();
})();
