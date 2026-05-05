"use client";

import * as React from "react";

const QUERY = "(min-width: 1024px)";

function subscribe(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getSnapshot(): boolean {
  return window.matchMedia(QUERY).matches;
}

function getServerSnapshot(): boolean {
  return false;
}

/** Desktop ≥1024px. SSR/hydration-safe: first paint matches server (false), then updates via media query. */
export function useIsLg() {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
