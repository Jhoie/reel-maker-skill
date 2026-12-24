# Cartoon explainer

Bold, colourful scenes (purple, coral, teal, sky, navy...) with a cartoon presenter who talks along with the voice.
Best for: stories, fun lessons, and people who don't want to film themselves.

## Make it
`reel.py new REEL --like cartoon`, then edit `scenes.js`. Each scene:
```js
{at:3.6, open:[540,1400], draw:t=>C.scene({g:C.TEAL, acc:C.PINK}, ()=> C.head(...) + C.person(...) )}
```
- `g` ground colour, `acc` colour of the highlighted word, `ink` text colour (`C.INK` on light grounds, `C.CREAM` on dark ones). Use a **different ground for each scene**, one accent each.
- `open:[x,y]`: the scene grows in as a circle from that point, usually the thing that was just mentioned.
- `C.head(t, start, end, [[['There is a',0],['limit',1]]], {size:112})`: headline rows; `1` puts the word on a coloured block.
- `C.person(x, y, scale, {t, pose})`: poses `idle wave point pointL one thumb shrug cheer pat heart`. The mouth follows `mouth.js` from the voiceover by itself. `shades:true` for sunglasses.
- Props: `robot bub chip windowFrame mullions calc die cash coinStack calDay icon stamp heartShape qmark`. Draw new ones the same way: flat shapes, thick dark outline (`C.SK(7)`).
- Motion: `C.pop` (bounce in), `C.rise` (come up from below), `Kit.ap(t, start, seconds)` for anything else.

## Make the presenter look like someone
Put this in `my-style/style.js` (create the folder if needed; it stays private). Ask the person to describe themselves rather than guessing:
```js
window.MY_STYLE={person:{skin:'#C98F68', skinShade:'#B07A55', hair:'#3A2419', hairStyle:'curly', // curly, puff, bun, bob, short
  top:'#FFC24B', trim:'#F08A24', stripe:'#FFF4E6', earrings:'#E5323B' /* or null */, number:'7' /* or '' */}};
```

## Plan the scenes
One idea per scene, 3 to 7 seconds each. For every sentence find **one picture**: the object, the problem, or a mistake everyone recognises.
Let the presenter react to the props. A small joke is welcome; noise is not.
