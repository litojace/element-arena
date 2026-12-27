"""Reads lines in a character's one voice. `python one_voice.py <road>
<model folder> <references folder> <out folder> <readings> [line ids…]`.

Roads: `take` reads on from the chosen take (Qwen3-TTS Base, the model card's
"Voice Design then Clone"); `voice` keeps only its speaker (Base, speaker
only); `words` designs the voice again from its description (VoiceDesign);
`acted` reads on from an acted reading, <references>/acted/<line>.flac, with
the chosen take's speaker (Base). The references are only ever our own designed
takes, never a recording of a person. Writes <out>/<road>/<line>-<n>.wav.
"""

import json
import sys
import time
from dataclasses import replace
from pathlib import Path

import numpy as np
import torch
from qwen_tts import Qwen3TTSModel
from scipy.io import wavfile

SEED = 1
#: Codes a second, and the longest a line may run: a reading can run away.
CODES = 12.5
LONGEST = (2.0, 0.55)


def prompt(model, road: str, who: str, person: dict, line: str, references: Path):
    chosen = model.create_voice_clone_prompt(
        ref_audio=str(references / f"{who}.flac"),
        ref_text=person["reference"],
        x_vector_only_mode=road == "voice",
    )[0]
    if road != "acted":
        return [chosen]
    text = RECIPE["lines"][line]["text"]
    acted = references / "acted" / f"{line}.flac"
    acting = model.create_voice_clone_prompt(ref_audio=str(acted), ref_text=text)[0]
    return [replace(acting, ref_spk_embedding=chosen.ref_spk_embedding)]


def read(model, road, who, line, references, count):
    person, said = RECIPE["characters"][who], RECIPE["lines"][line]
    seconds = LONGEST[0] + LONGEST[1] * len(said["text"].split())
    asked = dict(
        text=[said["text"]] * count,
        language=["English"] * count,
        max_new_tokens=int(seconds * CODES),
    )
    torch.manual_seed(SEED)
    if road == "words":
        how = f"{RECIPE['accent']}{person['description']} {said['acting']}"
        return model.generate_voice_design(instruct=[how] * count, **asked)
    voice = prompt(model, road, who, person, line, references)
    return model.generate_voice_clone(voice_clone_prompt=voice, **asked)


def main():
    if len(sys.argv) < 6:
        sys.exit(__doc__)
    road, (folder, references, out), count = sys.argv[1], map(Path, sys.argv[2:5]), int(sys.argv[5])
    wanted = sys.argv[6:]
    model = Qwen3TTSModel.from_pretrained(str(folder), device_map="cpu", dtype=torch.float32)
    (out / road).mkdir(parents=True, exist_ok=True)
    for who, person in RECIPE["characters"].items():
        for line in person["lines"]:
            if wanted and line not in wanted:
                continue
            began = time.time()
            sounds, rate = read(model, road, who, line, references, count)
            for n, sound in enumerate(sounds):
                whole = np.round(np.clip(sound, -1, 1) * 32767).astype(np.int16)
                wavfile.write(out / road / f"{line}-{n}.wav", rate, whole)
            lengths = " ".join(f"{len(s) / rate:.1f}" for s in sounds)
            print(road, line, f"{time.time() - began:.0f} s:", lengths, flush=True)


RECIPE = json.loads(Path(__file__).with_name("one-voice.json").read_text())

if __name__ == "__main__":
    main()
