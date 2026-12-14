import { writeJson } from "./storage.ts";

/**
 * Read-modify-write for one activity's progress key. `read` runs at save time, so the
 * update starts from what's in localStorage now, not from a copy loaded when the page
 * opened: another tab with the same activity open can't have its save overwritten.
 *
 * A failed write (blocked storage, quota) never throws: the updated value is still returned so
 * the round can carry on in memory, and `onSaveFailed` lets the screen say it was not saved.
 */
export const updateStoredProgress = <T>(key: string, read: () => T, update: (current: T) => T, onSaveFailed?: () => void): T => {
  const next = update(read());
  if (!writeJson(key, next)) onSaveFailed?.();
  return next;
};
