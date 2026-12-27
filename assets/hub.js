// Renders the shelves on the home page from data.js
(function () {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const icon = (it) => `<span class="icon ${it.color || "ink"}">${ICONS[it.icon] || ICONS.star}</span>`;
  const tags = (it) => it.tags && it.tags.length
    ? `<div class="meta">${it.tags.map((t) => `<span class="chip${t === "חדש" ? " new" : ""}">${esc(t)}</span>`).join("")}</div>`
    : "";
  const isExternal = (href) => /^https?:/.test(href);

  function linkCard(it) {
    const ext = isExternal(it.href) ? ' target="_blank" rel="noopener"' : "";
    return `<a class="card" href="${esc(it.href)}"${ext}>${icon(it)}<div class="body"><h3>${esc(it.title)}</h3><p>${esc(it.text)}</p>${tags(it)}</div></a>`;
  }

  function songPlayer(it) {
    const player = it.audio
      ? `<audio controls preload="metadata" aria-label="השמעת ${esc(it.title)}" src="${esc(it.audio)}">הדפדפן אינו תומך בניגון שמע.</audio>`
      : `<iframe class="suno-player" title="נגן השיר ${esc(it.title)}" src="https://suno.com/embed/${esc(it.sunoId)}" loading="lazy" allow="autoplay; encrypted-media; fullscreen" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
    const links = it.audio ? `<div class="product-actions"><a href="${esc(it.audio)}" download>הורדת השיר</a><a href="https://suno.com/song/${esc(it.sunoId)}" target="_blank" rel="noopener">השיר ב־Suno</a></div>` : "";
    return `<div class="card product"><div class="product-head">${icon(it)}<h3>${esc(it.title)}</h3></div>${player}${links}</div>`;
  }

  function soonCard(text) {
    return `<div class="card soon"><span class="icon sm ink">${ICONS.plus}</span><div class="body"><h3>בקרוב</h3><p>${text}</p></div></div>`;
  }

  function fill(id, items, render, soon) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = items.map(render).join("") + (soon ? soonCard(soon) : "");
    const count = document.querySelector(`[data-count="${id}"]`);
    if (count) count.textContent = items.length;
  }

  fill("lessons", SITE.lessons, linkCard, SITE.lessons.length ? "" : "השיעורים יעלו כאן בהמשך.");
  fill("tools", SITE.tools, linkCard);
  fill("books", SITE.books || [], (it) => `<a class="card book" href="${esc(it.href)}" target="_blank" rel="noopener" aria-label="פתיחת הספר ${esc(it.title)}"><img src="${esc(it.cover)}" alt="כריכת הספר ${esc(it.title)}" loading="lazy"><span class="book-open">לפתוח ולדפדף ←</span></a>`);

  const refs = document.getElementById("refs");
  if (refs && SITE.refs) refs.innerHTML = SITE.refs.map((it) =>
    `<div class="card product"><div class="product-head"><h3>${esc(it.title)}</h3></div><audio controls preload="none" aria-label="השמעת ${esc(it.title)}" src="${esc(it.audio)}"></audio><div class="product-actions"><a href="${esc(it.audio)}" download>הורדת הלחן</a></div></div>`).join("");

  const products = document.getElementById("products");
  let selectedSong = 0;
  if (products) {
    products.innerHTML = !SITE.products.length ? `<div class="card soon"><div class="body"><h3>בקרוב</h3><p>השירים יעלו כאן אחרי השיעור.</p></div></div><div id="selected-song"></div>` : `<div class="grid" id="selected-song"></div>`;
    const selectedSongHost = document.getElementById("selected-song");
    const showSong = () => { if (SITE.products.length) selectedSongHost.innerHTML = SITE.products.map(songPlayer).join(""); };

    const panels = [...document.querySelectorAll("[data-section-panel]")];
    const tabs = [...document.querySelectorAll("[data-section-tab]")];
    const activateSection = () => {
      const requested = decodeURIComponent(location.hash.slice(1));
      const active = panels.some((panel) => panel.id === requested) ? requested : "lessons-shelf";
      panels.forEach((panel) => { panel.hidden = panel.id !== active; });
      tabs.forEach((tab) => {
        if (tab.dataset.sectionTab === active) tab.setAttribute("aria-current", "location");
        else tab.removeAttribute("aria-current");
      });
      if (active === "products-shelf") showSong();
      else selectedSongHost.replaceChildren();
      document.documentElement.classList.add("tabs-ready");
      if (requested && requested === active) requestAnimationFrame(() => document.getElementById(active).scrollIntoView());
    };
    window.addEventListener("hashchange", activateSection);
    activateSection();
  }

  fill("worlds", SITE.worlds || [], (it) => `<a class="card book world" href="${esc(it.href)}" aria-label="כניסה לעולם ${esc(it.title)}"><img src="${esc(it.cover)}" alt="${esc(it.title)}" loading="lazy"><span class="book-open">${esc(it.title)}</span><span class="world-go">▶ להיכנס לעולם</span></a>`);

  fill("games", SITE.games || [], (it) => `<a class="card book world" href="${esc(it.href)}" aria-label="כניסה למשחק ${esc(it.title)}"><img src="${esc(it.cover)}" alt="${esc(it.title)}" loading="lazy"><span class="book-open">${esc(it.title)}</span><span class="world-go">▶ לשחק</span></a>`);

  fill("sites", SITE.sites || [], (it) => `<a class="card book world" href="${esc(it.href)}" target="_blank" rel="noopener" aria-label="כניסה לאתר ${esc(it.title)}"><img src="${esc(it.cover)}" alt="${esc(it.title)}" loading="lazy"><span class="book-open">${esc(it.title)}</span><span class="world-go">🌐 לאתר</span></a>`);
  const subTabs = [["subtab-songs", "sub-songs"], ["subtab-books", "sub-books"], ["subtab-worlds", "sub-worlds"], ["subtab-games", "sub-games"], ["subtab-sites", "sub-sites"]];
  subTabs.forEach(([t, p]) => {
    const btn = document.getElementById(t);
    if (btn) btn.addEventListener("click", () => subTabs.forEach(([t2, p2]) => {
      document.getElementById(t2).setAttribute("aria-selected", String(t2 === t));
      document.getElementById(p2).hidden = p2 !== p;
    }));
  });
})();
