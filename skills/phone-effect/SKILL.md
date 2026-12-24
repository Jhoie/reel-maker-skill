# Phone effect

A realistic phone on a table. The camera moves in, a finger types a prompt, it is sent, the picture appears and fills the screen.
Best for: showing the exact prompt, "watch me ask AI", before and after.

## What you need
- The prompt, word for word.
- The picture it should make (a square one looks best). Copy it into the reel folder. No picture: leave `image` out and the effect ends on the sent message.
- A voiceover is optional. If the prompt is read aloud, the typing follows the voice.

## Make it
`reel.py new REEL --like phone`, then edit `scenes.js`:
```js
const TEXT=Phone.even(PROMPT, 1.5, 6.9, [[10,13]]);    // no voice: spread the typing between two times
const TEXT=Phone.timed(PROMPT, 12.0, 21.5, [[10,13]]); // with voice: each word is typed as it is said (needs words.js)
Phone.prompt(t,{start:0, text:TEXT, send:7.6, image:'picture.jpg', app:'New chat', heading:[[0,'It starts with|your {prompt}']]})
```
- `[[10,13]]`: words 10 to 13 get the highlighter (count from 0). Highlight only the words that matter.
- `send` is at least 0.6 s after the last word. The picture needs about 3 s after `send`.
- `Phone.timed` stops with a clear message if the voice and the prompt differ: fix the misheard word in `words.js`.
- Set `sounds` in `reel.json`: a `click` at `send`, a `pop` about 1.7 s later.

## Change the look
In `my-style/style.js`: `window.MY_STYLE={phone:{skin:'deep'|'brown'|'medium'|'light', accent:'#FFD23F', app:'My AI'}}`.
For a custom screen (a feed, a gallery, an upload), build it from the parts: `Phone.phone(camera, html, t)`, `Phone.keyboard`, `Phone.finger`, `Phone.input`, `Phone.set`.
Screen size inside the phone is 756 x 1616. Cameras: `Phone.WIDE` (whole phone), `Phone.TYPE` (close on the keyboard).

## Check
Stills at: the start, mid-typing, just after `send`, picture half revealed, the end. The prompt must fit above the keyboard: over about 60 words, shorten it with the person's OK.
