import { deleteListing } from "../api/listings.js";

// Delete Listing Modal

export function createDeleteListingModal(listing, onDeleted) {
  const dialog = document.createElement("dialog");
  dialog.className = "modal-dialog";

  dialog.setAttribute("aria-label", "Confirm listing deletion");

  const content = document.createElement("div");
  content.className = "modal-form";

  // Title

  const title = document.createElement("h2");
  title.className = "modal-title";
  title.textContent = "Delete listing";

  // Warning Icon

  const warningIcon = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "svg",
  );

  warningIcon.setAttribute("viewBox", "0 0 24 24");
  warningIcon.setAttribute("fill", "none");
  warningIcon.setAttribute("stroke", "currentColor");
  warningIcon.setAttribute("stroke-width", "1.8");
  warningIcon.setAttribute("stroke-linecap", "round");
  warningIcon.setAttribute("stroke-linejoin", "round");
  warningIcon.setAttribute("aria-hidden", "true");

  warningIcon.setAttribute("class", "mx-auto my-4 size-10 text-warning");

  const triangle = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "path",
  );

  triangle.setAttribute(
    "d",
    "M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z",
  );

  const exclamation = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "path",
  );

  exclamation.setAttribute("d", "M12 9v4 M12 17h.01");

  warningIcon.append(triangle, exclamation);

  // Confirmation Message

  const message = document.createElement("p");

  message.className = "text-center text-lg font-semibold";

  message.textContent = `Are you sure you want to delete ${listing.title || "this listing"}?`;

  // Warning Text

  const hint = document.createElement("p");
  hint.className = "modal-hint text-center";
  hint.textContent = "This action cannot be undone.";

  // Error Feedback

  const feedback = document.createElement("p");
  feedback.className = "modal-feedback text-center";
  feedback.setAttribute("role", "alert");
  feedback.hidden = true;

  // Buttons

  const actions = document.createElement("div");
  actions.className = "modal-actions";

  const cancelButton = document.createElement("button");
  cancelButton.type = "button";
  cancelButton.className = "btn btn-outline-light";
  cancelButton.textContent = "Cancel";

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";

  deleteButton.className = "btn bg-warning text-text-light hover:opacity-90";

  deleteButton.textContent = "Delete";

  // Cancel

  cancelButton.addEventListener("click", () => {
    dialog.close();
  });

  // Delete Listing

  let isDeleting = false;

  deleteButton.addEventListener("click", async () => {
    if (isDeleting) return;

    isDeleting = true;

    deleteButton.disabled = true;
    cancelButton.disabled = true;

    deleteButton.textContent = "Deleting...";
    feedback.hidden = true;

    let deleted = false;

    try {
      await deleteListing(listing.id);
      deleted = true;
    } catch (error) {
      feedback.textContent = error.message || "Could not delete listing.";

      feedback.hidden = false;
    } finally {
      isDeleting = false;

      deleteButton.disabled = false;
      cancelButton.disabled = false;

      deleteButton.textContent = "Delete";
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
    if (isDeleting) {
      event.preventDefault();
    }
  });

  // Build Modal

  actions.append(cancelButton, deleteButton);

  content.append(title, warningIcon, message, hint, feedback, actions);

  dialog.append(content);

  return dialog;
}
