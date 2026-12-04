const DATA_URL = "data/portfolio.json";

const state = {
  data: null,
  selectedCategory: "All",
  searchQuery: ""
};

const statusBanner = document.getElementById("status-banner");
const portfolioContent = document.getElementById("portfolio-content");

async function loadPortfolio() {
  statusBanner.textContent = "Loading portfolio data...";
  statusBanner.classList.remove("error");
  statusBanner.hidden = false;
  portfolioContent.hidden = true;

  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`HTTP error ${response.status} while loading ${DATA_URL}`);
    }

    const data = await response.json();
    state.data = data;

    renderAll(data);
    statusBanner.hidden = true;
    portfolioContent.hidden = false;
  } catch (error) {
    statusBanner.textContent =
      `Unable to load portfolio content (${error.message}). Please check that data/portfolio.json exists and is valid JSON.`;
    statusBanner.classList.add("error");
    statusBanner.hidden = false;
    portfolioContent.hidden = true;
  }
}

function renderAll(data) {
  renderHero(data.personalInfo);
  renderAbout(data.personalInfo);
  renderSkills(data.skills || []);
  renderCategoryFilters(data.projects || []);
  renderProjects(data.projects || []);
  renderEducation(data.education || []);
  renderContact(data.personalInfo, data.socialLinks || []);
  renderFooter(data.personalInfo);
}

function renderHero(info) {
  document.title = `${info.fullName} | Portfolio`;
  document.getElementById("brand-name").textContent = info.fullName;

  const heroEl = document.getElementById("hero");
  heroEl.innerHTML = `
    <div>
      <p class="tech-tag">${escapeHtml(info.role)}</p>
      <h1 id="hero-heading">${escapeHtml(info.fullName)}</h1>
      <p>${escapeHtml(info.tagline)}</p>
      <a href="${escapeAttr(info.ctaLink)}" class="btn">${escapeHtml(info.ctaText)}</a>
    </div>
    <div>
      <img
        src="${escapeAttr(info.profileImage)}"
        alt="${escapeAttr(info.profileAlt || info.fullName)}"
        class="profile-photo"
      />
    </div>
  `;
}

function renderAbout(info) {
  const aboutEl = document.getElementById("about-content");
  const paragraphs = Array.isArray(info.about) ? info.about : [info.about];
  aboutEl.innerHTML = paragraphs
    .map((text) => `<p>${escapeHtml(text)}</p>`)
    .join("");
}

function renderSkills(skills) {
  const skillsGrid = document.getElementById("skills-grid");
  skillsGrid.innerHTML = skills
    .map((group) => {
      const itemsHtml = (group.items || [])
        .map((skill) => `<li>${escapeHtml(skill)}</li>`)
        .join("");

      return `
        <article class="card">
          <h3>${escapeHtml(group.category)}</h3>
          <ul>${itemsHtml}</ul>
        </article>
      `;
    })
    .join("");
}

function renderCategoryFilters(projects) {
  const filterContainer = document.getElementById("filter-buttons");
  const categories = ["All", ...new Set(projects.map((p) => p.category).filter(Boolean))];

  filterContainer.innerHTML = categories
    .map((category) => {
      const activeClass = state.selectedCategory === category ? "active" : "";
      return `
        <button
          type="button"
          class="btn btn-secondary filter-btn ${activeClass}"
          data-category="${escapeAttr(category)}"
        >
          ${escapeHtml(category)}
        </button>
      `;
    })
    .join("");

  filterContainer.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedCategory = btn.dataset.category;
      renderCategoryFilters(state.data.projects || []);
      renderProjects(state.data.projects || []);
    });
  });
}

function renderProjects(projects) {
  const projectsGrid = document.getElementById("projects-grid");
  const query = state.searchQuery.trim().toLowerCase();

  const filtered = projects.filter((project) => {
    const matchesCategory =
      state.selectedCategory === "All" || project.category === state.selectedCategory;

    const techString = (project.technologies || []).join(" ").toLowerCase();
    const matchesQuery =
      !query ||
      (project.title || "").toLowerCase().includes(query) ||
      (project.description || "").toLowerCase().includes(query) ||
      techString.includes(query);

    return matchesCategory && matchesQuery;
  });

  if (filtered.length === 0) {
    projectsGrid.innerHTML = `<p class="card">No matching projects found.</p>`;
    return;
  }

  projectsGrid.innerHTML = filtered
    .map((project) => {
      const techBadges = (project.technologies || [])
        .map((tech) => `<li class="tech-tag">${escapeHtml(tech)}</li>`)
        .join("");

      return `
        <article class="card">
          <img
            src="${escapeAttr(project.image)}"
            alt="${escapeAttr(project.alt || project.title)}"
            class="project-thumb"
          />
          <h3>${escapeHtml(project.title)}</h3>
          <p>${escapeHtml(project.description)}</p>
          <ul class="tech-list" aria-label="Technologies used">${techBadges}</ul>
          <a href="${escapeAttr(project.link)}" target="_blank" rel="noopener noreferrer" class="btn">
            View Project
          </a>
        </article>
      `;
    })
    .join("");
}

function renderEducation(educationList) {
  const eduContainer = document.getElementById("education-list");
  eduContainer.innerHTML = educationList
    .map(
      (edu) => `
      <article class="card">
        <h3>${escapeHtml(edu.program)}</h3>
        <p><strong>${escapeHtml(edu.institution)}</strong> (${escapeHtml(edu.period || edu.year || "")})</p>
        <p>${escapeHtml(edu.description)}</p>
      </article>
    `
    )
    .join("");
}

function renderContact(info, socialLinks) {
  const contactEl = document.getElementById("contact-content");
  const linksHtml = socialLinks
    .map(
      (item) => `
      <a href="${escapeAttr(item.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">
        ${escapeHtml(item.platform)}
      </a>
    `
    )
    .join(" ");

  contactEl.innerHTML = `
    <div class="card">
      <p>Email: <a href="mailto:${escapeAttr(info.email)}">${escapeHtml(info.email)}</a></p>
      <div class="filter-buttons">${linksHtml}</div>
    </div>
  `;
}

function renderFooter(info) {
  document.getElementById("footer-text").textContent =
    info.copyright || `${info.fullName} Portfolio`;
}

function setupInteractions() {
  const menuToggle = document.getElementById("menu-toggle");
  const primaryNav = document.getElementById("primary-nav");

  menuToggle.addEventListener("click", () => {
    const isOpen = primaryNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  primaryNav.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      primaryNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  const themeToggle = document.getElementById("theme-toggle");
  themeToggle.addEventListener("click", () => {
    const isLight = document.body.classList.toggle("light-theme");
    themeToggle.textContent = isLight ? "Dark Mode" : "Light Mode";
  });

  const searchInput = document.getElementById("project-search");
  searchInput.addEventListener("input", (event) => {
    state.searchQuery = event.target.value;
    if (state.data) {
      renderProjects(state.data.projects || []);
    }
  });

  document.getElementById("back-to-top").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");
  window.addEventListener("scroll", () => {
    let currentId = "";
    sections.forEach((sec) => {
      const top = sec.offsetTop - 120;
      if (window.scrollY >= top) {
        currentId = sec.id;
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    });
  });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}

setupInteractions();
loadPortfolio();