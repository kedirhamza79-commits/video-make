# BLOCK AI — Free Browser Video Studio (Upgrade 2)

A static, GitHub Pages-ready starter project. It requires no paid API, account, API key, or backend.

## Features
- Creator-controlled video title, story instructions, narrator script, and character dialogue.
- Storyboard scenes created from the user's supplied text without replacing the user's wording.
- 30-second minimum duration, with presets up to 5 minutes.
- Animated block-style 2D scenes with scene labels and transitions.
- Browser text-to-speech for preview when no voice track is uploaded.
- Upload your own recorded narration / character voices (MP3, WAV, OGG).
- Upload your own background music (MP3, WAV, OGG).
- Mix uploaded audio and generated sound effects into exported WebM.
- Video export through browser MediaRecorder (Chrome / Edge recommended).

## Important limitations
This is a free browser-based video editor/storyboard, **not a full AI text-to-video model**. It creates simple 2D block-style animation, not actual 3D Roblox gameplay or photorealistic AI scenes. For voice audio in the exported file, upload a narration/dialogue recording. Browser text-to-speech is preview-only because browser speech output is not consistently available as a capturable audio stream. The site does not call paid services and does not require an API key.

## Use
Open `index.html` in a current desktop Chrome or Edge browser, or publish with GitHub Pages.

## Publish on GitHub Pages
1. Create a public repository named `block-ai`.
2. Upload `index.html`, `style.css`, `app.js`, and `README.md` to the repository root.
3. Go to **Settings → Pages**.
4. Choose **Deploy from a branch**, branch **main**, folder **/(root)**, then Save.
5. Wait for GitHub Pages to publish at `https://YOUR-USERNAME.github.io/block-ai/`.

No secrets or API keys are needed. Never commit private API keys to a public repository.
