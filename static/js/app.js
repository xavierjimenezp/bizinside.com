(() => {
  "use strict";

  const TEAM = [
    {
      id: "camille",
      initials: "CL",
      name: "Camille Laurent",
      role: "VP Engineering",
      dept: "Engineering",
      location: "Paris · CET",
      skills: ["Platform Reliability", "Rust", "Architecture"]
    },
    {
      id: "tomas",
      initials: "TN",
      name: "Tomas Novak",
      role: "Staff Infrastructure Engineer",
      dept: "Engineering",
      location: "Berlin · CET",
      skills: ["Kubernetes", "PostgreSQL", "Zero-Downtime"]
    },
    {
      id: "david",
      initials: "DO",
      name: "David Okafor",
      role: "Enterprise Revenue Director",
      dept: "Revenue",
      location: "London · GMT",
      skills: ["Renewals", "EMEA Accounts", "Deal Desk"]
    },
    {
      id: "sofia",
      initials: "SA",
      name: "Sofia Alvarez",
      role: "Solutions Engineering Lead",
      dept: "Revenue",
      location: "New York · EST",
      skills: ["Enterprise POV", "SSO/SCIM", "Security Reviews"]
    },
    {
      id: "lucas",
      initials: "LM",
      name: "Lucas Meyer",
      role: "Head of Workplace & Ops",
      dept: "Operations",
      location: "Berlin · CET",
      skills: ["Procurement", "Hybrid Hubs", "Vendor Risk"]
    },
    {
      id: "amira",
      initials: "AH",
      name: "Amira Haddad",
      role: "Finance & FP&A Controller",
      dept: "Operations",
      location: "London · GMT",
      skills: ["Forecasting", "Net-45 Billing", "Audit"]
    },
    {
      id: "hana",
      initials: "HS",
      name: "Hana Sato",
      role: "Principal Product Designer",
      dept: "Design",
      location: "Tokyo · JST",
      skills: ["Design Systems", "WCAG", "Executive UI"]
    },
    {
      id: "noah",
      initials: "NB",
      name: "Noah Brooks",
      role: "Lead Design Researcher",
      dept: "Design",
      location: "New York · EST",
      skills: ["Customer Discovery", "Prototyping", "Usability"]
    }
  ];

  const DEPT_SNAPSHOTS = [
    { dept: "Engineering", headcount: 96, sharePct: 100, pulse: 94, openRoles: 6, hubs: "Paris, Berlin, NYC" },
    { dept: "Revenue", headcount: 68, sharePct: 71, pulse: 91, openRoles: 4, hubs: "London, NYC, Paris" },
    { dept: "Operations", headcount: 52, sharePct: 54, pulse: 89, openRoles: 2, hubs: "Berlin, London, Tokyo" },
    { dept: "Design", headcount: 32, sharePct: 33, pulse: 95, openRoles: 2, hubs: "Tokyo, NYC, London" }
  ];

  const BRIEFINGS = [
    {
      id: "memo-1",
      tag: "Leadership",
      title: "Q4 Enterprise Expansion & Renewal Focus",
      author: "Maya Sterling · CEO",
      date: "Today · 3 min read",
      summary: "Aligning all squads around multi-year enterprise renewals and faster customer onboarding.",
      body: "Our top three company goals this quarter are (1) cutting enterprise security onboarding from 18 days to 7, (2) launching regional billing support for DACH and UK accounts, and (3) maintaining 99.99% core API availability through peak year-end volume.",
      expanded: false,
      bookmarked: false
    },
    {
      id: "memo-2",
      tag: "Operations",
      title: "Hybrid Studio & Quarterly Offsite Guidelines",
      author: "Lucas Meyer · Workplace Ops",
      date: "2 days ago · 4 min read",
      summary: "Updated travel stipends, regional coworking passes, and async-first Wednesday calendar norms.",
      body: "Every squad receives a dedicated Q4 collaboration budget for two-day hub sprints in Berlin, London, or NYC. Wednesdays remain meeting-light globally so engineers and designers have uninterrupted 4-hour deep-work windows.",
      expanded: false,
      bookmarked: false
    },
    {
      id: "memo-3",
      tag: "Engineering",
      title: "2026 Platform Reliability & Multi-Region Charter",
      author: "Camille Laurent · VP Engineering",
      date: "4 days ago · 5 min read",
      summary: "Automated failover game days, zero-lock schema rules, and unified incident response standards.",
      body: "Starting next sprint, every tier-1 service runs automated regional failover drills on the first Tuesday of each month. Runbooks live centrally and require a named owner with 90-day verification.",
      expanded: false,
      bookmarked: false
    }
  ];

  const state = {
    query: "",
    dept: "All",
    view: "cards"
  };

  const els = {
    searchInput: document.getElementById("bi-people-search"),
    counter: document.getElementById("bi-result-counter"),
    peopleGrid: document.getElementById("bi-people-grid"),
    snapshotPanel: document.getElementById("bi-snapshot-panel"),
    briefingGrid: document.getElementById("bi-briefing-grid"),
    bookmarkSummary: document.getElementById("bi-bookmark-summary"),
    toast: document.getElementById("bi-toast"),
    menuBtn: document.querySelector(".bi-menu-btn"),
    nav: document.getElementById("bi-nav")
  };

  let toastTimer = null;
  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => els.toast.classList.remove("is-visible"), 2400);
  }

  function setupMenu() {
    if (!els.menuBtn || !els.nav) return;
    els.menuBtn.addEventListener("click", () => {
      const open = els.nav.classList.toggle("is-open");
      els.menuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  function getFilteredTeam() {
    const needle = state.query.trim().toLowerCase();
    return TEAM.filter((member) => {
      const deptOk = state.dept === "All" || member.dept === state.dept;
      if (!deptOk) return false;
      if (!needle) return true;
      const hay = `${member.name} ${member.role} ${member.dept} ${member.location} ${member.skills.join(" ")}`.toLowerCase();
      return hay.includes(needle);
    });
  }

  function renderPeople() {
    if (!els.peopleGrid) return;
    const filtered = getFilteredTeam();
    if (els.counter) {
      els.counter.textContent = `Showing ${filtered.length} of ${TEAM.length} team members`;
    }

    els.peopleGrid.textContent = "";
    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "bi-empty";
      empty.textContent = "No team members match that search. Try clearing the search box or choosing 'All Teams'.";
      els.peopleGrid.appendChild(empty);
      return;
    }

    filtered.forEach((person) => {
      const card = document.createElement("article");
      card.className = "bi-person-card";

      const top = document.createElement("div");
      top.className = "bi-person-card__top";
      const avatar = document.createElement("span");
      avatar.className = "bi-avatar";
      avatar.textContent = person.initials;
      const tag = document.createElement("span");
      tag.className = "bi-dept-tag";
      tag.textContent = person.dept;
      top.append(avatar, tag);

      const info = document.createElement("div");
      const name = document.createElement("div");
      name.className = "bi-person-name";
      name.textContent = person.name;
      const role = document.createElement("div");
      role.className = "bi-person-role";
      role.textContent = person.role;
      const loc = document.createElement("div");
      loc.className = "bi-person-loc";
      loc.textContent = person.location;
      info.append(name, role, loc);

      const skills = document.createElement("div");
      skills.className = "bi-skills";
      person.skills.forEach((skill) => {
        const s = document.createElement("span");
        s.className = "bi-skill-tag";
        s.textContent = skill;
        skills.appendChild(s);
      });

      card.append(top, info, skills);
      els.peopleGrid.appendChild(card);
    });
  }

  function renderSnapshot() {
    if (!els.snapshotPanel) return;
    els.snapshotPanel.textContent = "";

    const rows = state.dept === "All"
      ? DEPT_SNAPSHOTS
      : DEPT_SNAPSHOTS.filter((d) => d.dept === state.dept);

    rows.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = "bi-chart-row";

      const top = document.createElement("div");
      top.className = "bi-chart-row__top";
      const title = document.createElement("strong");
      title.textContent = `${item.dept} · ${item.headcount} people`;

      const metrics = document.createElement("div");
      metrics.className = "bi-chart-metrics";
      const pulseSpan = document.createElement("span");
      pulseSpan.textContent = `Alignment Pulse: ${item.pulse}%`;
      const rolesSpan = document.createElement("span");
      rolesSpan.textContent = `Open Roles: ${item.openRoles}`;
      const hubsSpan = document.createElement("span");
      hubsSpan.textContent = `Hubs: ${item.hubs}`;
      metrics.append(pulseSpan, rolesSpan, hubsSpan);
      top.append(title, metrics);

      const track = document.createElement("div");
      track.className = "bi-bar-track";
      const fill = document.createElement("div");
      fill.className = `bi-bar-fill${idx % 2 === 1 ? " bi-bar-fill--gold" : ""}`;
      fill.style.width = `${item.sharePct}%`;
      track.appendChild(fill);

      row.append(top, track);
      els.snapshotPanel.appendChild(row);
    });
  }

  function renderBriefings() {
    if (!els.briefingGrid) return;
    const savedCount = BRIEFINGS.filter((b) => b.bookmarked).length;
    if (els.bookmarkSummary) {
      els.bookmarkSummary.textContent = `${savedCount} bookmarked`;
    }

    els.briefingGrid.textContent = "";
    BRIEFINGS.forEach((memo) => {
      const card = document.createElement("article");
      card.className = `bi-briefing-card${memo.bookmarked ? " is-bookmarked" : ""}`;

      const top = document.createElement("div");
      top.className = "bi-briefing-card__top";
      const pill = document.createElement("span");
      pill.className = "bi-mint-pill";
      pill.textContent = memo.tag;

      const bmBtn = document.createElement("button");
      bmBtn.type = "button";
      bmBtn.className = `bi-bookmark-btn${memo.bookmarked ? " is-active" : ""}`;
      bmBtn.textContent = memo.bookmarked ? "★ Saved" : "☆ Bookmark";
      bmBtn.addEventListener("click", () => {
        memo.bookmarked = !memo.bookmarked;
        showToast(memo.bookmarked ? `Bookmarked "${memo.title}"` : `Removed bookmark`);
        renderBriefings();
      });
      top.append(pill, bmBtn);

      const h4 = document.createElement("h4");
      h4.textContent = memo.title;
      const meta = document.createElement("div");
      meta.className = "bi-briefing-meta";
      meta.textContent = `${memo.author} · ${memo.date}`;
      const summary = document.createElement("p");
      summary.className = "bi-briefing-summary";
      summary.textContent = memo.summary;

      card.append(top, h4, meta, summary);

      if (memo.expanded) {
        const body = document.createElement("div");
        body.className = "bi-briefing-body";
        body.textContent = memo.body;
        card.appendChild(body);
      }

      const expBtn = document.createElement("button");
      expBtn.type = "button";
      expBtn.className = "bi-expand-btn";
      expBtn.setAttribute("aria-expanded", String(memo.expanded));
      expBtn.textContent = memo.expanded ? "Hide memo summary ↑" : "Expand full summary ↓";
      expBtn.addEventListener("click", () => {
        memo.expanded = !memo.expanded;
        renderBriefings();
      });

      card.appendChild(expBtn);
      els.briefingGrid.appendChild(card);
    });
  }

  function syncView() {
    if (!els.peopleGrid || !els.snapshotPanel) return;
    const isCards = state.view === "cards";
    els.peopleGrid.hidden = !isCards;
    els.snapshotPanel.hidden = isCards;
    if (isCards) {
      renderPeople();
    } else {
      renderSnapshot();
    }
  }

  function init() {
    setupMenu();
    if (!els.peopleGrid) return;

    if (els.searchInput) {
      els.searchInput.addEventListener("input", (event) => {
        state.query = event.target.value;
        if (state.view !== "cards") {
          state.view = "cards";
          document.querySelectorAll("[data-bi-view]").forEach((b) => {
            const active = b.getAttribute("data-bi-view") === "cards";
            b.classList.toggle("is-active", active);
            b.setAttribute("aria-pressed", String(active));
          });
        }
        syncView();
      });
    }

    document.querySelectorAll("[data-bi-dept]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.dept = btn.getAttribute("data-bi-dept") || "All";
        document.querySelectorAll("[data-bi-dept]").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
        });
        syncView();
      });
    });

    document.querySelectorAll("[data-bi-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.view = btn.getAttribute("data-bi-view") || "cards";
        document.querySelectorAll("[data-bi-view]").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        syncView();
      });
    });

    syncView();
    renderBriefings();
  }

  init();
})();
