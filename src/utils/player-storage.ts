export const PLAYER_NAME_STORAGE_KEY = "anatomatch.playerName";

export const getStoredPlayerName = (): string | null => {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(PLAYER_NAME_STORAGE_KEY);
};

export const setStoredPlayerName = (playerName: string): void => {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(PLAYER_NAME_STORAGE_KEY, playerName);
};
