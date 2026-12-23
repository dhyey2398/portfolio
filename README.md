# Dhyey Patel portfolio

`site/` is the whole website. `data.js` holds every fact, project and link.

## Put it online

Without live AI: upload everything inside `site/` to your web hosting. Patch still answers his prepared questions.

With live AI: run it on Node.js 20 or newer.

    npm install
    ANTHROPIC_API_KEY=your-key npm start

Set `ANTHROPIC_API_KEY` in your host's environment settings, never in the page files. `facts.txt` is what Patch knows about you, so update it when you change `site/data.js`.
