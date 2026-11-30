import { getListingById, placeBid } from "../api/listings.js";
import { getProfile } from "../api/profile.js";
import { getSession } from "../auth/session.js";

import { createCoinIcon, createClockIcon } from "../components/listingCard.js";

import { createConfirmBidModal } from "../components/confirmBidModal.js";

// Element Helper

function createElement(tag, className = "", text) {
  const element = document.createElement(tag);
  element.className = className;

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
}

// Image Gallery

function createImageGallery(listing) {
  const gallery = createElement("div", "details-gallery");

  const imageContainer = createElement("div", "details-image-container");

  gallery.append(imageContainer);

  // Only use images from the API

  const images = Array.isArray(listing.media)
    ? listing.media.filter((image) => image?.url)
    : [];

  // No Images

  if (images.length === 0) {
    imageContainer.append(
      createElement("p", "details-image-placeholder", "No image available"),
    );

    return gallery;
  }

  // Main Image

  const mainImage = document.createElement("img");
  mainImage.className = "details-image";

  const thumbnailButtons = [];
  const dotButtons = [];

  mainImage.addEventListener("error", () => {
    imageContainer.replaceChildren(
      createElement("p", "details-image-placeholder", "No image available"),
    );
  });

  // Change Active Image

  function showImage(index) {
    const image = images[index];

    mainImage.src = image.url;
    mainImage.alt =
      image.alt || `${listing.title || "Auction"} - image ${index + 1}`;

    imageContainer.replaceChildren(mainImage);

    // Update Thumbnail Selection

    thumbnailButtons.forEach((button, i) => {
      const isActive = i === index;

      button.classList.toggle("is-active", isActive);

      button.setAttribute("aria-pressed", String(isActive));
    });

    // Update Mobile Dots

    dotButtons.forEach((button, i) => {
      const isActive = i === index;

      button.classList.toggle("is-active", isActive);

      button.setAttribute("aria-pressed", String(isActive));
    });
  }

  // Navigation Only When Multiple Images Exist

  if (images.length > 1) {
    const thumbnails = createElement("div", "details-gallery-thumbnails");

    const dots = createElement("div", "details-gallery-dots");

    images.forEach((image, index) => {
      // Desktop Thumbnail

      const thumbnailButton = createElement(
        "button",
        "details-gallery-thumbnail",
      );

      thumbnailButton.type = "button";

      thumbnailButton.setAttribute(
        "aria-label",
        `Show image ${index + 1} of ${images.length}`,
      );

      const thumbnailImage = document.createElement("img");

      thumbnailImage.src = image.url;
      thumbnailImage.alt = "";
      thumbnailImage.loading = "lazy";

      thumbnailButton.append(thumbnailImage);

      thumbnailButton.addEventListener("click", () => {
        showImage(index);
      });

      thumbnails.append(thumbnailButton);
      thumbnailButtons.push(thumbnailButton);

      // Mobile Navigation Dot

      const dot = createElement("button", "details-gallery-dot");

      dot.type = "button";

      dot.setAttribute(
        "aria-label",
        `Show image ${index + 1} of ${images.length}`,
      );

      dot.addEventListener("click", () => {
        showImage(index);
      });

      dots.append(dot);
      dotButtons.push(dot);
    });

    gallery.append(thumbnails, dots);
  }

  // Show First API Image

  showImage(0);

  return gallery;
}

// Seller Information

function createSellerInfo(seller) {
  const sellerRow = createElement("div", "details-seller-row");

  const sellerName = seller?.name || "Unknown seller";

  // Avatar Fallback

  const fallback = createElement(
    "span",
    "details-seller-avatar details-seller-avatar-fallback",
    sellerName.charAt(0).toUpperCase(),
  );

  fallback.setAttribute("aria-hidden", "true");

  let avatar = fallback;

  // Use Avatar From API When Available

  if (seller?.avatar?.url) {
    const image = document.createElement("img");

    image.className = "details-seller-avatar";
    image.src = seller.avatar.url;
    image.alt = seller.avatar.alt || `${sellerName}'s profile picture`;

    image.addEventListener("error", () => image.replaceWith(fallback), {
      once: true,
    });

    avatar = image;
  }

  const sellerText = createElement(
    "p",
    "text-sm font-semibold",
    `Published by ${sellerName}`,
  );

  sellerRow.append(avatar, sellerText);

  return sellerRow;
}

// Bid History

function createBidHistory(bids) {
  const section = createElement("section", "details-bid-history");

  const heading = createElement("h2", "details-history-title", "Bid history");

  section.append(heading);

  // No Bids

  if (bids.length === 0) {
    section.append(
      createElement(
        "p",
        "details-history-empty",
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

    // Date

    const bidDate = new Date(bid.created);

    const formattedDate = Number.isNaN(bidDate.getTime())
      ? "—"
      : bidDate.toLocaleString("nb-NO", {
          dateStyle: "short",
          timeStyle: "short",
        });

    const dateCell = createElement("td", "hidden md:table-cell", formattedDate);

    // User

    const userCell = createElement(
      "td",
      "",
      bid.bidder?.name || "Unknown bidder",
    );

    // Bid Amount With Existing Coin Icon

    const amountCell = document.createElement("td");

    const amountRow = createElement("span", "inline-flex items-center gap-2");

    const formattedAmount = new Intl.NumberFormat("nb-NO").format(bid.amount);

    const amountText = createElement(
      "span",
      "font-semibold",
      `${formattedAmount} credits`,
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

// Details Page

export function createDetailsPage(id) {
  const container = createElement("div", "page-container details-page");

  const status = createElement("p", "details-status", "Loading auction...");

  status.setAttribute("role", "status");
  container.append(status);

  let countdownInterval;

  // Load Auction

  async function loadAuction() {
    try {
      const listing = await getListingById(id);

      if (!container.isConnected) return;

      // Back Link

      const backLink = createElement(
        "a",
        "details-back-link",
        "← Back to auctions",
      );

      backLink.href = "/explore";

      // Product Title

      const title = createElement(
        "h1",
        "details-title",
        listing.title || "Untitled auction",
      );

      // Category

      const category = createElement(
        "span",
        "details-category",
        listing.tags?.[0] || "Other",
      );

      // Image Gallery - API Images Only

      const gallery = createImageGallery(listing);

      // Seller With Avatar

      const seller = createSellerInfo(listing.seller);

      // Description

      const description = createElement(
        "p",
        "details-description",
        listing.description || "No description provided.",
      );

      // Auction End Date

      const endDate = new Date(listing.endsAt);
      const endTime = endDate.getTime();

      // Countdown

      const endsAt = createElement("p", "details-end-date");

      const countdownText = createElement("span", "", "Loading countdown...");

      if (Number.isFinite(endTime)) {
        endsAt.title = `Auction ends: ${endDate.toLocaleString("nb-NO")}`;
      }

      endsAt.append(createClockIcon(), countdownText);

      // Bids

      const bids = Array.isArray(listing.bids) ? listing.bids : [];

      const bidAmounts = bids
        .map((bid) => Number(bid.amount))
        .filter(Number.isFinite);

      const highestBid = bidAmounts.length ? Math.max(...bidAmounts) : null;

      const formattedBid =
        highestBid === null
          ? "No bids yet"
          : `${new Intl.NumberFormat("nb-NO").format(highestBid)} credits`;

      // Bid Panel

      const bidArea = createElement("section", "details-bid-area");

      const bidTitle = createElement(
        "h2",
        "details-bid-title",
        "Current highest bid",
      );

      const bidAmount = createElement("p", "details-highest-bid");

      const amountText = createElement("span", "", formattedBid);

      bidAmount.append(createCoinIcon(), amountText);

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

      // Ended Auction

      if (isEnded) {
        bidArea.append(
          createElement("p", "details-bid-message", "This auction has ended."),
        );

        // Missing End Date
      } else if (!Number.isFinite(endTime)) {
        bidArea.append(
          createElement(
            "p",
            "details-bid-message",
            "Bidding is currently unavailable.",
          ),
        );

        // Not Logged In
      } else if (!session?.accessToken) {
        const message = createElement(
          "p",
          "details-bid-message",
          "You must be logged in to place a bid.",
        );

        const loginLink = createElement("a", "btn btn-cta", "Log in to bid");

        loginLink.href = "/login";

        bidArea.append(message, loginLink);

        // Own Listing
      } else if (isOwner) {
        bidArea.append(
          createElement(
            "p",
            "details-bid-message",
            "You cannot bid on your own listing.",
          ),
        );

        // Active Auction - Bid Form
      } else {
        const form = createElement("form", "details-bid-form");

        bidForm = form;

        // Bid Input

        const input = document.createElement("input");

        input.className = "details-bid-input";
        input.type = "number";
        input.name = "amount";
        input.placeholder = "Enter your bid...";

        input.setAttribute("aria-label", "Bid amount in credits");

        input.required = true;
        input.step = "1";

        const minimumBid = highestBid === null ? 1 : Math.floor(highestBid) + 1;

        input.min = String(minimumBid);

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

        let availableCredits = null;

        getProfile()
          .then((profile) => {
            if (!container.isConnected) return;

            const credits = profile?.credits;

            if (typeof credits === "number" && Number.isFinite(credits)) {
              availableCredits = credits;

              creditsText.textContent = `You have ${new Intl.NumberFormat("nb-NO").format(credits)} credits`;
            } else {
              creditsText.textContent = "Credits unavailable";
            }
          })
          .catch((error) => {
            console.error("Could not load credits:", error);

            if (container.isConnected) {
              creditsText.textContent = "Credits unavailable";
            }
          });

        // Feedback

        const feedback = createElement("p", "details-bid-feedback");

        feedback.setAttribute("role", "alert");
        feedback.hidden = true;

        // Submit Bid Form

        form.addEventListener("submit", (event) => {
          event.preventDefault();

          const amount = Number(input.value);

          // Validate Amount

          if (!Number.isInteger(amount) || amount < minimumBid) {
            feedback.textContent = `Your bid must be at least ${minimumBid} credits.`;

            feedback.hidden = false;
            return;
          }

          // Check Auction End

          if (endTime <= Date.now()) {
            feedback.textContent = "This auction has ended.";

            feedback.hidden = false;
            return;
          }

          // Check Available Credits

          if (availableCredits !== null && amount > availableCredits) {
            feedback.textContent =
              "You don't have enough credits for this bid.";

            feedback.hidden = false;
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

        bidArea.append(form);
      }

      // Product Information

      const info = createElement("div", "details-info");

      info.append(title, category, seller, description);

      // Main Layout

      const layout = createElement("div", "details-layout");

      layout.append(gallery, info, bidArea);

      // Bid History

      const historySection = createBidHistory(bids);

      // Display Page

      container.replaceChildren(backLink, layout, historySection);

      // Countdown

      function updateCountdown() {
        if (!container.isConnected) {
          clearInterval(countdownInterval);
          return;
        }

        if (!Number.isFinite(endTime)) {
          countdownText.textContent = "End date unavailable";
          return;
        }

        const minutesLeft = Math.max(
          0,
          Math.ceil((endTime - Date.now()) / 60000),
        );

        // Auction Has Ended

        if (minutesLeft === 0) {
          countdownText.textContent = "Auction ended";

          if (bidForm?.isConnected) {
            const message = createElement(
              "p",
              "details-bid-message",
              "This auction has ended.",
            );

            bidForm.replaceWith(message);
            bidForm = null;
          }

          clearInterval(countdownInterval);
          return;
        }

        // Remaining Time

        const days = Math.floor(minutesLeft / 1440);

        const hours = Math.floor((minutesLeft % 1440) / 60);

        const minutes = minutesLeft % 60;

        if (days > 0) {
          countdownText.textContent = `Auction ends in: ${days}d ${hours}h ${minutes}m`;
        } else if (hours > 0) {
          countdownText.textContent = `Auction ends in: ${hours}h ${minutes}m`;
        } else {
          countdownText.textContent = `Auction ends in: ${minutes}m`;
        }
      }

      // Start Countdown

      updateCountdown();

      if (Number.isFinite(endTime) && endTime > Date.now()) {
        countdownInterval = setInterval(updateCountdown, 60000);
      }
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
