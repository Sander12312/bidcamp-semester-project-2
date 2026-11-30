import { getSession, clearSession } from "../auth/session.js";
import { getProfile } from "../api/profile.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const BASE_URL = import.meta.env.BASE_URL;

// Navigation Helpers

function createNavLink(href, label, className) {
  const link = document.createElement("a");

  link.href = `${BASE_URL}${href.replace(/^\//, "")}`;
  link.textContent = label;
  link.className = className;

  return link;
}

function createLogoutButton(onClick) {
  const button = document.createElement("button");

  button.type = "button";
  button.className = "auth-profile-action";
  button.textContent = "Log out";

  button.addEventListener("click", onClick);

  return button;
}

// Icons

function createIcon(paths) {
  const icon = document.createElementNS(SVG_NS, "svg");

  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("fill", "none");
  icon.setAttribute("stroke", "currentColor");
  icon.setAttribute("stroke-width", "2");
  icon.setAttribute("stroke-linecap", "round");
  icon.setAttribute("stroke-linejoin", "round");
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("focusable", "false");

  icon.classList.add("size-6");

  paths.forEach((pathData) => {
    const path = document.createElementNS(SVG_NS, "path");

    path.setAttribute("d", pathData);
    icon.append(path);
  });

  return icon;
}

function createBellIcon() {
  return createIcon([
    "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9",
    "M10 21h4",
  ]);
}

function createProfileIcon() {
  return createIcon([
    "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
    "M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
    "M6 20a6 6 0 0 1 12 0",
  ]);
}

// Authentication Navigation

export function initAuthNavigation() {
  const desktopActions = document.querySelector(".nav-actions");
  const mobileNavigation = document.querySelector("#mobile-menu");
  const mobileMenu = mobileNavigation?.querySelector("ul");
  const menuToggle = document.querySelector(".menu-toggle");
  const menuClose = document.querySelector(".mobile-menu-close");

  if (!desktopActions || !mobileMenu || !menuToggle) return;

  let profileButton = null;
  let profileMenu = null;
  let profileWrapper = null;

  // Mobile Credits

  const mobileCredits = document.createElement("span");

  mobileCredits.className =
    "credits-badge ml-auto min-h-9 px-2 text-[10px] md:hidden";

  mobileCredits.setAttribute("aria-live", "polite");
  mobileCredits.hidden = true;

  menuToggle.before(mobileCredits);

  // Mobile Navigation

  const mobileGuestLinks = mobileMenu.querySelectorAll(
    `a[href="${BASE_URL}login"], a[href="${BASE_URL}register"]`,
  );

  const mobileLogoutItem = document.createElement("li");

  mobileLogoutItem.append(createLogoutButton(logOut));
  mobileMenu.append(mobileLogoutItem);

  // Profile Menu

  function closeProfileMenu() {
    if (!profileButton || !profileMenu) return;

    profileMenu.hidden = true;
    profileButton.setAttribute("aria-expanded", "false");
  }

  // Log Out

  function logOut() {
    closeProfileMenu();
    clearSession();

    if (mobileNavigation.classList.contains("is-open")) {
      menuClose?.click();
    }
  }

  // Load Credits

  async function loadCredits(creditsBadge, session) {
    let creditsText = "Credits unavailable";

    try {
      const profile = await getProfile();

      if (Number.isFinite(profile.credits)) {
        creditsText = `${new Intl.NumberFormat("nb-NO").format(profile.credits)} credits`;
      }
    } catch (error) {
      console.error("Could not load credits:", error);
    }

    // Ignore Outdated API Responses

    if (
      !creditsBadge.isConnected ||
      getSession()?.accessToken !== session.accessToken
    ) {
      return;
    }

    creditsBadge.textContent = creditsText;
    mobileCredits.textContent = creditsText;
  }

  // Update Navigation

  function updateNavigation() {
    const session = getSession();
    const isLoggedIn = Boolean(session?.accessToken);

    profileButton = null;
    profileMenu = null;
    profileWrapper = null;

    // Mobile State

    mobileCredits.hidden = !isLoggedIn;
    mobileCredits.textContent = isLoggedIn ? "Loading credits..." : "";

    mobileGuestLinks.forEach((link) => {
      link.parentElement.hidden = isLoggedIn;
    });

    mobileLogoutItem.hidden = !isLoggedIn;

    // Guest Navigation

    if (!isLoggedIn) {
      desktopActions.replaceChildren(
        createNavLink("/login", "Log in", "btn btn-outline-light"),
        createNavLink("/register", "Register", "btn btn-cta"),
      );

      return;
    }

    // Desktop Credits

    const creditsBadge = document.createElement("span");

    creditsBadge.className = "credits-badge min-h-11 px-4 text-sm";
    creditsBadge.textContent = "Loading credits...";
    creditsBadge.setAttribute("aria-live", "polite");

    // Notifications

    const notificationButton = document.createElement("button");

    notificationButton.type = "button";
    notificationButton.className = "icon-button";

    notificationButton.setAttribute(
      "aria-label",
      "Notifications (coming soon)",
    );

    notificationButton.title = "Notifications coming soon";
    notificationButton.disabled = true;

    notificationButton.append(createBellIcon());

    // Profile Button

    profileWrapper = document.createElement("div");
    profileWrapper.className = "relative";

    profileButton = document.createElement("button");

    profileButton.type = "button";
    profileButton.className = "icon-button";

    profileButton.setAttribute("aria-label", "Open profile menu");
    profileButton.setAttribute("aria-expanded", "false");
    profileButton.setAttribute("aria-controls", "auth-profile-menu");

    profileButton.append(createProfileIcon());

    // Profile Dropdown

    profileMenu = document.createElement("div");

    profileMenu.id = "auth-profile-menu";
    profileMenu.className = "auth-profile-menu";
    profileMenu.hidden = true;

    profileMenu.setAttribute("role", "group");
    profileMenu.setAttribute("aria-label", "Profile actions");

    const username = document.createElement("p");

    username.className = "label-text mb-2 border-b border-text-light/30 pb-2";
    username.textContent = session.name || "Student";

    const profileItem = createNavLink(
      "/profile",
      "My profile",
      "auth-profile-action block",
    );

    profileItem.addEventListener("click", closeProfileMenu);

    profileMenu.append(username, profileItem, createLogoutButton(logOut));

    profileWrapper.append(profileButton, profileMenu);

    // Toggle Profile Menu

    profileButton.addEventListener("click", () => {
      const shouldOpen = profileMenu.hidden;

      profileMenu.hidden = !shouldOpen;

      profileButton.setAttribute("aria-expanded", String(shouldOpen));
    });

    desktopActions.replaceChildren(
      creditsBadge,
      notificationButton,
      profileWrapper,
    );

    loadCredits(creditsBadge, session);
  }

  // Close Profile Menu

  document.addEventListener("click", (event) => {
    if (
      profileWrapper &&
      event.target instanceof Node &&
      !profileWrapper.contains(event.target)
    ) {
      closeProfileMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && profileMenu && !profileMenu.hidden) {
      closeProfileMenu();
      profileButton.focus();
    }
  });

  // Session Updates

  window.addEventListener("bidcamp:session-changed", updateNavigation);
  window.addEventListener("storage", updateNavigation);

  updateNavigation();
}
