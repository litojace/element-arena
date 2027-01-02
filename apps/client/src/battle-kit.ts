/**
 * The battle kit: what only a battle draws with (skill effects, bosses and
 * their arenas, fighter rigs, the raid HUD). It loads with Phaser, in its
 * own file (phaser-runtime.ts `kit`), not with the game's first screen:
 * the menus need none of it, and it was two fifths of the startup script.
 *
 * main.ts reaches these as `kit.<name>`. A battle module that main.ts (or a
 * menu) imports directly goes back into the startup script with everything
 * it imports: add its exports here instead
 * (tests/unit/startup-bundle.test.ts, scripts/verify-pwa.mjs).
 */
export { battleCurves } from "./battle-curves";
export { groundKey } from "./results/stage/ground";
export { ResultsStage } from "./results/stage/stage";
export { generateGraphicsTexture } from "./graphics-bake";
export { queueBossSkillSheet } from "./boss-skills/kit/sheets";
export { queueFireSheets } from "./fire/fire-sheet";
export { prepareFightFire } from "./fire/fight-fire";
export { prepareBossSkills } from "./boss-skills/draw";
export { drawnAnew } from "./boss-skills/switch";
export { queueBossArt, retainBossArt } from "./boss-painted-rig";
export { addBattleText } from "./battle-text";
export { StatusMarks } from "./status-marks/index";
export { watchRendererLifecycle } from "./renderer-lifecycle";
export { clearWithCameraBackdrop } from "./camera-clear";
export { drawArcade } from "./arcade-art";
export { renderRaidUI, renderRaidWatchHud, drawRaidArena } from "./raid-ui";
export {
  queueFighterAssets,
  createFighterVisual,
  fighterTextureKeys,
} from "./animation/pipeline";
export { loadRigTextures } from "./animation/rig-textures";
export {
  bossLookOf,
  prewarmBossAtlas,
  queueBossPage,
  syncBossPrepaint,
} from "./boss-vector-prewarm";
export { rigArtHealth } from "./rig-health";
export { prewarmRaidArena } from "./raid-arena-prewarm";
export { prewarmPillars } from "./raid-grumble-pillars-rig";
export { IMPACT_RADIUS } from "./raid-grumble-pillars";
export { prewarmTerrace } from "./raid-emberwing-terrace-rig";
export { setRaidMapLow } from "./raid-map-atlas";
export { lagoonReady } from "./raid-tidewyrm-art";
export { noteCloudDeckEvent, prewarmCloudDeck } from "./raid-somnara-art";
export { isMirrorTurnImpact } from "./raid-prismatail-atrium";
export { paintArenaFloor, scaledPainter } from "./arena-floor";
export {
  drawChannel,
  drawProjectile,
  drawWindup,
  drawZone,
  playBeam,
  playCast,
  playHit,
  playImpact,
  playRewindDive,
} from "./skill-effects";
export { EffectRehearsal } from "./rehearsal/effect-rehearsal";
export { installGraphicsRenderer } from "./graphics-render";
export { plateFx } from "./skill-fx-nature";
export { drawLeafStorm } from "./ultimate-fx/leaf-storm";
export { krakenHold } from "./ultimate-fx/kraken-grasp";
export { holdClampFuse } from "./skill-fx/coilemur/static-clamp";
export { holdLiveWire } from "./skill-fx/coilemur/live-wire";
export { holdKindled } from "./skill-fx/lumoth/kindle";
export { holdRodLine } from "./skill-fx/voltkit/rod-line";
export {
  MOUNTAIN_RING,
  drawMountain,
  giantGrown,
  giantStands,
  giantLasts,
} from "./ultimate-fx/mountain-wake";
export { drawLetGo } from "./ultimate-fx/held";
export { drawLasting } from "./skill-fx";
export { addPictures } from "./skill-fx/champion-pictures";
export { addCastLights } from "./animation/cast-light-images";
export { noteFlight, noteUnseenFlight } from "./fx-bits/flight";
export { holdPin } from "./skill-fx/halcyra/pinning-quill";
export { holdSunlink } from "./ultimate-fx/sunlink";
export { drawPreview, previewShape } from "./skill-preview";
export { prepareSurfaceTextures, surfaceBurst } from "./court-surface-fx";
export { fxFor } from "./fx-engine";
export { bodiesReady, drawBody, prepareBodies } from "./story/bodies/bodies";
export { bumpBack } from "./story/floor/bump-back";
export {
  drawFloor,
  floorWaitsFor,
  prepareFloor,
} from "./story/floor/floor-drawings";
export { octaveCameraKeeper, octaveSpan } from "./story/octave/octave-camera";
export { showStoryWord } from "./story/floor/story-word";
export { dropStoryCourt, storyCourtLoaded } from "./story/court/court-pictures";
export { crossFade } from "./story/finale/cross-fade";
export { lastNote } from "./story/finale/last-note";
export { touchPoint } from "./story/finale/touch-point";
export {
  SpireCourtRig,
  isSpireFloorId,
  isSpireSummitFloorId,
  nextSpireCourtView,
  paintSpireFloorId,
  prewarmSpireCourt,
  spireCourtView,
  spireSummitArt,
  spireSummitFloorId,
} from "./spire-court-rig";
export { spireFloorTint } from "./spire-court-art";
export { raisePillars } from "./courts/raise-pillars";
export { paintIllustratedRaidFloor } from "./raid-arena-art";
export { RAID_WORLDS, WORLD, WORLD_DENSITY, paintRaidWorld } from "./world-art";
export {
  courtBlockFrame,
  courtBlocks,
  courtLayoutKey,
  isCourt,
  paintCourtBlock,
  paintCourtFloor,
  paintCourtStands,
  paintCourtApron,
  paintCourtBeyond,
  paintCourtSurround,
  COURT_APRON,
  COURT_BEYOND,
  COURT_SURROUND,
  courtSurroundPieces,
  STANDS,
} from "./arena-courts";
export { coverOf } from "./battle/block-covers";
export { PetFollower, preparePets, PET_POWER_COLORS } from "./pets/pet-follow";
export {
  GroundTextures,
  release as releasePicture,
} from "./court-paint/ground-textures";
export {
  isPaintedFloor,
  paintJobDensity,
  paintJobKey,
  worldEdge,
  floorIdOf,
  groundFrom,
  sheetJobs,
  worldCrisp,
  worldRect,
  worldRound,
  waterJob,
} from "./court-paint/jobs";
export { CourtWaterRig } from "./battle/court-water";
