---
name: reel-maker
description: Make short vertical videos (Instagram Reels, TikTok, Shorts) from a voiceover, phone clips, or just an idea. Has separate features you can ask for by name - the phone effect (a finger typing a prompt on a realistic phone, then the picture appears), the cartoon explainer (bold purple/colourful scenes with a talking cartoon presenter), the board explainer (calm cream board with writing and diagrams), captions on camera footage, voiceover clean-up, and music and sounds. Use whenever someone asks to create, cut, edit, caption, re-time, restyle or plan a reel or short video, animate an explanation, tidy a voiceover, or names one of these features.
---

# Reel maker

## 0. Installing from a zip
Do this only when someone gives you the zip or unzipped folder and the skill isn't installed yet (or they want to update). They are often beginners: do it all for them.
1. Unzip it into a temporary folder if needed.
2. Run `python3 setup/install.py` from the unzipped folder (`py -3 setup\install.py` on Windows). It copies the skill to `~/.claude/skills/reel-maker`, downloads the tools
   into a private folder inside it and checks them. Allow plenty of time: a few hundred MB on slow internet can take 15 minutes, so run it in the background.
3. No Python 3.9 or newer? Help them get it from python.org, then run it again.
4. When it prints "All done!", tell them in one or two plain sentences that it's ready: make a folder, put their clips, voice note and pictures in it,
   and tell you to go to that folder and edit the video. If `/reel-maker` isn't listed yet, they start a new chat.

This skill is a set of small feature skills. **Work out which ones the person wants, read only those, then build.**
`SKILL` below means the folder this file is in.

## 1. Pick the feature
| They say something like | Read this |
|---|---|
| "phone effect", "typing a prompt", "show ChatGPT making the image" | `skills/phone-effect/SKILL.md` |
| "cartoon", "the purple one", "the one with the character / a picture of me", "colourful animation" | `skills/cartoon-explainer/SKILL.md` |
| "board", "writing and explanation", "diagram", "the cream one", "explain this simply" | `skills/board-explainer/SKILL.md` |
| "captions", "subtitles", "edit my clips", "title above my head" | `skills/captions/SKILL.md` |
| "clean my voice", "remove the gaps / mistakes" | `skills/voice-cleanup/SKILL.md` |
| "add music", "sound effects", "music is too loud" | `skills/music-and-sound/SKILL.md` |

- One feature named: use only that one. Don't add the others.
- A whole reel ("make a video from these clips and this voiceover"): voice-cleanup, then captions, then **one** animation look for the
  explained parts (board unless they choose), then music-and-sound. The phone effect can sit inside any of them.
- Nothing chosen (they typed only `/reel-maker`): show the table as a short, friendly menu and ask what they'd like to make.

**If `my-style/STYLE.md` exists, read it before building.** It holds this person's own taste and wins over everything here.
When they give feedback that should last ("never do that again", "I love this"), write it there, never in the shared files.

## 2. Tools
Run `python3 SKILL/engine/reel.py check` once per session. If something is missing, run `python3 SKILL/setup/install.py` (tell them it downloads the tools).
On Windows use `py -3` instead of `python3`. `reel.py --help` lists every command.

## 3. Build
Don't interview people. Take what you need from the request and ask only when something essential is missing (no voiceover, no script and no topic).
Many users are beginners: do the technical steps for them and explain in plain words.

1. `reel.py new REEL --like phone|cartoon|board|captions` makes a folder with a working example. People usually name a folder holding their clips, voice note and pictures:
   look through all of it first, put `REEL` in a subfolder there and save the finished video in their folder. Never build inside `SKILL`.
2. Voiceover, if there is one: `reel.py voice` then `reel.py words` (see voice-cleanup).
3. Footage, if any: look at it, then `reel.py clip` for each piece you use (see captions). Originals are never changed.
4. Write `scenes.js`: `Reel.scenes=[{at:seconds, draw:t=>html}, ...]`, last scene runs to the end.
   Match what is on screen to the voice: `Kit.when('token')` gives the second a word is said. Something new every 0.5-1 s; nothing frozen for over 2 s.
   Different looks can share a reel: each scene can call `Phone`, `Cartoon`, `Board` or `Captions`. Keep to one animation look unless asked.
5. `reel.py stills REEL t1 t2 ...` and **look at the picture**: words cut off or overlapping, text over a face, empty frames, low contrast. Fix, then
6. `reel.py render REEL OUT.mp4`. It never overwrites: use v2, v3 for new versions.

Drawing rules for all animations: `references/design-rules.md`. Ready-made ideas to offer: `references/ideas.md`.

## 4. Rules that always hold
- Use the person's own words. Never invent facts, statistics or quotes.
- Their real voice stays natural: trims and tighter pauses only.
- Never alter or overwrite original clips and recordings.
- Mostly straight cuts. Effects are occasional; no swooshes, shakes or flashes.

## 5. Hand over
Watch for problems first: check length and size with ffprobe and look at a few frames of the finished file. Then send the video with a short note:
what is where, what changed, and anything they should check (an unclear word, a clip that contradicts the script).
