# Voiceover clean-up

Removes the silence at the ends, shortens long pauses, speeds up very slightly (same pitch). It should still sound like the same person on the same mic.

1. `reel.py voice RECORDING REEL` makes `voice.wav` (and `mouth.js`, which moves the cartoon's mouth). Any audio or video file works.
2. `reel.py words REEL --hint "names, special words"` writes when each word is said to `words.js`.
   For better accuracy use `--model medium` (slower). The first run downloads the speech model.
3. Read the words back. **Mistakes and repeated takes:** find where the abandoned take starts and ends, then run step 1 again on the
   original recording with `--cut START-END` for each one, and step 2 again. Keep the clean retake.
   `--cut` times are in the **original recording**, while `words.js` is in the cleaned one. To get original times, run
   `voice` with `--keep-pauses --speed 1` into a scratch folder, then `words` there (add back any silence trimmed from the start).
4. Correct misheard words directly in `words.js`: names and slang are often wrong.

Options: `--speed 1` keeps the original pace, `--keep-pauses` leaves pauses alone.

Don't add EQ, compression or noise removal, rewrite the script, or clone the voice, unless the person asks.
Whisper sometimes skips a whole repeated sentence: if a stretch of `voice.wav` is loud but has no words, listen there.
