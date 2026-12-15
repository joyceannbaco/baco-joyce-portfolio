# JSON-Driven Personal Portfolio

**Author:** Joyce Ann B. Baco
**Course:** IT 110 Final Project

## Description
A personal portfolio website with an ocean-blue theme. All content (profile, skills, education, projects, social links, footer) is stored in `data/portfolio.json`. JavaScript loads it with `fetch()` and builds the page using DOM methods.

## Technologies
HTML5, CSS3 (Flexbox, Grid, media queries), vanilla JavaScript, JSON, GitHub Pages.

## Features
- Dynamic rendering of skills, projects, education and social links from JSON
- Loading indicator and a readable error message with a "Try again" button
- Dark / light mode (remembers your choice)
- Mobile hamburger menu
- Project category filter
- Active navigation highlighting while scrolling
- Back-to-top button
- Keyboard-friendly with visible focus styles and a skip link

## Adding content
Edit `data/portfolio.json` only. Add an object to the `projects` array (with `title`, `description`, `image`, `technologies`, `link`) and refresh. No HTML or JavaScript changes needed.

## Links
- Repository: https://github.com/joyceannbaco
- Live site: https://joyceannbaco.github.io/baco-joyce-portfolio
  
## Screenshots
Add desktop and mobile screenshots from the deployed site in a `screenshots/` folder and link them here.

## Running locally
`fetch()` needs a server: run `python3 -m http.server` in this folder and open http://localhost:8000.
