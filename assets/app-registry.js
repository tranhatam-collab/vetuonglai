(function () {
  const STATUS_LABEL = {
    live: "LIVE",
    coming: "COMING",
    planned: "PLANNED",
    preview: "PREVIEW",
  };

  function detectLang() {
    const path = location.pathname || "";
    if (path.startsWith("/en")) return "en";
    if (path.startsWith("/vi")) return "vi";
    return (document.documentElement.lang || "vi").slice(0, 2);
  }

  function statusClass(status) {
    const s = String(status || "coming").toLowerCase();
    if (s === "live") return "live";
    if (s === "preview" || s === "member-preview") return "preview";
    if (s === "planned") return "planned";
    return "coming";
  }

  function renderApps(apps, container) {
    container.replaceChildren();
    for (const app of apps) {
      const card = document.createElement("article");
      card.className = "app-card";
      card.dataset.key = app.key || "";

      const meta = document.createElement("div");
      meta.className = "meta";

      const status = document.createElement("span");
      const kind = statusClass(app.status);
      status.className = "status " + kind;
      status.textContent = STATUS_LABEL[kind] || STATUS_LABEL.coming;

      meta.appendChild(status);

      const title = document.createElement("h3");
      title.textContent = app.title || app.key || "App";

      const desc = document.createElement("p");
      desc.textContent = app.desc || "";

      const open = document.createElement("a");
      open.className = "open";
      open.href = app.url || "#";
      open.rel = "noopener noreferrer";
      open.textContent = detectLang() === "en" ? "Open →" : "Mở →";

      card.append(meta, title, desc, open);
      container.appendChild(card);
    }
  }

  async function loadEmbed(slot, lang) {
    const nodes = document.querySelectorAll('[data-embed="' + slot + '"]');
    if (!nodes.length) return;
    const path = "/embeds/" + lang + "/home." + slot + ".html";
    try {
      const res = await fetch(path, { headers: { Accept: "text/html" } });
      if (!res.ok) return;
      const html = await res.text();
      nodes.forEach((node) => {
        node.innerHTML = html;
      });
    } catch (_) {
      /* embeds are optional */
    }
  }

  async function boot() {
    const lang = detectLang();
    const container = document.querySelector("[data-apps-container]");
    if (container) {
      try {
        const res = await fetch("/data/apps." + lang + ".json", {
          headers: { Accept: "application/json" },
        });
        if (res.ok) {
          const apps = await res.json();
          if (Array.isArray(apps)) renderApps(apps, container);
        }
      } catch (_) {
        /* keep empty grid if registry unavailable */
      }
    }
    await Promise.all([
      loadEmbed("after-hero", lang),
      loadEmbed("before-footer", lang),
    ]);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
