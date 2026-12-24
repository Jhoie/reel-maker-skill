# Board explainer

A calm cream board: a headline at the top and one line drawing that builds up piece by piece while the voice explains.
Best for: definitions, lists, steps, "how it works", comparisons.

## Make it
`reel.py new REEL --like board`, then edit `scenes.js`. Each scene is `B.scene(()=> ... )` using:
- `B.kicker('Fun fact')` the small label at the top.
- `B.headline(t, [[0,'What does|*GPT* stand for?'],[3.6,'Three words,|*one* idea']])`: each line replaces the last. `|` new line, `*word*` highlighted.
- `B.drop(t, time, cx, cy, drawing)`: brings any drawing in with a small bounce.
- `B.tile(x,y,w,h,'MODEL',{on,dark,sub})`, `B.box`, `B.tag`, `B.device` (a window), `B.person`, `B.lines`, `B.connect(t,time,x1,y1,x2,y2,{arrow:true})`.
- `B.icon('doc',x,y,size)`: `lock image video doc music bulb check cross question`.

## What makes it good
- **One thing highlighted at a time**: the word or box being said right now is yellow, then it goes back to plain.
- Every piece arrives on the word that names it: `Kit.when('transformer')`.
- Headline 90 to 130 px, in the speaker's own words. The picture fills about half the frame, below y=560.
- Flat lines only: no gradients, glows, shadows or emoji.
- Change colours in `my-style/style.js`: `window.MY_STYLE={board:{ground:'#ECE6DA',ink:'#17171B',accent:'#FFD23F'}}`.

| What is being explained | A picture that works |
|---|---|
| What letters or a name stand for | big letter tiles that open up one by one |
| A family or category | boxes inside bigger boxes |
| Several things leading to one result | tiles in a row, lines joining into one box |
| Confusing jargon | tags dropping and piling up |
| From beginner to advanced | a staircase with a dot hopping up |
