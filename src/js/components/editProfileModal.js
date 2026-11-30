import { updateProfile } from "../api/profile.js";

const BASE_URL = import.meta.env.BASE_URL;

// Edit Profile Modal

export function createEditProfileModal(profile, onSaved) {
  const dialog = document.createElement("dialog");

  dialog.className = "modal-dialog";
  dialog.setAttribute("aria-labelledby", "edit-profile-title");

  const form = document.createElement("form");

  form.className = "modal-form";

  form.innerHTML = `
    <h2
      id="edit-profile-title"
      class="section-title modal-title text-xl font-bold"
    >
      Edit profile
    </h2>

    <div class="relative mb-3 h-32 overflow-hidden rounded-lg bg-primary/20">
      <img
        class="h-full w-full object-cover"
        alt=""
        data-banner-preview
      >
      <img
        class="avatar absolute bottom-3 left-3 size-16 border-2 border-cta bg-primary"
        alt=""
        data-avatar-preview
      >
    </div>

    <label for="edit-profile-name" class="label-text">
      Username
    </label>
    <input
      id="edit-profile-name"
      name="name"
      type="text"
      class="form-input read-only:cursor-not-allowed read-only:opacity-70"
      readonly
    >

    <label for="edit-profile-bio" class="label-text">
      Bio
    </label>
    <textarea
      id="edit-profile-bio"
      name="bio"
      class="form-input"
      rows="4"
      placeholder="Tell us about yourself..."
    ></textarea>

    <label for="edit-profile-avatar" class="label-text">
      Profile picture URL
    </label>
    <input
      id="edit-profile-avatar"
      name="avatarUrl"
      type="url"
      class="form-input"
      placeholder="https://example.com/avatar.jpg"
    >

    <label for="edit-profile-banner" class="label-text">
      Banner image URL
    </label>
    <input
      id="edit-profile-banner"
      name="bannerUrl"
      type="url"
      class="form-input"
      placeholder="https://example.com/banner.jpg"
    >

    <p class="text-xs text-text-light/80">
      Images must have a public URL.
      Leave an image field empty to keep the current image.
    </p>

    <p
      class="modal-feedback"
      role="status"
      aria-live="polite"
    ></p>

    <div class="modal-actions">
      <button
        type="button"
        class="btn btn-outline-light"
        data-cancel
      >
        Cancel
      </button>

      <button
        type="submit"
        class="btn btn-cta"
        data-save
      >
        Save changes
      </button>
    </div>
  `;

  dialog.append(form);

  // Form Elements

  const nameInput = form.querySelector('[name="name"]');
  const bioInput = form.querySelector('[name="bio"]');
  const avatarInput = form.querySelector('[name="avatarUrl"]');
  const bannerInput = form.querySelector('[name="bannerUrl"]');

  const bannerPreview = form.querySelector("[data-banner-preview]");
  const avatarPreview = form.querySelector("[data-avatar-preview]");

  const feedback = form.querySelector(".modal-feedback");
  const saveButton = form.querySelector("[data-save]");
  const cancelButton = form.querySelector("[data-cancel]");

  // Existing Profile Data

  nameInput.value = profile.name || "";
  bioInput.value = profile.bio || "";
  avatarInput.value = profile.avatar?.url || "";
  bannerInput.value = profile.banner?.url || "";

  // Image Previews

  bannerPreview.addEventListener(
    "error",
    () => {
      bannerPreview.src = `${BASE_URL}images/background.png`;
    },
    { once: true },
  );

  avatarPreview.addEventListener("error", () => {
    avatarPreview.hidden = true;
  });

  bannerPreview.src = profile.banner?.url || `${BASE_URL}images/background.png`;

  if (profile.avatar?.url) {
    avatarPreview.src = profile.avatar.url;
  } else {
    avatarPreview.hidden = true;
  }

  // Close Modal

  cancelButton.addEventListener("click", () => {
    dialog.close();
  });

  dialog.addEventListener("cancel", (event) => {
    if (saveButton.disabled) {
      event.preventDefault();
    }
  });

  // Save Profile

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (saveButton.disabled) return;

    feedback.textContent = "";

    const bio = bioInput.value.trim();
    const avatarUrl = avatarInput.value.trim();
    const bannerUrl = bannerInput.value.trim();

    const changes = {
      bio,
    };

    // Only Update Images When a New URL Is Provided

    if (avatarUrl && avatarUrl !== profile.avatar?.url) {
      changes.avatar = {
        url: avatarUrl,
        alt: `Profile picture of ${profile.name}`,
      };
    }

    if (bannerUrl && bannerUrl !== profile.banner?.url) {
      changes.banner = {
        url: bannerUrl,
        alt: `Profile banner of ${profile.name}`,
      };
    }

    // Loading

    saveButton.disabled = true;
    cancelButton.disabled = true;
    saveButton.textContent = "Saving...";

    form.setAttribute("aria-busy", "true");

    feedback.textContent = "Saving your profile...";

    try {
      await updateProfile(changes);
      await onSaved();

      dialog.close();
    } catch (error) {
      console.error("Could not update profile:", error);

      feedback.textContent =
        error instanceof Error
          ? error.message
          : "Could not save profile changes.";
    } finally {
      saveButton.disabled = false;
      cancelButton.disabled = false;
      saveButton.textContent = "Save changes";

      form.removeAttribute("aria-busy");
    }
  });

  return dialog;
}
