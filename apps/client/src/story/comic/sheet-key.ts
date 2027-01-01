/** A panel's name in its comic's sheets (soundscapes/, acting/sheets/): its
 *  page, and which one after the first. */
export const sheetKey = (page: string, panel: number) =>
  panel ? `${page}/${panel}` : page;
