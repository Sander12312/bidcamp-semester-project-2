export function createConfirmBidModal(amount, onConfirm) {
  const dialog = document.createElement("dialog");
  dialog.className = "modal-dialog";

  const content = document.createElement("div");
  content.className = "modal-form text-center";

  // Title

  const title = document.createElement("h2");
  title.className = "modal-title";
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

  icon.setAttribute("class", "mx-auto my-4 size-10 text-text-light");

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

  message.className = "text-center text-lg font-semibold text-text-light";

  message.textContent = "You are about to place a bid";

  // Bid Amount

  const hint = document.createElement("p");
  hint.className = "modal-hint text-center";

  hint.textContent = `Confirm your bid of ${new Intl.NumberFormat("nb-NO").format(amount)} credits?`;

  // Error Feedback

  const feedback = document.createElement("p");
  feedback.className = "modal-feedback";
  feedback.setAttribute("role", "alert");
  feedback.hidden = true;

  // Buttons

  const actions = document.createElement("div");
  actions.className = "modal-actions";

  const cancelButton = document.createElement("button");
  cancelButton.type = "button";
  cancelButton.className = "btn btn-outline-light";
  cancelButton.textContent = "Cancel";

  const confirmButton = document.createElement("button");
  confirmButton.type = "button";
  confirmButton.className = "btn btn-cta";
  confirmButton.textContent = "Confirm";

  let isSubmitting = false;

  // Cancel

  cancelButton.addEventListener("click", () => {
    if (!isSubmitting) {
      dialog.close();
    }
  });

  // Confirm Bid

  confirmButton.addEventListener("click", async () => {
    if (isSubmitting) return;

    isSubmitting = true;

    confirmButton.disabled = true;
    cancelButton.disabled = true;
    confirmButton.textContent = "Confirming...";

    feedback.hidden = true;

    try {
      await onConfirm();

      dialog.close();
    } catch (error) {
      feedback.textContent = error.message || "Could not place bid.";

      feedback.hidden = false;
    } finally {
      isSubmitting = false;

      confirmButton.disabled = false;
      cancelButton.disabled = false;
      confirmButton.textContent = "Confirm";
    }
  });

  // Prevent Closing While Submitting

  dialog.addEventListener("cancel", (event) => {
    if (isSubmitting) {
      event.preventDefault();
    }
  });

  // Remove Modal When Closed

  dialog.addEventListener("close", () => dialog.remove(), { once: true });

  // Build Modal

  actions.append(cancelButton, confirmButton);

  content.append(title, icon, message, hint, feedback, actions);

  dialog.append(content);

  return dialog;
}
