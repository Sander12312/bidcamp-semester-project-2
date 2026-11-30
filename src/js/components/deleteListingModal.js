import { deleteListing } from "../api/listings.js";

// Delete Listing Modal

export function createDeleteListingModal(listing, onDeleted) {
  const dialog = document.createElement("dialog");

  dialog.className = "modal-dialog";

  dialog.setAttribute("aria-labelledby", "delete-listing-title");
  dialog.setAttribute("aria-describedby", "delete-listing-message");

  const content = document.createElement("div");

  content.className = "modal-form text-center";

  // Title

  const title = document.createElement("h2");

  title.id = "delete-listing-title";
  title.className = "section-title modal-title text-xl font-bold";
  title.textContent = "Delete listing";

  // Warning Icon

  const svgNS = "http://www.w3.org/2000/svg";

  const warningIcon = document.createElementNS(svgNS, "svg");

  warningIcon.setAttribute("viewBox", "0 0 24 24");
  warningIcon.setAttribute("fill", "none");
  warningIcon.setAttribute("stroke", "currentColor");
  warningIcon.setAttribute("stroke-width", "1.8");
  warningIcon.setAttribute("stroke-linecap", "round");
  warningIcon.setAttribute("stroke-linejoin", "round");
  warningIcon.setAttribute("aria-hidden", "true");
  warningIcon.setAttribute("focusable", "false");

  warningIcon.setAttribute("class", "mx-auto my-4 size-10 text-warning");

  const triangle = document.createElementNS(svgNS, "path");

  triangle.setAttribute(
    "d",
    "M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z",
  );

  const exclamation = document.createElementNS(svgNS, "path");

  exclamation.setAttribute("d", "M12 9v4 M12 17h.01");

  warningIcon.append(triangle, exclamation);

  // Confirmation Message

  const message = document.createElement("p");

  message.id = "delete-listing-message";
  message.className = "text-lg font-semibold";

  message.textContent = `Are you sure you want to delete ${listing.title || "this listing"}?`;

  // Warning Text

  const hint = document.createElement("p");

  hint.className = "text-xs text-text-light/80";
  hint.textContent = "This action cannot be undone.";

  // Feedback

  const feedback = document.createElement("p");

  feedback.className = "modal-feedback";
  feedback.setAttribute("role", "status");
  feedback.setAttribute("aria-live", "polite");
  feedback.hidden = true;

  // Buttons

  const actions = document.createElement("div");

  actions.className = "modal-actions";

  const cancelButton = document.createElement("button");

  cancelButton.type = "button";
  cancelButton.className = "btn btn-outline-light";
  cancelButton.textContent = "Cancel";
  cancelButton.autofocus = true;

  const deleteButton = document.createElement("button");

  deleteButton.type = "button";
  deleteButton.className = "btn btn-danger";
  deleteButton.textContent = "Delete";

  // Cancel

  cancelButton.addEventListener("click", () => {
    dialog.close();
  });

  // Delete Listing

  deleteButton.addEventListener("click", async () => {
    if (deleteButton.disabled) return;

    // Loading

    deleteButton.disabled = true;
    cancelButton.disabled = true;
    deleteButton.textContent = "Deleting...";

    actions.setAttribute("aria-busy", "true");

    feedback.hidden = false;
    feedback.textContent = "Deleting your listing...";

    let deleted = false;

    try {
      await deleteListing(listing.id);

      deleted = true;
    } catch (error) {
      console.error("Could not delete listing:", error);

      feedback.textContent =
        error instanceof Error ? error.message : "Could not delete listing.";
    } finally {
      deleteButton.disabled = false;
      cancelButton.disabled = false;
      deleteButton.textContent = "Delete";

      actions.removeAttribute("aria-busy");
    }

    // Close And Refresh After Successful Deletion

    if (deleted) {
      dialog.close();

      if (typeof onDeleted === "function") {
        onDeleted();
      }
    }
  });

  // Prevent Closing While Deleting

  dialog.addEventListener("cancel", (event) => {
    if (deleteButton.disabled) {
      event.preventDefault();
    }
  });

  // Build Modal

  actions.append(cancelButton, deleteButton);

  content.append(title, warningIcon, message, hint, feedback, actions);

  dialog.append(content);

  return dialog;
}
