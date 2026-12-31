/**
 * The picture the Photo Spot takes: its size (px), how close it is (px per
 * Plaza px) and how far above your feet its middle is (Plaza px). The browser
 * draws it (plaza-scene.ts takePhoto); the game server keeps the townsfolk out
 * of it (plaza-photo-frame.ts).
 */
export const PLAZA_PHOTO_SHOT = { w: 640, h: 420, zoom: 1.15, up: 50 } as const;
