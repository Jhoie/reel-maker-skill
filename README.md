# 🎬 Reel Maker

**Make Instagram Reels, TikToks and Shorts by chatting with Claude.** No editing app and no coding.
You bring an idea, a voice note or some phone clips. Claude makes the video.

![Four looks: phone effect, cartoon explainer, board explainer and captions](docs/images/four-looks.jpg)

## 🎥 How to make a video

![Make a folder, put your things inside, tell Claude to edit it](docs/images/make-a-video.png)

1. **Make a folder** on your computer.
2. **Put everything for the video inside it:** your clips, voice note and pictures.
3. **Open Claude Code and tell it to go to that folder and edit the video.** For example:

> Go to the folder "my first reel" on my Desktop and use reel maker to edit my video

That's it. Watch the video, tell Claude what to change, and it makes a new version.

---

## 📦 First time? Do this once

![Download the zip, give it to Claude, Claude sets it up](docs/images/first-time.png)

1. At the top of this page, click the green **`<> Code`** button, then **Download ZIP**.
2. Open Claude Code (the **Code** tab in the [Claude app](https://claude.com/download)) and **drag the zip into the chat**.
3. Send this message with it:

> Install this skill for me

**Claude does the rest.** It installs the skill and the free tools it needs to edit video, hear your words and draw the animations. If Claude asks for permission, say yes to carry on. The first time can take a few minutes.

<sub>Can't attach the zip? Leave it in your Downloads folder and say: "Install the reel-maker skill from the zip in my Downloads".</sub>

---

## ✨ Pick a feature

Ask for one by name, or mix them. Copy a sentence and change the details.

### 📱 Phone effect
A finger types your prompt on a phone, then the picture appears.

<img src="docs/images/phone-effect.gif" width="220" alt="A finger types a prompt on a phone and a perfume advert appears">

> Use the **phone effect** to type "a cosy poster for my bakery", then show poster.png

### 🟣 Cartoon explainer
Bright colours and a cartoon presenter whose mouth moves with your voice. Good if you don't want to be on camera.

<img src="docs/images/cartoon-explainer.gif" width="220" alt="A cartoon presenter explains what a token is on purple, teal and navy scenes">

> Make a **cartoon explainer** from my voice note lesson.m4a

### 📝 Board explainer
A calm board with writing and drawings that build up as you explain.

<img src="docs/images/board-explainer.gif" width="220" alt="A cream board explains what G, P and T stand for, one letter at a time">

> Make a **board explainer** about how compound interest works, 30 seconds, no voice

### 💬 Captions
A title and pop-in captions on your own clips.

<img src="docs/images/captions.gif" width="220" alt="Captions pop in over a city sunset and a desk scene">

> Add **captions** to talking.mov and put the title "3 things I wish I knew" above my head

### 🎙 Voice clean-up
Removes long gaps and mistakes. It still sounds like you.

> **Clean my voice** in recording.m4a. I repeated the second sentence, keep the last take

### 🎵 Music and sounds
Soft background music that gets quieter when you talk, plus small pops, clicks and buzzers. It is generated for you, so nothing is borrowed from another artist.

> Add light **music**, but none while my face is showing

---

## 🎓 Try it: your first reel

1. Make a folder called **my first reel** on your Desktop.
2. Record a voice note explaining one thing you know well, and put it in the folder.
3. Tell Claude:

> Go to the folder "my first reel" on my Desktop and make a board explainer from my voice note

4. Watch it, then say what you'd change, the way you'd tell a friend:

> The music is too loud. Make the second part slower.

5. Want to be in it too? Add a few phone clips to the folder:

> Use my clips when I'm telling the story, and the board when I'm explaining

Every version is a new file, so you never lose an earlier one.

### Tips for better reels
- Record somewhere quiet, with the phone close to you. Film upright (portrait).
- On iPhone, turn off **Settings > Camera > Record Video > HDR Video** to keep your colours true.
- Say the most interesting thing first. The first 3 seconds matter most.
- Use one animation look per reel.

### Real examples
Moments from reels I made this way:

| Phone effect | Board explainer | Cartoon look |
|---|---|---|
| <img src="docs/images/reel-phone.gif" width="200" alt="Typing a detailed prompt while a sketch of the advert builds above the phone"> | <img src="docs/images/reel-board.gif" width="200" alt="A diagram of AI model families building up box by box"> | <img src="docs/images/reel-cartoon.gif" width="200" alt="Coloured blocks filling a window to show a context limit"> |

---

## 🎨 Make it look like you

Tell Claude once and it remembers:

> Make the cartoon look like me: short black hair, brown skin, green hoodie. Remember this for all my reels

> My brand colours are navy and orange. Always use them on the board

Your preferences are kept in a private `my-style` folder on your computer. It isn't part of this repo, and updating the skill doesn't erase it.

---

## 🆘 Something went wrong?

| What you see | What to tell Claude |
|---|---|
| Claude doesn't know reel maker | Start a new chat and type `/reel-maker` |
| It says something is missing | "Check the reel maker tools and fix what's missing" |
| A word in the captions is wrong | "It should say ___, not ___" |
| The first captions take ages | Nothing, just wait. It is downloading the part that hears your words, once |

**To update:** download the zip again and give it to Claude, the same way as the first time.

---

## 📲 See more

For full videos, including the ones with me in them, come and find me:

- **Instagram:** [@jhoie__](https://www.instagram.com/jhoie__/)
- **TikTok:** [@thejoyvictor](https://www.tiktok.com/@thejoyvictor)
- **X (Twitter):** [@Jhoie__](https://x.com/Jhoie__)

If you make something with this, tag me. I'd love to see it! 💜

<details>
<summary><b>For developers: what's in here</b></summary>

```
SKILL.md              picks the right feature
skills/               one folder per feature: instructions + a working example
engine/               reel.py (commands) and the drawing code for each look
references/           design rules and ideas
setup/install.py      the installer Claude runs
my-style/             yours, private, ignored by git
```

- `python3 engine/reel.py --help` lists the commands. `python3 engine/reel.py demo phone` renders an example.
- To add a feature: make `skills/<name>/SKILL.md`, then add a row to the table in `SKILL.md`.
</details>

---

**License:** [MIT](LICENSE). Free to use, change and share.
