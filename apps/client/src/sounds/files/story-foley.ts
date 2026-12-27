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
  "story-step-ground-1": { url: stepGround1Url, gain: 0.089 },
  "story-step-ground-2": { url: stepGround2Url, gain: 0.146 },
  "story-step-ground-3": { url: stepGround3Url, gain: 0.122 },
  "story-step-stone-1": { url: stepStone1Url, gain: 0.071 },
  "story-step-stone-2": { url: stepStone2Url, gain: 0.075 },
  "story-step-stone-3": { url: stepStone3Url, gain: 0.060 },
  "story-step-planks-1": { url: stepPlanks1Url, gain: 0.124 },
  "story-step-planks-2": { url: stepPlanks2Url, gain: 0.064 },
  "story-step-planks-3": { url: stepPlanks3Url, gain: 0.094 },
  "story-sit-1": { url: sit1Url, gain: 0.093 },
  "story-sit-2": { url: sit2Url, gain: 0.091 },
  "story-land-1": { url: land1Url, gain: 0.172 },
  "story-land-2": { url: land2Url, gain: 0.101 },
  "story-stone-lands-1": { url: stoneLands1Url, gain: 0.081 },
  "story-stone-lands-2": { url: stoneLands2Url, gain: 0.084 },
  "story-paw-on-wood-1": { url: pawOnWood1Url, gain: 0.062 },
  "story-paw-on-wood-2": { url: pawOnWood2Url, gain: 0.126 },
  "story-card-1": { url: card1Url, gain: 0.136 },
  "story-card-2": { url: card2Url, gain: 0.226 },
  "story-cloth-1": { url: cloth1Url, gain: 0.105 },
  "story-cloth-2": { url: cloth2Url, gain: 0.059 },
  "story-paddle-1": { url: paddle1Url, gain: 0.120 },
  "story-paddle-2": { url: paddle2Url, gain: 0.148 },
  "story-rustle-1": { url: rustle1Url, gain: 0.141 },
  "story-rustle-2": { url: rustle2Url, gain: 0.114 },
  "story-bird-1": { url: bird1Url, gain: 0.020 },
  "story-bird-2": { url: bird2Url, gain: 0.028 },
  "story-bird-3": { url: bird3Url, gain: 0.020 },
  "story-far-gull-1": { url: farGull1Url, gain: 0.027 },
  "story-far-gull-2": { url: farGull2Url, gain: 0.027 },
  "story-far-gull-3": { url: farGull3Url, gain: 0.023 },
  "story-reed-frog-1": { url: reedFrog1Url, gain: 0.025 },
  "story-reed-frog-2": { url: reedFrog2Url, gain: 0.023 },
  "story-reed-frog-3": { url: reedFrog3Url, gain: 0.031 },
} satisfies Record<string, SoundFile>;
