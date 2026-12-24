# Music and sounds

Everything is generated here, so there is no copyright to worry about. Settings live in the reel's `reel.json`:
```json
{
  "music": {"style": "keys", "under": 21, "during": [[7.3, 48.6]], "lift": [30]},
  "sounds": [["pop", 1.2], ["buzz", 5.3], ["click", 7.6, 0.6]]
}
```
- `style`: `keys` (mellow piano), `kalimba` (warm and light), `highlife` (plucked guitars), or the name of a sound file in the reel folder that the person has the right to use. Vary it between reels.
- `under`: how far below the voice, in dB. 21 is quiet. "Music too loud": 25. It also dips by itself while someone talks.
- `during`: play only in these parts. Good default: no music while someone talks to camera, music under the animations.
- `lift`: seconds where the melody comes in, for an important line.
- `sounds`: `pop` when a picture lands, `buzz` on a cross or wrong answer, `click` for a button. The third number is loudness (1 is normal). Tie each one to something visible. No swooshes.
- No music at all: leave `music` out. `seconds` sets the length when there is no voiceover.

Changing only the sound still needs a new `reel.py render`, with a new file name.
