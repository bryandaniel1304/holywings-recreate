let locks = 0;

export function lockBodyScroll() {
  if (typeof document === "undefined") return;
  locks += 1;
  if (locks === 1) {
    document.documentElement.style.setProperty("--scrollbar-width", `${window.innerWidth - document.documentElement.clientWidth}px`);
    document.body.classList.add("is-locked");
  }
}

export function unlockBodyScroll() {
  if (typeof document === "undefined") return;
  locks = Math.max(0, locks - 1);
  if (locks === 0) {
    document.body.classList.remove("is-locked");
    document.documentElement.style.removeProperty("--scrollbar-width");
  }
}
