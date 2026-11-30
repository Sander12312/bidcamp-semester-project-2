import {
  getProfile,
  getProfileListings,
  getProfileBids,
} from "../api/profile.js";

import { getListingById } from "../api/listings.js";

import {
  createListingCard,
  createCoinIcon,
} from "../components/listingCard.js";

import { createListingModal } from "../components/createListingModal.js";
import { createEditProfileModal } from "../components/editProfileModal.js";
import { createEditListingModal } from "../components/editListingModal.js";
import { createDeleteListingModal } from "../components/deleteListingModal.js";

const BASE_URL = import.meta.env.BASE_URL;

// Shared Helpers

const UNKNOWN_BID_STATUS = {
  text: "Status unavailable",
  className: "profile-bid-status--unknown",
};

function createElement(tag, className = "", text) {
  const element = document.createElement(tag);

  element.className = className;

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
}

function openModal(dialog, container) {
  container.append(dialog);

  dialog.addEventListener("close", () => dialog.remove(), {
    once: true,
  });

  dialog.showModal();
}

function createNewListingButton(onClick, className) {
  const button = createElement(
    "button",
    `profile-new-listing-button ${className}`,
    "+ New listing",
  );

  button.type = "button";
  button.addEventListener("click", onClick);

  return button;
}

// Profile Avatar

function createProfileAvatar(profile) {
  const avatarClasses = "avatar size-20 border-2 border-cta md:size-24";

  const fallback = createElement(
    "div",
    `${avatarClasses} avatar-fallback text-3xl uppercase`,
    profile.name?.charAt(0).toUpperCase() || "?",
  );

  if (!profile.avatar?.url) {
    return fallback;
  }

  const image = document.createElement("img");

  image.className = avatarClasses;
  image.src = profile.avatar.url;
  image.alt = profile.avatar.alt || `Profile picture of ${profile.name}`;

  image.addEventListener("error", () => image.replaceWith(fallback), {
    once: true,
  });

  return image;
}

// Profile Header

function createProfileHeader(profile, onNewListing, onEditProfile) {
  const layout = createElement("div", "profile-layout");

  const profileName = profile.name || "Student";

  // Banner

  const banner = createElement("div", "profile-banner");

  const bannerImage = document.createElement("img");

  bannerImage.className = "profile-banner-image";
  bannerImage.src = profile.banner?.url || `${BASE_URL}images/background.png`;
  bannerImage.alt = profile.banner?.alt || "Profile banner";

  const bannerContent = createElement("div", "profile-banner-content");

  const avatar = createProfileAvatar(profile);

  const bannerIdentity = createElement(
    "div",
    "flex min-w-0 flex-col items-start gap-1",
  );

  const mobileName = createElement(
    "span",
    "max-w-full break-words text-xl font-bold text-text-light md:hidden",
    profileName,
  );

  const editButton = createElement(
    "button",
    "profile-edit-button",
    "Edit profile",
  );

  editButton.type = "button";
  editButton.addEventListener("click", onEditProfile);

  bannerIdentity.append(mobileName, editButton);
  bannerContent.append(avatar, bannerIdentity);
  banner.append(bannerImage, bannerContent);

  // Profile Information

  const overview = createElement("div", "profile-overview text-text-dark");

  const about = createElement("div", "min-w-0");

  const desktopName = createElement(
    "h2",
    "section-title hidden font-bold md:block",
    profileName,
  );

  const bio = createElement(
    "p",
    "small-text whitespace-pre-line md:mt-2",
    profile.bio?.trim() || "No bio added yet.",
  );

  about.append(desktopName, bio);

  // Mobile New Listing Button

  const mobileNewListing = createNewListingButton(
    onNewListing,
    "profile-new-listing-mobile",
  );

  // Credits

  const creditPanel = createElement("div", "profile-credit-panel");

  const creditTitle = createElement("h3", "text-xl font-bold", "Credit score:");

  const creditBadge = createElement(
    "span",
    "credits-badge min-h-11 gap-2 px-5 text-sm",
  );

  const creditIcon = createElement(
    "span",
    "inline-flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-text-dark text-xs font-bold",
    "C",
  );

  creditIcon.setAttribute("aria-hidden", "true");

  const creditsText = Number.isFinite(profile.credits)
    ? `${new Intl.NumberFormat("nb-NO").format(profile.credits)} credits`
    : "Credits unavailable";

  const creditAmount = createElement("span", "", creditsText);

  creditBadge.append(creditIcon, creditAmount);
  creditPanel.append(creditTitle, creditBadge);

  overview.append(about, mobileNewListing, creditPanel);
  layout.append(banner, overview);

  return layout;
}

// Calculate My Bid Status

function getBidStatus(bid, listing) {
  const bids = listing?.bids;
  const endTime = new Date(listing?.endsAt).getTime();

  if (!Array.isArray(bids) || bids.length === 0 || !Number.isFinite(endTime)) {
    return UNKNOWN_BID_STATUS;
  }

  const amounts = bids
    .map((item) => Number(item.amount))
    .filter(Number.isFinite);

  const myHighestBid = Number(bid.amount);

  if (amounts.length === 0 || !Number.isFinite(myHighestBid)) {
    return UNKNOWN_BID_STATUS;
  }

  const highestBid = Math.max(...amounts);

  const isLeading = myHighestBid === highestBid;
  const isEnded = endTime <= Date.now();

  // Ended Auction

  if (isEnded) {
    return isLeading
      ? {
          text: "Won",
          className: "profile-bid-status--won",
        }
      : {
          text: "Expired",
          className: "profile-bid-status--expired",
        };
  }

  // Active Auction

  return isLeading
    ? {
        text: "Winning",
        className: "profile-bid-status--winning",
      }
    : {
        text: "Outbid",
        className: "profile-bid-status--outbid",
      };
}

// Highest Personal Bid per Listing

function getHighestPersonalBids(bids) {
  const bidsByListing = new Map();

  bids.forEach((bid) => {
    const listingId = bid.listing?.id;

    if (!listingId) return;

    const previous = bidsByListing.get(listingId);

    if (!previous || Number(bid.amount) > Number(previous.amount)) {
      bidsByListing.set(listingId, bid);
    }
  });

  return Array.from(bidsByListing.values());
}

// My Bids Card

function createBidRow(bid, listing, hasCurrentData) {
  const row = createElement("article", "card profile-bid-row text-text-dark");

  const titleText = listing.title || "Untitled auction";
  const firstImage = listing.media?.[0];

  // Product Image

  const placeholder = createElement(
    "div",
    "profile-bid-image image-placeholder px-1 text-xs text-primary",
    "No image",
  );

  let image = placeholder;

  if (firstImage?.url) {
    const imageElement = document.createElement("img");

    imageElement.className = "profile-bid-image";
    imageElement.src = firstImage.url;
    imageElement.alt = firstImage.alt || titleText;
    imageElement.loading = "lazy";

    imageElement.addEventListener(
      "error",
      () => imageElement.replaceWith(placeholder),
      { once: true },
    );

    image = imageElement;
  }

  // Title and Category

  const heading = createElement("div", "profile-bid-heading");

  const title = createElement("h3", "card-title break-words", titleText);

  const category = createElement(
    "span",
    "category-badge bg-primary/20 px-2 py-0.5 text-[10px] text-primary md:text-xs",
    listing.tags?.[0] || "Other",
  );

  heading.append(title, category);

  // Personal Highest Bid

  const amountBox = createElement(
    "div",
    "profile-bid-amount text-xs md:text-sm",
  );

  const amountLabel = createElement("span", "text-xs", "Your highest bid:");

  const amountValue = createElement(
    "span",
    "inline-flex items-center gap-1 font-semibold",
  );

  const formattedAmount = new Intl.NumberFormat("nb-NO").format(bid.amount);

  amountValue.append(
    createCoinIcon(),
    createElement("span", "", `${formattedAmount} credits`),
  );

  amountBox.append(amountLabel, amountValue);

  // Bid Status

  const bidStatus = hasCurrentData
    ? getBidStatus(bid, listing)
    : UNKNOWN_BID_STATUS;

  const status = createElement(
    "span",
    `status-badge profile-bid-status ${bidStatus.className}`,
    bidStatus.text,
  );

  // View Details

  const detailsLink = createElement("a", "profile-bid-details", "View details");

  detailsLink.href = `${BASE_URL}listing/${encodeURIComponent(listing.id)}`;

  detailsLink.setAttribute("aria-label", `View details for ${titleText}`);

  row.append(image, heading, amountBox, status, detailsLink);

  return row;
}

// Load Current Bid Details

async function loadBidRow(bid) {
  let listing = bid.listing;
  let hasCurrentData = false;

  try {
    listing = await getListingById(bid.listing.id);
    hasCurrentData = true;
  } catch (error) {
    console.warn("Could not refresh bid status:", error);
  }

  return createBidRow(bid, listing, hasCurrentData);
}

// Listing Action Button

function createListingActionButton(label, className, listing, onClick) {
  const button = createElement("button", className, label);

  button.type = "button";

  button.setAttribute("aria-label", `${label} ${listing.title || "listing"}`);

  button.addEventListener("click", onClick);

  return button;
}

// My Listing Card

function createOwnListingCard(listing, refresh, container) {
  const card = createListingCard({
    ...listing,
    category: listing.tags?.[0] || "Other",
  });

  const actions = createElement("div", "profile-listing-actions");

  // Edit Button

  const editButton = createListingActionButton(
    "Edit",
    "btn btn-cta",
    listing,
    () => {
      const modal = createEditListingModal(listing, refresh);

      openModal(modal, container);
    },
  );

  // Delete Button

  const deleteButton = createListingActionButton(
    "Delete",
    "btn btn-danger",
    listing,
    () => {
      const modal = createDeleteListingModal(listing, refresh);

      openModal(modal, container);
    },
  );

  actions.append(editButton, deleteButton);
  card.append(actions);

  return card;
}

// My Listings and My Bids

function createMyListingsSection(onNewListing) {
  const section = createElement(
    "section",
    "profile-listings-section mt-8 pb-10 md:mt-12",
  );

  const heading = createElement("h2", "sr-only", "My auctions");

  // Toolbar

  const toolbar = createElement(
    "div",
    "mb-6 flex items-center justify-center md:justify-between",
  );

  // Tabs

  const tabs = createElement(
    "div",
    "tabs profile-tabs mx-auto w-fit bg-primary md:mx-0",
  );

  const listingsTab = createElement("button", "tab tab-active", "My listings");

  const bidsTab = createElement("button", "tab", "My bids");

  listingsTab.type = "button";
  bidsTab.type = "button";

  listingsTab.setAttribute("aria-pressed", "true");
  bidsTab.setAttribute("aria-pressed", "false");

  tabs.append(listingsTab, bidsTab);

  // Desktop New Listing Button

  const desktopNewListing = createNewListingButton(
    onNewListing,
    "profile-new-listing-desktop",
  );

  toolbar.append(tabs, desktopNewListing);

  // Loading and Error Feedback

  const status = createElement(
    "p",
    "py-6 text-center text-sm text-text-dark",
    "Loading your listings...",
  );

  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");

  // Tab Content

  const listingsGrid = createElement("div", "profile-listings-grid");

  const bidsList = createElement("div", "profile-bids-list");

  bidsList.hidden = true;

  section.append(heading, toolbar, status, listingsGrid, bidsList);

  let requestId = 0;

  // Request Helpers

  function isCurrentRequest(currentRequest, content) {
    return (
      section.isConnected && !content.hidden && currentRequest === requestId
    );
  }

  function showLoading(message, content) {
    status.hidden = false;
    status.textContent = message;

    content.replaceChildren();
  }

  // Switch Tabs

  function selectTab(showBids) {
    requestId++;

    listingsGrid.hidden = showBids;
    bidsList.hidden = !showBids;

    listingsTab.classList.toggle("tab-active", !showBids);
    bidsTab.classList.toggle("tab-active", showBids);

    listingsTab.setAttribute("aria-pressed", String(!showBids));
    bidsTab.setAttribute("aria-pressed", String(showBids));
  }

  // Load My Listings

  async function refresh() {
    if (listingsGrid.hidden) return;

    const currentRequest = ++requestId;

    showLoading("Loading your listings...", listingsGrid);

    try {
      const listings = await getProfileListings();

      if (!isCurrentRequest(currentRequest, listingsGrid)) return;

      if (listings.length === 0) {
        status.textContent = "You haven't created any listings yet.";
        return;
      }

      const cards = listings.map((listing) =>
        createOwnListingCard(listing, refresh, section),
      );

      listingsGrid.replaceChildren(...cards);

      status.hidden = true;
    } catch (error) {
      if (!isCurrentRequest(currentRequest, listingsGrid)) return;

      console.error("Could not load listings:", error);

      status.textContent =
        "Could not load your listings. Please try again later.";
    }
  }

  // Load My Bids

  async function showMyBids() {
    selectTab(true);

    const currentRequest = ++requestId;

    showLoading("Loading your bids...", bidsList);

    try {
      const bids = await getProfileBids();

      if (!isCurrentRequest(currentRequest, bidsList)) return;

      if (bids.length === 0) {
        status.textContent = "You haven't placed any bids yet.";
        return;
      }

      const highestBids = getHighestPersonalBids(bids);

      if (highestBids.length === 0) {
        status.textContent =
          "Your bids were found, but their auction details are unavailable.";
        return;
      }

      // Get Current Auction Data

      const rows = await Promise.all(highestBids.map(loadBidRow));

      if (!isCurrentRequest(currentRequest, bidsList)) return;

      bidsList.replaceChildren(...rows);

      status.hidden = true;
    } catch (error) {
      if (!isCurrentRequest(currentRequest, bidsList)) return;

      console.error("Could not load bids:", error);

      status.textContent = "Could not load your bids. Please try again later.";
    }
  }

  // Tab Events

  listingsTab.addEventListener("click", () => {
    selectTab(false);
    refresh();
  });

  bidsTab.addEventListener("click", showMyBids);

  return {
    element: section,
    refresh,
  };
}

// Profile Page

export function createProfilePage() {
  const container = createElement("div", "page-container");

  const section = createElement("section", "py-5 md:py-8");

  const heading = createElement("h1", "sr-only", "My profile");

  const status = createElement("p", "body-text", "Loading profile...");

  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");

  const content = document.createElement("div");

  section.append(heading, status, content);
  container.append(section);

  // Load Profile

  async function loadProfile() {
    try {
      let profile = await getProfile();

      if (!container.isConnected) return;

      let profileHeader;
      let listingsSection;

      // Create Listing Modal

      const listingModal = createListingModal(() => {
        listingsSection.refresh();
      });

      function openNewListing() {
        listingModal.showModal();
      }

      // Edit Profile Modal

      function openEditProfile() {
        const modal = createEditProfileModal(profile, async () => {
          profile = await getProfile();

          if (!container.isConnected) return;

          const updatedHeader = createProfileHeader(
            profile,
            openNewListing,
            openEditProfile,
          );

          profileHeader.replaceWith(updatedHeader);

          profileHeader = updatedHeader;
        });

        openModal(modal, content);
      }

      // Profile Content

      profileHeader = createProfileHeader(
        profile,
        openNewListing,
        openEditProfile,
      );

      listingsSection = createMyListingsSection(openNewListing);

      content.replaceChildren(
        profileHeader,
        listingsSection.element,
        listingModal,
      );

      status.remove();

      listingsSection.refresh();
    } catch (error) {
      if (!container.isConnected) return;

      console.error("Could not load profile:", error);

      status.textContent =
        "Could not load your profile. Please try again later.";
    }
  }

  loadProfile();

  return container;
}
