const storageKey = "driftfish_liked";

export function getLikedFish() {
  if (typeof window === "undefined") {
    return new Set<string>();
  }

  try {
    return new Set(JSON.parse(window.localStorage.getItem(storageKey) ?? "[]") as string[]);
  } catch {
    return new Set<string>();
  }
}

export function saveLikedFish(id: string) {
  const liked = getLikedFish();
  liked.add(id);
  window.localStorage.setItem(storageKey, JSON.stringify([...liked]));
}
