const STORAGE_PREFIX = "ai-tutor-auth";

export function getStoredValue(key: string): string {
    try {
        return sessionStorage.getItem(`${STORAGE_PREFIX}-${key}`) ?? "";
    } catch {
        return "";
    }
}

export function storeValue(key: string, value: string): void {
    try {
        sessionStorage.setItem(`${STORAGE_PREFIX}-${key}`, value);
    } catch {
        // The form should still work if storage is unavailable.
    }
}

function removeStoredValue(key: string): void {
    try {
        sessionStorage.removeItem(`${STORAGE_PREFIX}-${key}`);
    } catch {
        // Ignore storage errors.
    }
}

/** Reads a value once. */
export function takeStoredValue(key: string): string {
    const value = getStoredValue(key);
    removeStoredValue(key);
    return value;
}
