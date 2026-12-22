import { t } from "./i18n";
/**
 * What a device can do with a shared picture (share-preview.ts). On iPhone
 * and iPad, Safari files a download in Files, an installed web app often
 * drops it and the app's web view has none, so there the picture is kept
 * with a long press (Save to Photos) or the share sheet's Save Image.
 */
export function previewWays(o: {
  ios: boolean;
  app: boolean;
  touch: boolean;
  canShare: boolean;
}) {
  const apple = o.ios || o.app;
  return {
    share: o.canShare,
    save: !apple,
    hint: apple
      ? t("misc.share.holdPhotos", { photos: t("misc.share.ui.photos") })
      : o.touch
        ? t("misc.share.holdDownload")
        : "",
    /** The share sheet gets the file alone (iOS drops words or Save Image
     * when words come with it). */
    filesOnly: apple,
  };
}
