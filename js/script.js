"use strict";

const DATA_URL = "data/portfolio.json";

const $ = (id) => document.getElementById(id);

/* ---------- helpers ---------- */
function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  Object.entries(props).forEach(([key, value]) => {
    if (key === "text") node.textContent = value;
    else if (key === "class") node.className = value;
    else node.setAttribute(key, value);
  });
  [].concat(children).forEach((child) => child && node.appendChild(child));
  return node;
}

function chipList(items) {
  return el("ul", { class: "chips" }, items.map((item) => el("li", { class: "chip", text: item })));
}

function heading(id, text) {
  return el("h2", { id, text });
}

function show(section, content) {
  section.replaceChildren(content);
  section.hidden = false;
}

/* ---------- renderers ---------- */
function renderHero(info) {
  const inner = el("div", { class: "hero-inner" }, [
    el("div", {}, [
      el("p", { class: "role", text: info.title }),
      el("h1", { id: "hero-name", text: info.fullName }),
      el("p", { class: "tagline", text: info.tagline }),
      el("a", { class: "btn", href: info.ctaLink, text: info.ctaText })
    ]),
    el("img", { class: "hero-img", src: info.profileImage, alt: info.profileAlt, width: "320", height: "320" })
  ]);
  show($("hero"), inner);
}

function renderAbout(about) {
  const left = el("div", { class: "card" }, [
    el("p", { text: about.intro }),
    el("p", { text: about.background }),
    el("p", { text: about.goals })
  ]);
  const right = el("div", { class: "card" }, [
    el("h3", { text: "Interests" }),
    chipList(about.interests)
  ]);
  const container = el("div", { class: "container" }, [
    heading("about-title", "About Me"),
    el("div", { class: "about-grid" }, [left, right])
  ]);
  show($("about"), container);
}

function renderSkills(skills) {
  const cards = skills.map((group) =>
    el("article", { class: "card skill-card" }, [
      el("h3", { text: group.category }),
      chipList(group.items)
    ])
  );
  show($("skills"), el("div", { class: "container" }, [
    heading("skills-title", "Skills"),
    el("div", { class: "skills-grid" }, cards)
  ]));
}

function projectCard(project) {
  const card = el("article", { class: "card project-card" }, [
    el("img", { src: project.image, alt: project.imageAlt, width: "800", height: "500", loading: "lazy" }),
    el("div", { class: "project-body" }, [
      el("h3", { text: project.title }),
      el("p", { text: project.description }),
      chipList(project.technologies),
      el("a", { class: "btn outline", href: project.link, target: "_blank", rel: "noopener noreferrer", text: "View project" })
    ])
  ]);
  card.dataset.category = project.category || "Other";
  return card;
}

function renderProjects(projects) {
  const grid = el("div", { class: "projects-grid", id: "projects-grid" });
  const draw = (filter) => {
    grid.replaceChildren(
      ...projects.filter((p) => filter === "All" || p.category === filter).map(projectCard)
    );
  };

  const categories = ["All", ...new Set(projects.map((p) => p.category).filter(Boolean))];
  const filters = el("div", { class: "filters", role: "group", "aria-label": "Filter projects by category" });
  categories.forEach((cat) => {
    const btn = el("button", { class: "filter-btn", type: "button", "aria-pressed": String(cat === "All"), text: cat });
    btn.addEventListener("click", () => {
      filters.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      draw(cat);
    });
    filters.appendChild(btn);
  });

  draw("All");
  show($("projects"), el("div", { class: "container" }, [heading("projects-title", "Projects"), filters, grid]));
}

function renderEducation(education) {
  const cards = education.map((edu) =>
    el("article", { class: "card edu-card" }, [
      el("h3", { text: edu.program }),
      el("p", { text: edu.institution }),
      el("p", { class: "years", text: edu.years }),
      el("p", { text: edu.description })
    ])
  );
  show($("education"), el("div", { class: "container" }, [
    heading("education-title", "Education"),
    el("div", { class: "edu-list" }, cards)
  ]));
}

function renderContact(info, links) {
  const items = links.map((link) => {
    const external = link.url.startsWith("http");
    const props = { class: "btn outline", href: link.url, "aria-label": link.label, text: link.name };
    if (external) { props.target = "_blank"; props.rel = "noopener noreferrer"; }
    return el("li", {}, [el("a", props)]);
  });
  show($("contact"), el("div", { class: "container" }, [
    heading("contact-title", "Contact"),
    el("p", { text: "Want to get in touch? Reach me at " + info.email + " or through the links below." }),
    el("ul", { class: "contact-links" }, items)
  ]));
}

function renderFooter(info, footer) {
  $("footer").replaceChildren(
    el("p", { text: "© " + new Date().getFullYear() + " " + footer.copyright }),
    el("p", { text: footer.note })
  );
}

function renderNav() {
  const sections = [["hero", "Home"], ["about", "About"], ["skills", "Skills"], ["projects", "Projects"], ["education", "Education"], ["contact", "Contact"]];
  $("nav-list").replaceChildren(
    ...sections.map(([id, label]) => el("li", {}, [el("a", { href: "#" + id, "data-target": id, text: label })]))
  );
}

function renderAll(data) {
  document.title = data.personalInfo.fullName + " | Portfolio";
  $("brand").textContent = data.personalInfo.fullName.split(" ")[0] + "'s Portfolio";
  renderNav();
  renderHero(data.personalInfo);
  renderAbout(data.about);
  renderSkills(data.skills);
  renderProjects(data.projects);
  renderEducation(data.education);
  renderContact(data.personalInfo, data.socialLinks);
  renderFooter(data.personalInfo, data.footer);
}

/* ---------- loading / errors ---------- */
async function loadPortfolio() {
  const status = $("status");
  const error = $("error");
  status.hidden = false;
  error.hidden = true;
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error("Server responded with status " + response.status);
    const data = await response.json();
    renderAll(data);
    status.hidden = true;
    initScrollSpy();
  } catch (err) {
    console.warn("Portfolio load failed:", err.message);
    status.hidden = true;
    const retry = el("button", { class: "btn retry-btn", type: "button", text: "Try again" });
    retry.addEventListener("click", loadPortfolio);
    error.replaceChildren(
      el("h2", { text: "Sorry, the portfolio could not be loaded." }),
      el("p", { text: location.protocol === "file:"
        ? "This page was opened as a local file, and browsers block loading JSON that way. Run a local server (python3 -m http.server) or open the GitHub Pages link instead."
        : "Please check your connection and try again. (" + err.message + ")" }),
      retry
    );
    error.hidden = false;
  }
}

/* ---------- interactions ---------- */
// 1. Dark / light mode (remembers choice)
function initTheme() {
  const root = document.documentElement;
  const btn = $("theme-toggle");
  const apply = (theme) => {
    root.dataset.theme = theme;
    const dark = theme === "dark";
    btn.setAttribute("aria-pressed", String(dark));
    btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    $("theme-icon").innerHTML = dark ? "&#9728;" : "&#9790;";
  };
  let saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) { /* storage unavailable */ }
  apply(saved || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  btn.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    apply(next);
    try { localStorage.setItem("theme", next); } catch (e) { /* ignore */ }
  });
}

// 2. Mobile menu
function initMenu() {
  const btn = $("menu-toggle");
  const list = $("nav-list");
  const setOpen = (open) => {
    list.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  btn.addEventListener("click", () => setOpen(!list.classList.contains("open")));
  list.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
}

// 3. Back-to-top button
function initBackToTop() {
  const btn = $("to-top");
  window.addEventListener("scroll", () => { btn.hidden = window.scrollY < 400; }, { passive: true });
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

// 4. Active navigation highlight (scroll spy)
function initScrollSpy() {
  const links = document.querySelectorAll("#nav-list a");
  const sections = [...links].map((a) => $(a.dataset.target)).filter(Boolean);
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((a) => {
          const active = a.dataset.target === entry.target.id;
          a.classList.toggle("active", active);
          if (active) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
        });
      }
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  sections.forEach((s) => observer.observe(s));
}

// (5. Project category filter is built in renderProjects)

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initMenu();
  initBackToTop();
  loadPortfolio();
});
