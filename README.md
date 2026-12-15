# مصر عبر العصور | Egypt Beyond Borders

> An interactive Arabic web platform for exploring Egypt's history and heritage through a timeline, searchable catalog, interactive maps, detailed pages, and a demo store.

## About the Project

**Egypt Beyond Borders** is an educational web experience that helps visitors explore Egyptian artifacts and sites across different historical periods. The journey starts from the timeline, then moves to artifacts and their locations, where visitors can view their details, sources, and journey map, before exploring heritage-inspired products.

The site is in Arabic and supports right-to-left (RTL) writing direction. It consists of standalone pages for the home page, timeline, map, artifacts and sites, artifact details, store, and team.

## Features

- **Historical Timeline:** Browse 12 eras, from Predynastic Egypt to Modern Egypt.
- **Artifacts & Sites Catalog:** Search by name, discovery site, or institution, and filter by era and dynasty/period.
- **Interactive Map:** Display artifact locations and discovery sites, with marker clustering and opening artifact info on the map.
- **Detail Pages:** View artifact information, source links, and related artifacts, along with a map of the discovery location and display location when coordinates are available.
- **Heritage-Inspired Store:** Browse products, search for them, and add them to the cart.
- **Demo Cart & Invoice:** Save the cart in the browser, calculate shipping by governorate, and generate a printable invoice.
- **Site Music:** An audio player that can be controlled across site pages.
- **Team Page:** Learn about team members and their contributions.
- **Responsive Design:** Support for large screens and mobile phones.

> **Note:** The store and order flow are for demonstration purposes only. The invoice is generated locally in the browser, and no real payments are processed or orders sent to a server.

## Technologies Used

- HTML5 and CSS3
- Vanilla JavaScript (without frameworks)
- JSON for artifacts, details, products, and sources data
- Leaflet and Leaflet MarkerCluster for maps and markers
- OpenStreetMap for map layers
- Wikimedia Commons for fetching some images when needed
- Amiri and Cairo from Google Fonts

The site requires an internet connection to display map layers, external fonts, and some images fetched on demand.

## Project Structure

```text
egypt-beyond-borders/
├── index.html
├── pages/
│   ├── about.html
│   ├── artifacts.html
│   ├── details.html
│   ├── eras.html
│   ├── map.html
│   └── store.html
├── assets/
│   ├── css/
│   │   ├── about.css
│   │   ├── artifacts.css
│   │   ├── common.css
│   │   ├── details.css
│   │   ├── eras.css
│   │   ├── home.css
│   │   ├── map.css
│   │   └── store.css
│   ├── js/
│   │   ├── artifacts.js
│   │   ├── common.js
│   │   ├── details.js
│   │   ├── eras.js
│   │   ├── home.js
│   │   ├── map.js
│   │   ├── music.js
│   │   └── store.js
│   └── music/
├── data/
│   ├── artifacts.json
│   ├── more.json
│   ├── details.json
│   ├── products.json
│   ├── credits.json
│   ├── image-sources.json
│   └── team-cartoon-sources.json
└── images/
