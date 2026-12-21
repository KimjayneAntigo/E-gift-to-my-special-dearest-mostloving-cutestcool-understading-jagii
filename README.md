# Midnight Blue Anniversary — For JagiiLottie 💙

An interactive multi-page anniversary webpage featuring a Midnight Blue aesthetic, custom stickers, scroll-to-open envelope, orchestra stage surprise, and a glowing WebGL forget-me-not bouquet with fireworks.

## Pages & Flow

1. **Passcode Gate** (`index.html`) — Polaroid photo with stickers and an interactive keypad.
   - Code: `1227`
   - Wrong code message: `"Gulang na jud ka Jagii. Please try again!!"`
2. **Closed Envelope (Scroll to Open)** — Midnight blue crumpled-paper backdrop, sticker collage, and a forget-me-not flower wax seal stamp. Scroll down to smoothly flip open the envelope.
3. **Anniversary Letter** — Rises out of the opened envelope with `"Happy Anniversary JagiiLottie"` and your message. Scroll down to proceed to the stage.
4. **Orchestra Stage ("Surprise")** — Royal midnight-blue theater stage with two interactive stickers:
   - **Right — Mixtape**: Opens the live link (`https://tinyurl.com/2yxezvcf`) in a new tab and unlocks the bouquet.
   - **Left — Forget-Me-Not Bouquet**: Shakes and shows a reminder notification if clicked before the mixtape. Once unlocked, clicking redirects to **`bouquet.html`**.
5. **Glowing Forget-Me-Not Bouquet** (`bouquet.html`) — The original WebGL forget-me-not bouquet with interactive fireworks, plus a subtle `← Stage` button to return to Page 4.

## How to Launch on GitHub Pages

1. Push this entire folder (including `index.html`, `bouquet.html`, `styles.css`, `app.js`, `.nojekyll`, and the `assets/` folder) to a GitHub repository.
2. Open the repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Select branch **`main`** (or `master`) and folder **`/ (root)`**, then click **Save**.
5. After about a minute, GitHub will publish your live URL:
   `https://<your-username>.github.io/<repo-name>/`

> Tip: You can customize the letter text in `index.html` inside `<article class="letter-card">` anytime, or change the mixtape URL on the `#propMixtape` link.
