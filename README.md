# Dhyey Patel portfolio

`index.html` is the website's start page. `data.js` holds every fact, project and link.

## Put it online

Without live AI: upload `index.html`, `style.css`, `app.js`, `data.js`, `patch.js`, `resume.pdf`, the icon files (`favicon.ico`, `favicon.svg`, `apple-touch-icon.png`) and `img/` to your web hosting. On GitHub Pages it works as it is. Patch still answers his prepared questions.

With live AI: run it on Node.js 20 or newer.

    npm install
    ANTHROPIC_API_KEY=your-key npm start

Set `ANTHROPIC_API_KEY` in your host's environment settings, never in the page files. `facts.txt` is what Patch knows about you, so update it when you change `data.js`.
