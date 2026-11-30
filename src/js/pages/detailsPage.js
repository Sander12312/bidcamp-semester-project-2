import { getListingById, placeBid } from "../api/listings.js";
import { getProfile } from "../api/profile.js";
import { getSession } from "../auth/session.js";

import { createCoinIcon, createClockIcon } from "../components/listingCard.js";

import { createConfirmBidModal } from "../components/confirmBidModal.js";

const BASE_URL = import.meta.env.BASE_URL;

// Shared Helpers

const MESSAGE_CLASSES = "small-text text-text-light/85";

function createElement(tag, className = "", text) {
  const element = document.createElement(tag);

  element.className = className;

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
}

function formatCredits(amount) {
  return `${new Intl.NumberFormat("nb-NO").format(amount)} credits`;
}

// Image Gallery

function createImageGallery(listing) {
  const gallery = createElement("div", "w-full min-w-0");

  const imageContainer = createElement(
    "div",
    "image-placeholder details-image-container w-full min-w-0 rounded-lg bg-white",
  );

  gallery.append(imageContainer);

  // Only Use Images From the API

  const images = Array.isArray(listing.media)
    ? listing.media.filter((image) => image?.url)
    : [];

  function createPlaceholder() {
    return createElement(
      "p",
      "p-6 text-center text-sm text-text-dark/60",
      "No image available",
    );
  }

  // No Images

  if (images.length === 0) {
    imageContainer.append(createPlaceholder());

    return gallery;
  }

  // Main Image

  const mainImage = document.createElement("img");

  mainImage.className = "h-full w-full object-contain";

  const thumbnailButtons = [];
  const dotButtons = [];

  mainImage.addEventListener("error", () => {
    imageContainer.replaceChildren(createPlaceholder());
  });

  // Update Gallery Navigation

  function updateSelection(buttons, activeIndex) {
    buttons.forEach((button, index) => {
      const isActive = index === activeIndex;

      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  }

  // Change Active Image

  function showImage(index) {
    const image = images[index];

    mainImage.src = image.url;
    mainImage.alt =
      image.alt || `${listing.title || "Auction"} - image ${index + 1}`;

    imageContainer.replaceChildren(mainImage);

    updateSelection(thumbnailButtons, index);
    updateSelection(dotButtons, index);
  }

  // Gallery Navigation Button

  function createGalleryButton(className, index) {
    const button = createElement("button", className);

    button.type = "button";

    button.setAttribute(
      "aria-label",
      `Show image ${index + 1} of ${images.length}`,
    );

    button.addEventListener("click", () => {
      showImage(index);
    });

    return button;
  }

  // Navigation Only When Multiple Images Exist

  if (images.length > 1) {
    const thumbnails = createElement(
      "div",
      "mt-3 hidden w-full gap-3 overflow-x-auto pb-2 md:flex",
    );

    const dots = createElement(
      "div",
      "mt-3 flex items-center justify-center gap-2 md:hidden",
    );

    images.forEach((image, index) => {
      // Desktop Thumbnail

      const thumbnailButton = createGalleryButton(
        "details-gallery-thumbnail",
        index,
      );

      const thumbnailImage = document.createElement("img");

      thumbnailImage.className = "h-full w-full object-contain";
      thumbnailImage.src = image.url;
      thumbnailImage.alt = "";
      thumbnailImage.loading = "lazy";

      thumbnailButton.append(thumbnailImage);
      thumbnails.append(thumbnailButton);

      thumbnailButtons.push(thumbnailButton);

      // Mobile Navigation Dot

      const dot = createGalleryButton("details-gallery-dot", index);

      dots.append(dot);
      dotButtons.push(dot);
    });

    gallery.append(thumbnails, dots);
  }

  showImage(0);

  return gallery;
}

// Seller Information

function createSellerInfo(seller) {
  const sellerRow = createElement("div", "flex items-center gap-3");

  const sellerName = seller?.name || "Unknown seller";

  const avatarClasses = "avatar size-10 border-2 border-primary";

  // Avatar Fallback

  const fallback = createElement(
    "span",
    `${avatarClasses} avatar-fallback text-sm`,
    sellerName.charAt(0).toUpperCase(),
  );

  fallback.setAttribute("aria-hidden", "true");

  let avatar = fallback;

  // Use Avatar From API When Available

  if (seller?.avatar?.url) {
    const image = document.createElement("img");

    image.className = avatarClasses;
    image.src = seller.avatar.url;
    image.alt = seller.avatar.alt || `${sellerName}'s profile picture`;

    image.addEventListener("error", () => image.replaceWith(fallback), {
      once: true,
    });

    avatar = image;
  }

  const sellerText = createElement(
    "p",
    "label-text",
    `Published by ${sellerName}`,
  );

  sellerRow.append(avatar, sellerText);

  return sellerRow;
}

// Auction Data

function getHighestBid(bids) {
  const amounts = bids.map((bid) => Number(bid.amount)).filter(Number.isFinite);

  return amounts.length ? Math.max(...amounts) : null;
}

function formatBidDate(date) {
  const bidDate = new Date(date);

  if (Number.isNaN(bidDate.getTime())) {
    return "—";
  }

  return bidDate.toLocaleString("nb-NO", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

// Bid History

function createBidHistory(bids) {
  const section = createElement(
    "section",
    "details-bid-history mt-8 w-full pb-10 md:mt-10",
  );

  const heading = createElement(
    "h2",
    "section-title mb-4 text-center font-bold md:mb-5 md:text-left md:text-3xl",
    "Bid history",
  );

  section.append(heading);

  // No Bids

  if (bids.length === 0) {
    section.append(
      createElement(
        "p",
        "rounded-md bg-primary/15 px-4 py-3 text-sm",
        "No bids have been placed yet.",
      ),
    );

    return section;
  }

  // Bid History Table

  const table = createElement("table", "details-history-table");

  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");

  ["Date", "User", "Bid"].forEach((text, index) => {
    const th = createElement("th", "", text);

    th.scope = "col";

    if (index === 0) {
      th.classList.add("hidden", "md:table-cell");
    }

    headerRow.append(th);
  });

  thead.append(headerRow);

  const tbody = document.createElement("tbody");

  // Newest Bids First

  const sortedBids = [...bids].sort(
    (a, b) => new Date(b.created).getTime() - new Date(a.created).getTime(),
  );

  sortedBids.forEach((bid) => {
    const row = document.createElement("tr");

    const dateCell = createElement(
      "td",
      "hidden md:table-cell",
      formatBidDate(bid.created),
    );

    const userCell = createElement(
      "td",
      "",
      bid.bidder?.name || "Unknown bidder",
    );

    // Bid Amount

    const amountCell = document.createElement("td");

    const amountRow = createElement("span", "inline-flex items-center gap-2");

    const amountText = createElement(
      "span",
      "font-semibold",
      formatCredits(bid.amount),
    );

    amountRow.append(createCoinIcon(), amountText);
    amountCell.append(amountRow);

    row.append(dateCell, userCell, amountCell);
    tbody.append(row);
  });

  table.append(thead, tbody);
  section.append(table);

  return section;
}

// Bid Form

function createBidForm(id, highestBid, endTime) {
  const form = createElement("form", "flex w-full flex-col gap-3");

  const minimumBid = highestBid === null ? 1 : Math.floor(highestBid) + 1;

  let availableCredits = null;

  // Bid Input

  const input = document.createElement("input");

  input.className =
    "form-input border border-transparent px-4 py-3 text-center text-sm focus:border-cta";

  input.type = "number";
  input.name = "amount";
  input.placeholder = "Enter your bid...";
  input.required = true;
  input.step = "1";
  input.min = String(minimumBid);

  input.setAttribute("aria-label", "Bid amount in credits");

  // Place Bid Button

  const submitButton = createElement(
    "button",
    "btn btn-cta details-bid-submit",
    "Place bid",
  );

  submitButton.type = "submit";

  // Available Credits

  const creditsText = createElement(
    "p",
    "text-xs text-text-light/80",
    "Loading your credits...",
  );

  creditsText.setAttribute("aria-live", "polite");

  // Feedback

  const feedback = createElement("p", "text-center text-sm");

  feedback.setAttribute("role", "alert");
  feedback.hidden = true;

  function showFeedback(message) {
    feedback.textContent = message;
    feedback.hidden = false;
  }

  // Load Credits

  async function loadCredits() {
    try {
      const profile = await getProfile();

      if (!form.isConnected) return;

      const credits = profile?.credits;

      if (Number.isFinite(credits)) {
        availableCredits = credits;

        creditsText.textContent = `You have ${formatCredits(credits)}`;
      } else {
        creditsText.textContent = "Credits unavailable";
      }
    } catch (error) {
      console.error("Could not load credits:", error);

      if (form.isConnected) {
        creditsText.textContent = "Credits unavailable";
      }
    }
  }

  // Submit Bid Form

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const amount = Number(input.value);

    // Validate Amount

    if (!Number.isInteger(amount) || amount < minimumBid) {
      showFeedback(`Your bid must be at least ${minimumBid} credits.`);
      return;
    }

    // Check Auction End

    if (endTime <= Date.now()) {
      showFeedback("This auction has ended.");
      return;
    }

    // Check Available Credits

    if (availableCredits !== null && amount > availableCredits) {
      showFeedback("You don't have enough credits for this bid.");
      return;
    }

    feedback.hidden = true;

    // Confirm Bid Modal

    const modal = createConfirmBidModal(amount, async () => {
      await placeBid(id, amount);

      // Refresh After Successful Bid

      window.location.reload();
    });

    document.body.append(modal);
    modal.showModal();
  });

  form.append(input, submitButton, creditsText, feedback);

  loadCredits();

  return form;
}

// Auction Countdown

function formatCountdown(minutesLeft) {
  const days = Math.floor(minutesLeft / 1440);
  const hours = Math.floor((minutesLeft % 1440) / 60);
  const minutes = minutesLeft % 60;

  if (days > 0) {
    return `Auction ends in: ${days}d ${hours}h ${minutes}m`;
  }

  if (hours > 0) {
    return `Auction ends in: ${hours}h ${minutes}m`;
  }

  return `Auction ends in: ${minutes}m`;
}

function startCountdown(container, countdownText, endTime, bidForm) {
  let countdownInterval;

  function updateCountdown() {
    if (!container.isConnected) {
      clearInterval(countdownInterval);
      return;
    }

    if (!Number.isFinite(endTime)) {
      countdownText.textContent = "End date unavailable";
      return;
    }

    const minutesLeft = Math.max(0, Math.ceil((endTime - Date.now()) / 60000));

    // Auction Has Ended

    if (minutesLeft === 0) {
      countdownText.textContent = "Auction ended";

      if (bidForm?.isConnected) {
        bidForm.replaceWith(
          createElement("p", MESSAGE_CLASSES, "This auction has ended."),
        );
      }

      clearInterval(countdownInterval);
      return;
    }

    countdownText.textContent = formatCountdown(minutesLeft);
  }

  updateCountdown();

  if (Number.isFinite(endTime) && endTime > Date.now()) {
    countdownInterval = setInterval(updateCountdown, 60000);
  }
}

// Bid Panel

function createBidPanel(listing, id, highestBid, endTime) {
  const bidArea = createElement("section", "details-bid-area");

  const bidTitle = createElement(
    "h2",
    "text-base font-bold",
    "Current highest bid",
  );

  const bidAmount = createElement(
    "p",
    "details-highest-bid value-text text-2xl",
  );

  const formattedBid =
    highestBid === null ? "No bids yet" : formatCredits(highestBid);

  bidAmount.append(createCoinIcon(), createElement("span", "", formattedBid));

  // Countdown

  const endsAt = createElement(
    "p",
    "label-text flex items-center justify-center gap-2 text-center text-red-300",
  );

  const countdownText = createElement("span", "", "Loading countdown...");

  if (Number.isFinite(endTime)) {
    endsAt.title = `Auction ends: ${new Date(endTime).toLocaleString("nb-NO")}`;
  }

  endsAt.append(createClockIcon(), countdownText);

  bidArea.append(bidTitle, bidAmount, endsAt);

  // Session and Auction Status

  const session = getSession();

  const isOwner = Boolean(
    session?.name &&
    listing.seller?.name &&
    session.name.toLowerCase() === listing.seller.name.toLowerCase(),
  );

  const isEnded = Number.isFinite(endTime) && endTime <= Date.now();

  let bidForm = null;

  // Auction Has Ended

  if (isEnded) {
    bidArea.append(
      createElement("p", MESSAGE_CLASSES, "This auction has ended."),
    );
  } else if (!Number.isFinite(endTime)) {
    // Missing End Date

    bidArea.append(
      createElement("p", MESSAGE_CLASSES, "Bidding is currently unavailable."),
    );
  } else if (!session?.accessToken) {
    // Not Logged In

    const message = createElement(
      "p",
      MESSAGE_CLASSES,
      "You must be logged in to place a bid.",
    );

    const loginLink = createElement("a", "btn btn-cta", "Log in to bid");

    loginLink.href = `${BASE_URL}login`;

    bidArea.append(message, loginLink);
  } else if (isOwner) {
    // Own Listing

    bidArea.append(
      createElement(
        "p",
        MESSAGE_CLASSES,
        "You cannot bid on your own listing.",
      ),
    );
  } else {
    // Active Auction

    bidForm = createBidForm(id, highestBid, endTime);

    bidArea.append(bidForm);
  }

  return {
    element: bidArea,
    countdownText,
    bidForm,
  };
}

// Details Page

export function createDetailsPage(id) {
  const container = createElement(
    "div",
    "page-container text-text-dark sm:px-6 md:px-6 md:py-8 lg:px-8",
  );

  const status = createElement(
    "p",
    "py-8 text-center text-sm",
    "Loading auction...",
  );

  status.setAttribute("role", "status");

  container.append(status);

  // Load Auction

  async function loadAuction() {
    try {
      const listing = await getListingById(id);

      if (!container.isConnected) return;

      // Back Link

      const backLink = createElement(
        "a",
        "details-back-link label-text mb-6 inline-flex items-center transition-colors hover:text-primary",
        "← Back to auctions",
      );

      backLink.href = `${BASE_URL}explore`;

      // Product Information

      const title = createElement(
        "h1",
        "section-title font-bold leading-tight",
        listing.title || "Untitled auction",
      );

      const category = createElement(
        "span",
        "category-badge badge-text bg-primary/20 px-4 py-1 text-primary",
        listing.tags?.[0] || "Other",
      );

      const seller = createSellerInfo(listing.seller);

      const description = createElement(
        "p",
        "details-description small-text whitespace-pre-line",
        listing.description || "No description provided.",
      );

      const info = createElement("div", "details-info");

      info.append(title, category, seller, description);

      // Image Gallery

      const gallery = createImageGallery(listing);

      // Auction Data

      const bids = Array.isArray(listing.bids) ? listing.bids : [];

      const highestBid = getHighestBid(bids);
      const endTime = new Date(listing.endsAt).getTime();

      // Bid Panel

      const bidPanel = createBidPanel(listing, id, highestBid, endTime);

      // Main Layout

      const layout = createElement("div", "details-layout");

      layout.append(gallery, info, bidPanel.element);

      // Bid History

      const historySection = createBidHistory(bids);

      // Display Page

      container.replaceChildren(backLink, layout, historySection);

      // Start Countdown

      startCountdown(
        container,
        bidPanel.countdownText,
        endTime,
        bidPanel.bidForm,
      );
    } catch (error) {
      if (!container.isConnected) return;

      console.error("Could not load auction:", error);

      status.textContent =
        "Could not load this auction. Please try again later.";
    }
  }

  loadAuction();

  return container;
}
