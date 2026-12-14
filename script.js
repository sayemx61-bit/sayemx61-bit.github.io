(() => {
  "use strict";

  const menuToggle = document.getElementById("menuToggle");
  const primaryNav = document.getElementById("primaryNav");
  const searchTrigger = document.getElementById("searchTrigger");
  const searchDialog = document.getElementById("searchDialog");
  const searchClose = document.getElementById("searchClose");
  const searchInput = document.getElementById("siteSearchInput");
  const searchResults = document.getElementById("searchResults");
  const searchHint = document.getElementById("searchHint");
  const currentYear = document.getElementById("currentYear");

  if (currentYear) currentYear.textContent = String(new Date().getFullYear());

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
      primaryNav.classList.toggle("is-open", !isOpen);
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        primaryNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation menu");
      });
    });
  }

  const searchIndex = [
    { title: "Home — Mohammad Sayem Rahman", detail: "Introduction and profile", keywords: "home hero profile name sayem rahman web development cybersecurity", href: "#home" },
    { title: "About me", detail: "Professional background and personal approach", keywords: "about introduction background professional learning responsible practice", href: "#about" },
    { title: "Education — BSc in Information Technology", detail: "Daffodil Institute of IT · 2016", keywords: "education bsc bachelor information technology it daffodil institute 2016 degree", href: "#education" },
    { title: "Experience — Web Development", detail: "Development Network · 2016–2019", keywords: "experience professional work web development development network company 2016 2017 2018 2019", href: "#experience" },
    { title: "Web Development", detail: "HTML and CSS · Professional experience", keywords: "skill web developer html css websites frontend", href: "#skills" },
    { title: "Linux & Kali Linux", detail: "Command line and security-focused Linux practice", keywords: "linux kali terminal command line cli", href: "#skills" },
    { title: "Networking Basics", detail: "TCP/IP, DNS, HTTP and network fundamentals", keywords: "network networking tcp ip dns http ports", href: "#skills" },
    { title: "Web Security", detail: "Responsible security learning and web labs", keywords: "web security ethical hacking cybersecurity owasp", href: "#skills" },
    { title: "Kali Linux Home Lab", detail: "Practice environment · In progress", keywords: "project kali linux home lab tools terminal", href: "#projects" },
    { title: "TryHackMe Practice", detail: "Guided cybersecurity training · In progress", keywords: "tryhackme practice rooms guided security labs", href: "#projects" },
    { title: "Security Notes & Write-ups", detail: "Personal knowledge base · Planned", keywords: "security notes writeups documentation github learning journal", href: "#projects" },
    { title: "Contact and social links", detail: "LinkedIn and GitHub", keywords: "contact connect linkedin github social", href: "#contact" }
  ];

  function normalize(value) {
    return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9+#.\s-]/g, " ").replace(/\s+/g, " ").trim();
  }

  function makeResult(item, index) {
    const link = document.createElement("a");
    link.className = "search-result";
    link.href = item.href;
    link.dataset.resultIndex = String(index);

    const textWrap = document.createElement("span");
    const title = document.createElement("strong");
    title.textContent = item.title;
    const detail = document.createElement("small");
    detail.textContent = item.detail;
    textWrap.append(title, detail);

    const arrow = document.createElement("span");
    arrow.className = "result-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    link.append(textWrap, arrow);
    link.addEventListener("click", () => closeSearch());
    return link;
  }

  function renderSuggestions() {
    searchResults.replaceChildren();
    const suggestions = document.createElement("div");
    suggestions.className = "search-suggestions";
    ["Education", "Experience", "Kali Linux", "Projects"].forEach((term) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = term;
      button.addEventListener("click", () => {
        searchInput.value = term;
        renderResults(term);
        searchInput.focus();
      });
      suggestions.append(button);
    });
    searchResults.append(suggestions);
    searchHint.textContent = "Quick searches — or type a name, skill, company, or project.";
  }

  function renderResults(query) {
    const normalizedQuery = normalize(query);
    searchResults.replaceChildren();

    if (!normalizedQuery) {
      renderSuggestions();
      return;
    }

    const terms = normalizedQuery.split(" ").filter(Boolean);
    const matches = searchIndex
      .map((item) => ({ item, score: terms.reduce((score, term) => {
        const haystack = normalize(`${item.title} ${item.detail} ${item.keywords}`);
        if (haystack.includes(term)) return score + (normalize(item.title).includes(term) ? 3 : 1);
        return score;
      }, 0) }))
      .filter((entry) => entry.score === terms.length || entry.score >= Math.max(1, terms.length - 1))
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);

    if (matches.length === 0) {
      const empty = document.createElement("p");
      empty.className = "search-empty";
      empty.textContent = `No results found for “${query}”. Try Education, Web Development, Kali Linux, or Projects.`;
      searchResults.append(empty);
      searchHint.textContent = "No matching section found.";
      return;
    }

    matches.forEach(({ item }, index) => searchResults.append(makeResult(item, index)));
    searchHint.textContent = `${matches.length} matching ${matches.length === 1 ? "result" : "results"}. Select one to jump to that section.`;
  }

  function openSearch() {
    if (!searchDialog || typeof searchDialog.showModal !== "function") return;
    if (!searchDialog.open) searchDialog.showModal();
    renderSuggestions();
    window.setTimeout(() => searchInput && searchInput.focus(), 30);
  }

  function closeSearch() {
    if (searchDialog && searchDialog.open) searchDialog.close();
  }

  if (searchTrigger) searchTrigger.addEventListener("click", openSearch);
  if (searchClose) searchClose.addEventListener("click", closeSearch);
  if (searchInput) searchInput.addEventListener("input", (event) => renderResults(event.target.value));

  if (searchDialog) {
    searchDialog.addEventListener("click", (event) => {
      if (event.target === searchDialog) closeSearch();
    });
    searchDialog.addEventListener("close", () => {
      if (searchInput) searchInput.value = "";
      if (searchResults) searchResults.replaceChildren();
    });
  }

  document.addEventListener("keydown", (event) => {
    const isShortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
    if (isShortcut) {
      event.preventDefault();
      openSearch();
    }
  });
})();
