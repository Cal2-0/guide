const key = "lyra.haptics";
export function supportsHaptics() {
  return (
    typeof navigator.vibrate === "function" && navigator.maxTouchPoints > 0
  );
}
export function hapticsEnabled() {
  try {
    return localStorage.getItem(key) === "on";
  } catch {
    return false;
  }
}
export function setHaptics(on: boolean) {
  try {
    localStorage.setItem(key, on ? "on" : "off");
  } catch {
    return false;
  }
  if (on) pulse();
  return true;
}
export function pulse(complete = false) {
  if (
    !supportsHaptics() ||
    !hapticsEnabled() ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  try {
    navigator.vibrate(complete ? [12, 42, 16] : 10);
  } catch {
    /* Visual confirmation remains available. */
  }
}
export function reactToTap(button: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  button
    .querySelector("svg")
    ?.animate?.(
      [
        { transform: "scale(.7)" },
        { transform: "scale(1.35) rotate(-9deg)", offset: 0.4 },
        { transform: "scale(.96)", offset: 0.78 },
        { transform: "scale(1)" },
      ],
      { duration: 310, easing: "ease-out" }
    );
  button.animate?.(
    [
      { boxShadow: "0 0 0 0 currentColor" },
      { boxShadow: "0 0 0 7px transparent" },
    ],
    { duration: 360, easing: "ease-out" }
  );
}
