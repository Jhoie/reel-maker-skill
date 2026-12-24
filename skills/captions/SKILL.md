# Captions and clips

Turns phone footage into a cut reel with a title above the head and captions that pop in on the words.

## Steps
1. Look at every clip first (a few frames each). Note the good moments and anything that contradicts the script.
2. `reel.py clip VIDEO REEL desk --start 2.5 --seconds 6` for each piece you use. It is cropped to vertical; the original is untouched.
3. In `scenes.js`, one scene per shot:
```js
const CAPS=Captions.auto(0, 30, {accents:['AI','prompt']});           // made from words.js, 2-4 words each
{at:0, draw:t=>Kit.clip('desk',t,{from:0})+Captions.title(t,'How to write|{better} _prompts_',0,6)+Captions.cards(t,CAPS)}
```
Or write the cards yourself: `[[0.2,'I used to spend'],[1.1,'_hours_ on this'],[3,'']]`. An empty card clears the screen.

Markup: `*word*` coloured, `_word_` elegant italic, `{word}` on a coloured block, `|` new line. One accent per card.

## Rules
- **Footage with someone talking to camera:** its own sound is the voice. Run `reel.py voice` on that video with `--keep-pauses --speed 1`, and use one
  unbroken clip, so lips and sound stay together. With a separate voiceover the clips can be cut freely.
  `voice` also trims silence at the start: note how much, and use it as the clip's `inPoint`.
- Title: a few words, on screen for the first 5 to 8 seconds, above the head.
- Captions sit below the face, never over it. Move them with `Captions.cards(t,CAPS,{y:1500})`.
- Shots last 1.5 to 3.5 s with a slow zoom. Cut in pauses, not in the middle of a word.
- An occasional card flip at a cut: `Captions.flip(t, cutTime, '#FF9EC4', html)`, used on both the scene before and the scene after. At most four in a reel.
- No caption on a word you are unsure of; tell the person instead. No colour grading unless asked.
- Animated scenes carry their own words, so leave captions off them.
