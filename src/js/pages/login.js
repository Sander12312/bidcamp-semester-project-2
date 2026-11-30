import { loginUser } from "../api/auth.js";
import { saveSession } from "../auth/session.js";

const BASE_URL = import.meta.env.BASE_URL;

export function createLoginPage() {
  const container = document.createElement("div");
  container.className = "page-container";

  container.innerHTML = `
    <section class="auth-layout" aria-labelledby="login-title">

      <!-- Authentication Tabs -->

      <nav
        class="tabs mx-auto mb-4 w-52 bg-primary/70"
        aria-label="Authentication"
      >
        <a
          href="${BASE_URL}login"
          class="tab tab-active px-3 py-2"
          aria-current="page"
        >
          Log in
        </a>

        <a href="${BASE_URL}register" class="tab px-3 py-2">
          Register
        </a>
      </nav>

      <!-- Login Card -->

      <div class="auth-card">
        <p class="brand-text text-center">BIDCAMP</p>

        <h1 id="login-title" class="form-title mt-3 text-center">
          Log in to BIDCAMP
        </h1>

        <p class="text-center text-xs leading-relaxed">
          Log in with your BIDCAMP account
        </p>

        <!-- Login Form -->

        <form id="login-form" class="mt-5 flex flex-col gap-3">

          <div class="flex flex-col gap-1">
            <label for="login-email" class="label-text">
              Email
            </label>

            <input
              type="email"
              id="login-email"
              name="email"
              class="form-input border border-transparent focus-visible:border-cta"
              placeholder="@stud.noroff.no"
              autocomplete="email"
              required
            />
          </div>

          <div class="flex flex-col gap-1">
            <label for="login-password" class="label-text">
              Password
            </label>

            <input
              type="password"
              id="login-password"
              name="password"
              class="form-input border border-transparent focus-visible:border-cta"
              autocomplete="current-password"
              required
            />
          </div>

          <!-- Remember Me -->

          <label class="mt-1 flex items-center gap-2">
            <input
              type="checkbox"
              id="login-remember"
              name="remember"
              class="size-4 accent-cta"
            />

            <span class="label-text">
              Remember me
            </span>
          </label>

          <!-- Feedback -->

          <p
            id="login-status"
            role="status"
            aria-live="polite"
          ></p>

          <button
            type="submit"
            class="btn btn-cta mt-3"
          >
            Log in
          </button>
        </form>

        <!-- Switch to Register -->

        <div class="auth-divider label-text">
          <span></span>
          <span>Or</span>
          <span></span>
        </div>

        <p class="text-center text-xs leading-relaxed">
          Don't have an account?
        </p>

        <a
          href="${BASE_URL}register"
          class="btn btn-outline-light mt-3"
        >
          Register
        </a>
      </div>
    </section>
  `;

  const form = container.querySelector("#login-form");
  const status = container.querySelector("#login-status");
  const submitButton = form.querySelector('button[type="submit"]');

  // Login

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = form.elements.namedItem("email").value.trim();
    const password = form.elements.namedItem("password").value;
    const rememberMe = form.elements.namedItem("remember").checked;

    // Loading

    submitButton.disabled = true;
    submitButton.textContent = "Logging in...";
    form.setAttribute("aria-busy", "true");

    status.className = "";
    status.textContent = "Logging in to your account...";

    try {
      const user = await loginUser(email, password);

      // Save Session

      const session = {
        accessToken: user.accessToken,
        name: user.name,
        email: user.email,
      };

      saveSession(session, rememberMe);

      // Redirect to Home

      form.reset();

      window.history.replaceState({}, "", BASE_URL);
      window.dispatchEvent(new PopStateEvent("popstate"));
      window.scrollTo(0, 0);
    } catch (error) {
      status.className = "auth-error";
      status.textContent =
        error instanceof Error
          ? error.message
          : "Login failed. Please try again.";
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Log in";
      form.removeAttribute("aria-busy");
    }
  });

  return container;
}
