# 🏛️ مصر عبر العصور | Egypt Beyond Borders

**An Arabic, right-to-left website for exploring Egypt's monuments and artefacts across twelve historical eras.**

## 📸 Overview

Egypt Beyond Borders is a static website that takes a visitor through Egypt's history in one path: a timeline of the eras, a searchable catalogue of 136 monuments, sites and artefacts, an interactive map of where each one was found and where it is kept today, a detail page for every entry with its sources, and a small heritage-inspired store to show how the collection could turn into products.

It started as a student team project: six of us wanted a place where a visitor could answer three questions about any piece of Egypt's heritage at once — what era is it from, where is it, and how do I get to it — without opening ten tabs.

## ✨ Features

- **Timeline of twelve eras:** from Predynastic Egypt to the present day, each with a short introduction and the pieces that belong to it.
- **Searchable catalogue:** 136 entries, searchable by name, discovery site or holding institution, filterable by era and by dynasty or period.
- **Interactive map:** discovery sites and the museums that hold each piece, with marker clustering and a popup that links to the detail page.
- **Detail pages:** object history, source links, related pieces, and a journey map from the discovery location to the display location when both coordinates are known.
- **Demo store:** 544 heritage-inspired products, a cart kept in the browser, shipping by governorate and a printable invoice.
- **Site music:** a player dock that keeps its position while moving between pages.
- **RTL-first layout:** every page is built for Arabic reading direction and scales from desktop down to a phone.

## 🛠️ Technologies Used

- HTML5 and CSS3 (custom properties, grid, RTL layout)
- Vanilla JavaScript — no framework, no build step
- JSON files as the content layer (data/)
- Leaflet and Leaflet.markercluster for the maps, with OpenStreetMap tiles
- Amiri and Cairo from Google Fonts for the Arabic typography
- Wikimedia Commons as the source for the imagery, with the licence of each file recorded in data/image-sources.json

## 💻 Requirements

- A modern browser (Chrome, Firefox, Safari or Edge)
- Python 3, or any other static file server, to serve the folder locally
- An internet connection for map tiles, web fonts, and any image the site fetches from Wikimedia Commons at runtime

There are no dependencies to install and nothing to build.

## 🚀 Getting Started

1. Clone the repository and move into it:

  
   git clone https://github.com/<your-account>/Egypt-Beyond-Borders.git
   cd Egypt-Beyond-Borders
   
2. Serve the folder over HTTP:

  
   python3 -m http.server 8000
   
3. Open http://localhost:8000 in the browser.

Opening index.html directly from the file system will not work: browsers block fetch of the local JSON files on file:// URLs, so the catalogue, the map and the store stay empty.

## ⚙️ How It Works

Every entry has an id, and that id is the join key for the whole project: images/<id>.jpg is its picture, and the same id keys its entry in details.json, credits.json and image-sources.json. Pages fetch the JSON they need with fetch, merge the base catalogue with the extra entries, and render the cards in the browser — there is no server-side rendering and no database.

The map draws each entry's position (where the piece is now) and originPosition (where it was found) and links the two, so a visitor can see that an object discovered in Saqqara is now in the Louvre. The store keeps its cart in localStorage and builds the invoice in the browser, so nothing is sent anywhere. The music dock stores its position in sessionStorage, which is why the track keeps playing across page changes.

## ⚠️ Disclaimer
- The store, the cart and the invoice are a demonstration. No payment is processed and no order reaches a server.
- The historical content is educational. Each entry links to its source, but check the source before citing the site in academic work.
- Imagery and the site's music keep the rights of their original owners; the code's licence does not cover them. See the credits below.
- Map tiles and web fonts are loaded from third parties, so the site needs a connection and depends on their availability.

## 🧠 Technical Challenges & Solutions

1. **Choosing the problem**
   - **Challenge:** Before writing any code we spent a long time on what a tourist actually struggles with most. The project could have gone in several directions and we did not want to build a pretty catalogue nobody needed.
   - **Solution:** The research settled on a practical gap: most visitors do not know where a monument is, how to reach it, or which era it belongs to. That decision shaped the whole site — the timeline gives the era, the catalogue gives the object, the map gives the route, and the detail page ties the three together.

2. **Collecting the images**
   - **Challenge:** Gathering imagery for 136 entries took a very large amount of time. Each entry needed a picture that actually shows the monument or object, not something similar.
   - **Solution:** One image per entry, named after the entry's id, with the source file, author and licence for each one recorded in data/image-sources.json so the credit is never lost. Where a local file is missing, the page asks Wikimedia Commons for a picture at runtime instead of showing an empty frame.

3. Verifying the information
   - Challenge: A lot of the historical information could not be taken at face value — dates, locations and the movement of objects between museums are often repeated online without a source.
   - Solution: Each entry carries its discovery site, its current institution and a source link, and the detail text says when a fact is not explained by the source instead of filling the gap with a guess. Entries that could be checked carry a verification flag, so an unchecked entry is visible as unchecked.

4. A folder name that broke every image
   - Challenge: All 136 images were broken once the site was published, although they loaded locally.
   - Root cause: The folder was committed as Images/ while every page requests images/. Windows and macOS file systems ignore the difference; the Linux host serving the site does not.
   - Solution: Renamed the folder to images/ so the paths match on every host, and checked every internal link and every entry's image afterwards.

5. A fallback that returned the wrong picture
   - Challenge: Some entries showed photos that had nothing to do with them — a protest photo for a Predynastic site, a workshop photo for a citadel.
   - Root cause: The runtime fallback searches Wikimedia Commons by the entry's name. A loose search happily returns an unrelated file.
   - Solution: Replaced the wrong files with Commons images whose author and licence are recorded, and documented the looseness of the fallback so a runtime image is always checked rather than trusted.
   - Key Concepts Applied: content addressing by id, licence tracking per asset, defensive rendering when an asset is missing.

6. Photographs of people on a public page
   - Challenge: The team page pointed at photos of team members that were never meant to be public, and one catalogue image turned out to be a photo of a workshop full of identifiable people.
   - Solution: The team page now uses monument photography from the project's own image set, and the personal photos were removed from the repository entirely rather than just unlinked.

## 👨‍💻 Author

Built by the Egypt Beyond Borders team — Moaaz Mosaad, Saif EL-deen Mohamed, Mona Dawaba, Mona Nazim, Mawada Hussien and Ziad Hamdy — as a student project about Egypt's heritage, and because the history is easier to remember when you can see where it happened.

## 📄 Licence

The project code is shared for learning and reference. Text, imagery and audio keep the rights and licences of their original sources; the code's licence does not extend to them.

## 🖼️ Image and audio credits

- Each image's Commons file, author and licence is recorded in data/image-sources.json, and the short credit shown on the site comes from data/credits.json.
- The site player uses one track, assets/music/egyptian-war-song.mp3. It is a third-party recording included for demonstration and credited to its artist and rights holders; it is not covered by the licence for the project's code and should be replaced or licensed before any public or commercial use.
