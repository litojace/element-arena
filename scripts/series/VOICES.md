# The voices: what speaks, and under which license

**To be replaced.** On 27 Dec 2026 the owner chose ElevenLabs for all three
characters ([HANDOVER.md](HANDOVER.md), "Takes"). This page tells of the takes
the film still has.

A scene can be spoken in three styles (`engine/voice-style.ts`):

| Style    | What is heard                                                |
| -------- | ------------------------------------------------------------ |
| `babble` | Style A: animal babble made by this code (`sound/voices.ts`) |
| `words`  | Style B: the real words, read by a model, made an animal's   |
| `blend`  | Style B with the animal's own babble under each line's end   |

Style A uses no model and no recording. The rest of this page is about B.

## Who reads

[Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), run on our own
machine from its
[ONNX build](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX)
(revision `1939ad2a8e416c0acfeecc08a694d14ef25f2231`, `onnx/model.onnx`,
SHA-256 `8fbea51ea711f2af382e88c833d9e288c6dc82ce5e98421ea61c058ce21a34cb`).
Both cards say Apache 2.0. No account, no service, nothing sent out.

| Character | Stock voice  | Its license             | How it is shaped                                                |
| --------- | ------------ | ----------------------- | --------------------------------------------------------------- |
| Voltkit   | `af_heart`   | the model's, Apache 2.0 | Up 9 semitones, a mouth 1.3 times smaller, a fast fine shake    |
| Pyranda   | `af_bella`   | the model's, Apache 2.0 | Up 5, a mouth 1.22 times smaller, airy, shaky, rises at the end |
| Mossloth  | `am_michael` | the model's, Apache 2.0 | Down 2, a slightly bigger mouth, read slowly, long pauses       |

Everybody speaks American English. (Pyranda was the British `bf_isabella` in
the first voice test.)

The voices come with the model, and its card lists no separate license for
any of them. No voice was cloned, and nobody was recorded.

**Attribution.** The card asks for none on what the model speaks. It credits
two CC BY sets in its training data, repeated here:
[Koniwa](https://github.com/koniwa/koniwa) `tnc` (CC BY 3.0) and
[SIWIS](https://datashare.ed.ac.uk/handle/10283/2353) (CC BY 4.0).

**Worth knowing.** The card says part of the training audio is synthetic
speech from large providers' closed models. Some stock voices share a name
with such providers' own voices (`af_sky`, `af_nova`, `am_onyx`, `am_puck`,
`am_fenrir` and more). We don't know that they are related; we leave them
out to be safe. Plain first names can't be told apart that way: ElevenLabs,
for one, has or had voices called Bella, Sarah, Nicole, River, Jessica and
Michael too, which is every American woman's name in the model that isn't
already left out, except `af_heart`. We take those as ordinary names.

## Not used: Chatterbox

[Chatterbox](https://huggingface.co/ResembleAI/chatterbox) is MIT and has an
emotion dial, but it speaks by copying a reference clip. Its card says its
prompts "are sourced from freely available data on the internet", so its one
built-in voice may well be a real person nobody names. We never imitate a real
person, so it stays out.

## Tools

| Tool                                                                              | Its job                       | License                   |
| --------------------------------------------------------------------------------- | ----------------------------- | ------------------------- |
| [onnxruntime](https://github.com/microsoft/onnxruntime)                           | Runs the model                | MIT                       |
| [pyworld](https://github.com/JeremyCCHsu/Python-Wrapper-for-World-Vocoder)        | Changes pitch, mouth, air     | MIT (WORLD: modified BSD) |
| [faster-whisper-small.en](https://huggingface.co/Systran/faster-whisper-small.en) | Checks the words can be heard | MIT                       |

The recognizer only listens to finished takes; nothing of it is in the film.

## Making the takes again

The takes are kept in the episode's `takes/`, so filming needs no model.
Models stay out of the repo: download the files named above to a folder.

```bash
cd scripts/series
pip install -r voices/requirements.txt
python voices/make_takes.py <Kokoro folder> episodes/ep1/takes-recipe.json episodes/ep1/takes
python voices/hear_takes.py <Whisper folder> episodes/ep1/takes-recipe.json episodes/ep1/takes
```

Most lines were read at several paces, and one whose pitch moves well was
kept, if the recognizer heard its words. The words are slowed by reading them
slower; `stretch`, which slows the finished sound, is a last resort because it
smears.

The recipe (`takes-recipe.json`) holds each line's sounds, pace, pitch
and pauses. Kokoro reads very short lines badly, so a one-word line is read
after a longer sentence and cut out of it (`from`, `of`).
