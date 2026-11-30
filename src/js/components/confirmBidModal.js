// Confirm Bid Modal

export function createConfirmBidModal(amount, onConfirm) {
  const dialog = document.createElement("dialog");

  dialog.className = "modal-dialog";
  dialog.setAttribute("aria-labelledby", "confirm-bid-title");
  dialog.setAttribute("aria-describedby", "confirm-bid-message");

  const content = document.createElement("div");

  content.className = "modal-form text-center";

  // Title

  const title = document.createElement("h2");

  title.id = "confirm-bid-title";
  title.className = "section-title modal-title text-xl font-bold";
  title.textContent = "Confirm Bid";

  // Confirmation Icon

  const svgNS = "http://www.w3.org/2000/svg";

  const icon = document.createElementNS(svgNS, "svg");

  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("fill", "none");
  icon.setAttribute("stroke", "currentColor");
  icon.setAttribute("stroke-width", "1.8");
  icon.setAttribute("stroke-linecap", "round");
  icon.setAttribute("stroke-linejoin", "round");
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("focusable", "false");

  icon.setAttribute("class", "mx-auto my-4 size-10");

  // User Head

  const head = document.createElementNS(svgNS, "circle");

  head.setAttribute("cx", "10");
  head.setAttribute("cy", "7");
  head.setAttribute("r", "4");

  // User Body

  const body = document.createElementNS(svgNS, "path");

  body.setAttribute("d", "M3 21v-2a7 7 0 0 1 12-4.9");

  // Plus Symbol

  const plus = document.createElementNS(svgNS, "path");

  plus.setAttribute("d", "M19 15v6 M16 18h6");

  icon.append(head, body, plus);

  // Confirmation Message

  const message = document.createElement("p");

  message.className = "text-lg font-semibold";
  message.textContent = "You are about to place a bid";

  // Bid Amount

  const hint = document.createElement("p");

  hint.id = "confirm-bid-message";
  hint.className = "text-xs text-text-light/80";

  hint.textContent = `Confirm your bid of ${new Intl.NumberFormat("nb-NO").format(amount)} credits?`;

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

  const confirmButton = document.createElement("button");

  confirmButton.type = "button";
  confirmButton.className = "btn btn-cta";
  confirmButton.textContent = "Confirm";

  // Cancel

  cancelButton.addEventListener("click", () => {
    dialog.close();
  });

  // Confirm Bid

  confirmButton.addEventListener("click", async () => {
    if (confirmButton.disabled) return;

    // Loading

    confirmButton.disabled = true;
    cancelButton.disabled = true;
    confirmButton.textContent = "Confirming...";

    actions.setAttribute("aria-busy", "true");

    feedback.hidden = false;
    feedback.textContent = "Placing your bid...";

    try {
      await onConfirm();

      dialog.close();
    } catch (error) {
      console.error("Could not place bid:", error);

      feedback.textContent =
        error instanceof Error ? error.message : "Could not place bid.";
    } finally {
      confirmButton.disabled = false;
      cancelButton.disabled = false;
      confirmButton.textContent = "Confirm";

      actions.removeAttribute("aria-busy");
    }
  });

  // Prevent Closing While Submitting

  dialog.addEventListener("cancel", (event) => {
    if (confirmButton.disabled) {
      event.preventDefault();
    }
  });

  // Remove Modal When Closed

  dialog.addEventListener("close", () => dialog.remove(), {
    once: true,
  });

  // Build Modal

  actions.append(cancelButton, confirmButton);

  content.append(title, icon, message, hint, feedback, actions);

  dialog.append(content);

  return dialog;
}
