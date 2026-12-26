const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  });
});

document.getElementById("year").textContent = new Date().getFullYear();

document.getElementById("themeBtn").addEventListener("click", () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
});

const filters = document.querySelectorAll(".filters button");
const search = document.getElementById("search");
let category = "all";
function showProjects() {
  const words = search.value.trim().toLowerCase();
  let count = 0;
  document.querySelectorAll(".project-card").forEach((card) => {
    const match = (category === "all" || card.dataset.cat.split(" ").includes(category))
      && card.textContent.toLowerCase().includes(words);
    card.hidden = !match;
    if (match) count++;
  });
  document.getElementById("noResults").hidden = count > 0;
}
filters.forEach((button) => button.addEventListener("click", () => {
  category = button.dataset.f;
  filters.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
  showProjects();
}));
search.addEventListener("input", showProjects);

const shareBtn = document.getElementById("shareBtn");
shareBtn.addEventListener("click", async () => {
  try {
    if (navigator.share) await navigator.share({ title: document.title, url: location.href });
    else { await navigator.clipboard.writeText(location.href); shareBtn.textContent = "Link copied"; }
  } catch (e) {}
});

// Print every project, not only the filtered ones.
document.getElementById("printBtn").addEventListener("click", () => {
  search.value = "";
  document.querySelector('.filters [data-f="all"]').click();
  window.print();
});

document.getElementById("contactForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  const email = document.getElementById("emailLink").getAttribute("href").replace("mailto:", "");
  const status = document.getElementById("formStatus");
  if (email.startsWith("YOUR_EMAIL")) {
    status.textContent = "Email isn't set up yet. Please use GitHub below.";
    return;
  }
  location.href = `mailto:${email}?subject=${encodeURIComponent("Portfolio message from " + data.get("name"))}&body=${encodeURIComponent(data.get("message"))}`;
  status.textContent = "Send the message from your email app.";
});

const tabs = document.querySelectorAll(".tabbar a");
const observer = new IntersectionObserver((entries) => {
  entries.filter((e) => e.isIntersecting).forEach((e) => tabs.forEach((tab) => {
    if (tab.hash === "#" + e.target.id) tab.setAttribute("aria-current", "true");
    else tab.removeAttribute("aria-current");
  }));
}, { rootMargin: "-40% 0px -55% 0px" });
document.querySelectorAll("main section[id]").forEach((section) => observer.observe(section));

let installPrompt;
const installBtn = document.getElementById("installBtn");
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  installBtn.hidden = false;
});
installBtn.addEventListener("click", () => {
  installPrompt.prompt();
  installBtn.hidden = true;
});
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");

document.querySelectorAll(".project-card").forEach((card) => {
  const title = card.querySelector("h3").textContent;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "ask";
  button.textContent = "Ask about this project";
  button.addEventListener("click", () => {
    const message = document.querySelector("#contactForm textarea");
    if (!message.value) message.value = `Hi Abebe, I'd like to know more about ${title}.`;
    document.getElementById("contact").scrollIntoView();
  });
  card.querySelector(".project-body").append(button);
});

// Public repositories from GitHub. The section stays hidden if this fails.
fetch("https://api.github.com/users/abu245/repos?sort=updated&per_page=5")
  .then((res) => (res.ok ? res.json() : Promise.reject()))
  .then((repos) => {
    repos.filter((repo) => !repo.fork).forEach((repo) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = repo.html_url;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = repo.name;
      const text = document.createElement("p");
      text.textContent = repo.description || repo.language || "";
      item.append(link, text);
      document.getElementById("repoList").append(item);
      document.getElementById("repos").hidden = false;
    });
  })
  .catch(() => {});
