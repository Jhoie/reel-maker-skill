// Phone effect: a prompt is typed, sent, and the picture appears.
// No voiceover here, so the typing is spread evenly. With a voiceover use Phone.timed(prompt, from, to, marks) instead.
const PROMPT='Create a minimalist ad for a luxury perfume. Use a cream and brown palette, soft light and a marble surface.';
const TEXT=Phone.even(PROMPT,1.5,6.9,[[10,13],[14,15],[18,19]]);   // the numbers are the words to highlight, counted from 0
Reel.scenes=[
  {at:0, draw:t=>Phone.prompt(t,{start:0, text:TEXT, send:7.6, image:'picture.jpg', heading:[[.15,'It starts with|your {prompt}'],[2.6,'Be {specific}|about the look'],[5.4,'then press send']]})},
];
