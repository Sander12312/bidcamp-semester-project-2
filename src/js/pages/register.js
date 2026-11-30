import { registerUser } from "../api/auth.js";

const BASE_URL = import.meta.env.BASE_URL;

export function createRegisterPage() {
  const container = document.createElement("div");
  container.className = "page-container";

  container.innerHTML = `
    <section class="auth-layout" aria-labelledby="register-title">

      <!-- Authentication Tabs -->

      <nav
        class="tabs mx-auto mb-4 w-52 bg-primary/70"
        aria-label="Authentication"
      >
        <a href="${BASE_URL}login" class="tab px-3 py-2">
          Log in
        </a>

        <a
          href="${BASE_URL}register"
          class="tab tab-active px-3 py-2"
          aria-current="page"
        >
          Register
        </a>
      </nav>

      <!-- Register Card -->

      <div class="auth-card">
        <p class="brand-text text-center">BIDCAMP</p>

        <h1 id="register-title" class="form-title mt-3 text-center">
          Register to BIDCAMP
        </h1>

        <p class="text-center text-xs leading-relaxed">
          Use your @stud.noroff.no email address to register
        </p>

        <!-- Register Form -->

        <form id="register-form" class="mt-5 flex flex-col gap-3">

          <div class="flex flex-col gap-1">
            <label for="register-name" class="label-text">
              Name
            </label>

            <input
              type="text"
              id="register-name"
              name="name"
              class="form-input border border-transparent focus-visible:border-cta"
              autocomplete="username"
              required
            />
          </div>

          <div class="flex flex-col gap-1">
            <label for="register-email" class="label-text">
              Email
            </label>

            <input
              type="email"
              id="register-email"
              name="email"
              class="form-input border border-transparent focus-visible:border-cta"
              autocomplete="email"
              required
            />
          </div>

          <div class="flex flex-col gap-1">
            <label for="register-password" class="label-text">
              Password
            </label>

            <input
              type="password"
              id="register-password"
              name="password"
              class="form-input border border-transparent focus-visible:border-cta"
              autocomplete="new-password"
              minlength="8"
              required
            />
          </div>

          <div class="flex flex-col gap-1">
            <label
              for="register-confirm-password"
              class="label-text"
            >
              Confirm password
            </label>

            <input
              type="password"
              id="register-confirm-password"
              name="confirmPassword"
              class="form-input border border-transparent focus-visible:border-cta"
              autocomplete="new-password"
              minlength="8"
              required
            />
          </div>

          <!-- Feedback -->

          <p
            id="register-status"
            role="status"
            aria-live="polite"
          ></p>

          <button
            type="submit"
            class="btn btn-cta mt-3"
          >
            Register
          </button>
        </form>

        <!-- Switch to Login -->

        <div class="auth-divider label-text">
          <span></span>
          <span>Or</span>
          <span></span>
        </div>

        <p class="text-center text-xs leading-relaxed">
          Already have an account?
        </p>

        <a
          href="${BASE_URL}login"
          class="btn btn-outline-light mt-3"
        >
          Log in
        </a>
      </div>
    </section>
  `;

  const form = container.querySelector("#register-form");
  const status = container.querySelector("#register-status");
  const submitButton = form.querySelector('button[type="submit"]');

  // Form Validation

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = form.elements.namedItem("name").value.trim();
    const email = form.elements.namedItem("email").value.trim();
    const password = form.elements.namedItem("password").value;
    const confirmPassword = form.elements.namedItem("confirmPassword").value;

    status.textContent = "";
    status.className = "auth-error";

    if (!/^[a-zA-Z0-9_]+$/.test(name)) {
      status.textContent =
        "Name can only contain letters, numbers and underscores.";
      return;
    }

    if (!/^[^\s@]+@stud\.noroff\.no$/i.test(email)) {
      status.textContent = "Please use a valid @stud.noroff.no email address.";
      return;
    }

    if (password.length < 8) {
      status.textContent = "Password must be at least 8 characters.";
      return;
    }

    if (password !== confirmPassword) {
      status.textContent = "Passwords do not match.";
      return;
    }

    // Loading

    submitButton.disabled = true;
    submitButton.textContent = "Creating account...";
    form.setAttribute("aria-busy", "true");

    status.className = "";
    status.textContent = "Creating your account...";

    try {
      await registerUser({
        name,
        email,
        password,
      });

      // Success

      status.className = "auth-success";
      status.textContent = "Account created successfully! You can now log in.";

      form.reset();
    } catch (error) {
      status.className = "auth-error";
      status.textContent =
        error instanceof Error
          ? error.message
          : "Registration failed. Please try again.";
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Register";
      form.removeAttribute("aria-busy");
    }
  });

  return container;
}
