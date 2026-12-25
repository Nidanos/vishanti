// Unsent answers, kept in this tab only: a reload or an expired login doesn't lose them. Logging out clears them.
const PREFIX = "vishanti-draft:";

export function readDraft(key: string): string | null {
  try {
    return sessionStorage.getItem(PREFIX + key);
  } catch {
    return null; // storage blocked: the screens work without drafts
  }
}

export function saveDraft(key: string, text: string) {
  try {
    sessionStorage.setItem(PREFIX + key, text);
  } catch {
    // Storage blocked or full.
  }
}

export function clearDrafts() {
  try {
    for (const key of Object.keys(sessionStorage)) if (key.startsWith(PREFIX)) sessionStorage.removeItem(key);
  } catch {
    // Storage blocked.
  }
}
