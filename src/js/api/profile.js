import { getSession } from "../auth/session.js";

const API_URL = "https://v2.api.noroff.dev/auction/profiles";

// Profile Authentication

function getProfileAuth() {
  const session = getSession();
  const apiKey = import.meta.env.VITE_NOROFF_API_KEY;

  if (!session?.accessToken || !session?.name) {
    throw new Error("You must be logged in.");
  }

  if (!apiKey) {
    throw new Error("Noroff API key is missing.");
  }

  return {
    url: `${API_URL}/${encodeURIComponent(session.name)}`,
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
      "X-Noroff-API-Key": apiKey,
    },
  };
}

// API Response

async function handleResponse(response, errorMessage) {
  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(result?.errors?.[0]?.message || errorMessage);
  }

  if (!result?.data) {
    throw new Error("Unexpected profile response.");
  }

  return result.data;
}

// Get Profile

export async function getProfile() {
  const { url, headers } = getProfileAuth();

  const response = await fetch(url, { headers });

  return handleResponse(response, "Could not load profile.");
}

// Update Profile

export async function updateProfile(updates) {
  const { url, headers } = getProfileAuth();

  // Only Allow Editable Profile Fields

  const allowedFields = ["avatar", "banner", "bio"];

  const profileData = Object.fromEntries(
    Object.entries(updates).filter(([key]) => allowedFields.includes(key)),
  );

  if (Object.keys(profileData).length === 0) {
    throw new Error("No profile changes provided.");
  }

  const response = await fetch(url, {
    method: "PUT",
    headers: {
      ...headers,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(profileData),
  });

  return handleResponse(response, "Could not update profile.");
}

// Get Profile Listings

export async function getProfileListings() {
  const { url, headers } = getProfileAuth();

  const response = await fetch(`${url}/listings?_bids=true`, {
    headers,
  });

  const listings = await handleResponse(
    response,
    "Could not load your listings.",
  );

  if (!Array.isArray(listings)) {
    throw new Error("Unexpected listings response.");
  }

  return listings;
}

// Get Profile Bids

export async function getProfileBids() {
  const { url, headers } = getProfileAuth();

  const response = await fetch(`${url}/bids?_listings=true`, {
    headers,
  });

  const bids = await handleResponse(response, "Could not load your bids.");

  if (!Array.isArray(bids)) {
    throw new Error("Unexpected bids response.");
  }

  return bids;
}
