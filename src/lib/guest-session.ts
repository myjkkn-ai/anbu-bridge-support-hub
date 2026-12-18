const GUEST_SESSION_KEY = "helping-hearts-guest";
const GUEST_SESSION_EVENT = "helping-hearts-guest-change";

export const isGuestMode = () => sessionStorage.getItem(GUEST_SESSION_KEY) === "true";

export const startGuestMode = () => {
  sessionStorage.setItem(GUEST_SESSION_KEY, "true");
  window.dispatchEvent(new Event(GUEST_SESSION_EVENT));
};

export const clearGuestMode = () => {
  sessionStorage.removeItem(GUEST_SESSION_KEY);
  window.dispatchEvent(new Event(GUEST_SESSION_EVENT));
};

export const guestSessionEvent = GUEST_SESSION_EVENT;