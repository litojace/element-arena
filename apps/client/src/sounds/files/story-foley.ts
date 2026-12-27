/**
 * The small sounds of what a story's comics show (steps, somebody sitting
 * down, a card turned), and of what is heard now and then in a place (a
 * bird, a far gull, a frog), several takes of each
 * (story/comic/cues/foley.ts says which cue plays which).
 */
import type { SoundFile } from "./sound-file";
import stepGround1Url from "../story-step-ground-1.m4a";
import stepGround2Url from "../story-step-ground-2.m4a";
import stepGround3Url from "../story-step-ground-3.m4a";
import stepStone1Url from "../story-step-stone-1.m4a";
import stepStone2Url from "../story-step-stone-2.m4a";
import stepStone3Url from "../story-step-stone-3.m4a";
import stepPlanks1Url from "../story-step-planks-1.m4a";
import stepPlanks2Url from "../story-step-planks-2.m4a";
import stepPlanks3Url from "../story-step-planks-3.m4a";
import sit1Url from "../story-sit-1.m4a";
import sit2Url from "../story-sit-2.m4a";
import land1Url from "../story-land-1.m4a";
import land2Url from "../story-land-2.m4a";
import stoneLands1Url from "../story-stone-lands-1.m4a";
import stoneLands2Url from "../story-stone-lands-2.m4a";
import pawOnWood1Url from "../story-paw-on-wood-1.m4a";
import pawOnWood2Url from "../story-paw-on-wood-2.m4a";
import card1Url from "../story-card-1.m4a";
import card2Url from "../story-card-2.m4a";
import cloth1Url from "../story-cloth-1.m4a";
import cloth2Url from "../story-cloth-2.m4a";
import paddle1Url from "../story-paddle-1.m4a";
import paddle2Url from "../story-paddle-2.m4a";
import rustle1Url from "../story-rustle-1.m4a";
import rustle2Url from "../story-rustle-2.m4a";
import bird1Url from "../story-bird-1.m4a";
import bird2Url from "../story-bird-2.m4a";
import bird3Url from "../story-bird-3.m4a";
import farGull1Url from "../story-far-gull-1.m4a";
import farGull2Url from "../story-far-gull-2.m4a";
import farGull3Url from "../story-far-gull-3.m4a";
import reedFrog1Url from "../story-reed-frog-1.m4a";
import reedFrog2Url from "../story-reed-frog-2.m4a";
import reedFrog3Url from "../story-reed-frog-3.m4a";

export const STORY_FOLEY_SOUNDS = {
  "story-step-ground-1": { url: stepGround1Url, gain: 0.158 },
  "story-step-ground-2": { url: stepGround2Url, gain: 0.26 },
  "story-step-ground-3": { url: stepGround3Url, gain: 0.217 },
  "story-step-stone-1": { url: stepStone1Url, gain: 0.126 },
  "story-step-stone-2": { url: stepStone2Url, gain: 0.133 },
  "story-step-stone-3": { url: stepStone3Url, gain: 0.107 },
  "story-step-planks-1": { url: stepPlanks1Url, gain: 0.221 },
  "story-step-planks-2": { url: stepPlanks2Url, gain: 0.114 },
  "story-step-planks-3": { url: stepPlanks3Url, gain: 0.167 },
  "story-sit-1": { url: sit1Url, gain: 0.165 },
  "story-sit-2": { url: sit2Url, gain: 0.162 },
  "story-land-1": { url: land1Url, gain: 0.306 },
  "story-land-2": { url: land2Url, gain: 0.18 },
  "story-stone-lands-1": { url: stoneLands1Url, gain: 0.144 },
  "story-stone-lands-2": { url: stoneLands2Url, gain: 0.149 },
  "story-paw-on-wood-1": { url: pawOnWood1Url, gain: 0.11 },
  "story-paw-on-wood-2": { url: pawOnWood2Url, gain: 0.224 },
  "story-card-1": { url: card1Url, gain: 0.242 },
  "story-card-2": { url: card2Url, gain: 0.402 },
  "story-cloth-1": { url: cloth1Url, gain: 0.187 },
  "story-cloth-2": { url: cloth2Url, gain: 0.105 },
  "story-paddle-1": { url: paddle1Url, gain: 0.213 },
  "story-paddle-2": { url: paddle2Url, gain: 0.263 },
  "story-rustle-1": { url: rustle1Url, gain: 0.251 },
  "story-rustle-2": { url: rustle2Url, gain: 0.203 },
  "story-bird-1": { url: bird1Url, gain: 0.07 },
  "story-bird-2": { url: bird2Url, gain: 0.098 },
  "story-bird-3": { url: bird3Url, gain: 0.07 },
  "story-far-gull-1": { url: farGull1Url, gain: 0.078 },
  "story-far-gull-2": { url: farGull2Url, gain: 0.078 },
  "story-far-gull-3": { url: farGull3Url, gain: 0.066 },
  "story-reed-frog-1": { url: reedFrog1Url, gain: 0.089 },
  "story-reed-frog-2": { url: reedFrog2Url, gain: 0.082 },
  "story-reed-frog-3": { url: reedFrog3Url, gain: 0.11 },
} satisfies Record<string, SoundFile>;
