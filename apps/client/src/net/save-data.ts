/** The player's browser asks to save data: nothing is downloaded ahead. */
export const savesData = () =>
  !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
