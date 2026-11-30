import { createLoginPage } from "./pages/login.js";
import { createRegisterPage } from "./pages/register.js";
import { createProfilePage } from "./pages/profilePage.js";
import { createDetailsPage } from "./pages/detailsPage.js";
import { getSession } from "./auth/session.js";

export function initRouter() {
  const homePage = document.querySelector("#home-page");
  const authPage = document.querySelector("#auth-page");

  if (!homePage || !authPage) return;

  const supportedPaths = ["/", "/explore", "/login", "/register", "/profile"];

  const pageTitles = {
    "/": "Online Auctions",
    "/explore": "Explore",
    "/login": "Log in",
    "/register": "Register",
    "/profile": "My Profile",
  };

  // Render Current Page

  function renderPage() {
    let path = window.location.pathname;

    // Protect Profile Page

    if (path === "/profile" && !getSession()?.accessToken) {
      window.history.replaceState({}, "", "/login");
      path = "/login";
    }

    const isDetailsPage = path.startsWith("/listing/");
    const isDynamicPage =
      path === "/login" ||
      path === "/register" ||
      path === "/profile" ||
      isDetailsPage;

    homePage.hidden = isDynamicPage;
    authPage.hidden = !isDynamicPage;

    // Render Page Content

    if (path === "/login") {
      authPage.replaceChildren(createLoginPage());
    } else if (path === "/register") {
      authPage.replaceChildren(createRegisterPage());
    } else if (path === "/profile") {
      authPage.replaceChildren(createProfilePage());
    } else if (isDetailsPage) {
      const listingId = path.slice("/listing/".length);

      authPage.replaceChildren(createDetailsPage(listingId));
    } else {
      authPage.replaceChildren();
    }

    // Update Active Navigation Link

    const navLinks = document.querySelectorAll(".site-header a[href]");

    navLinks.forEach((link) => {
      link.removeAttribute("aria-current");

      const linkPath = new URL(link.href).pathname;

      if (linkPath === path && !link.classList.contains("site-logo")) {
        link.setAttribute("aria-current", "page");
      }
    });

    // Update Document Title

    const pageTitle = isDetailsPage
      ? "Auction Details"
      : pageTitles[path] || "Online Auctions";

    document.title = `BIDCAMP | ${pageTitle}`;
  }

  // SPA Link Navigation

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;

    const link = event.target.closest("a[href]");

    if (
      !link ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      link.hasAttribute("download") ||
      (link.target && link.target !== "_self")
    ) {
      return;
    }

    const url = new URL(link.href);
    const isDetailsLink = url.pathname.startsWith("/listing/");

    if (
      url.origin !== window.location.origin ||
      (!supportedPaths.includes(url.pathname) && !isDetailsLink)
    ) {
      return;
    }

    event.preventDefault();

    // Close Mobile Menu

    if (link.closest("#mobile-menu")) {
      document.querySelector(".mobile-menu-close")?.click();
    }

    // Navigate Without Reloading

    if (url.pathname !== window.location.pathname) {
      window.history.pushState({}, "", url.pathname);

      renderPage();

      window.scrollTo(0, 0);
    }
  });

  // Browser Back and Forward

  window.addEventListener("popstate", renderPage);

  // Handle Session Changes

  function handleSessionChange() {
    if (window.location.pathname === "/profile") {
      renderPage();
    }
  }

  window.addEventListener("bidcamp:session-changed", handleSessionChange);
  window.addEventListener("storage", handleSessionChange);

  // Initial Page

  renderPage();
}
