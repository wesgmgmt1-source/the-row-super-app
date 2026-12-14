# The Row: Greek Life Super App

**Live site:** https://wesgmgmt1-source.github.io/the-row-super-app/

The Row puts Greek life at Millsaps in one place. Students can browse every chapter on campus, see upcoming events, find service locations on a map, log their service hours, and get to important resources without digging through different websites and group chats.

## Purpose

Greek life info is usually spread out across Instagram pages, GroupMe, and the college website. I wanted one site where a new student or a current member could check what's going on this week, see which chapters exist, and keep track of service hours for their chapter.

## Technologies Used

- **HTML5**: semantic structure (`nav`, `header`, `main`, `section`, `article`, `footer`)
- **CSS3**: custom styles in `css/style.css` with CSS variables and media queries for tablet and phone
- **Bootstrap 5.3**: grid, navbar, cards, accordion, forms, and buttons
- **JavaScript (ES6+)**: `fetch`, `async/await`, event listeners, event delegation, and `localStorage`
- **APIs and libraries**
  - [Open-Meteo](https://open-meteo.com/) for live Jackson, MS weather (no key needed)
  - [Nager.Date](https://date.nager.at/) for upcoming US holidays
  - [Leaflet](https://leafletjs.com/) + OpenStreetMap for the service locations map
  - [Chart.js](https://www.chartjs.org/) for the service hours chart
- **JSON data files** for chapters, events, and map locations
- **Git, GitHub, and GitHub Pages** for version control and hosting

## Project Structure

```
the-row-super-app/
├── index.html          Home: weather, coming up events, holidays
├── chapters.html       All chapters with search and council filter
├── events.html         Event cards with filters and saved events
├── service.html        Map, service sign-up, and hours tracker
├── resources.html      Accordion of helpful links
├── css/style.css       Custom styles and media queries
├── js/script.js        Shared code (weather, holidays, chapters, events)
├── js/map.js           Leaflet map (only runs on the service page)
├── js/charts.js        Hours tracker + Chart.js (only runs on the service page)
├── data/               chapters.json, events.json, locations.json
└── images/             Logo and chapter crest images (SVG)
```

## Features and How to Use Them

- **Home**: shows the current weather, the next 3 events, and the next few holidays so you can plan around days off.
- **Chapters**: type in the search box or pick a council from the dropdown to narrow down the 12 chapters.
- **Events**: click All, Social, Service, or Philanthropy to filter. Click **Save** on any event and use **My Saved** to see only those. Saved events stay saved after you refresh.
- **Service**: click a map pin to see what happens there, sign up for the next project, and log your hours with the form. The chart updates by month and you can delete an entry if you made a mistake.
- **Resources**: click a section to open it for campus, national council, safety, and wellness links.
- **Accessibility**: skip-to-content link, visible focus outlines, alt text on images, labeled form fields, `aria-live` messages for filter results, and color contrast checked on badges and buttons.
- **Responsive**: tested in Chrome device mode at desktop (1280px), tablet (768px), and phone (390px).

## Setup

1. Clone the repo
   ```
   git clone https://github.com/wesgmgmt1-source/the-row-super-app.git
   cd the-row-super-app
   ```
2. Open the folder in VS Code and run it with the **Live Server** extension (right click `index.html` > Open with Live Server).
   The pages load JSON with `fetch`, so opening the HTML file straight from your computer (`file://`) will not load the data. It needs a local server.
3. No API keys are needed.

## Deployment

The site is deployed with GitHub Pages:

1. Push the code to the `main` branch.
2. On GitHub go to **Settings > Pages**.
3. Under **Build and deployment**, pick **Deploy from a branch**, choose `main` and `/ (root)`, and save.
4. After a minute the site is live at `https://wesgmgmt1-source.github.io/the-row-super-app/`.

All file paths are relative (like `css/style.css` and `data/events.json`) so they work on GitHub Pages.

## Changes From Feedback

From my Unit 12 MVP and Unit 13 code review:

- [x] `showEvents()` used to rewrite the whole list with `innerHTML` every time a filter was clicked. Now the cards are rendered once and filters toggle the Bootstrap `d-none` class, so the Save button states stay the same.
- [x] Leaflet and Chart.js code is split into `js/map.js` and `js/charts.js`, and each one checks for its element (`#map`, `#hours-chart`) before running so `script.js` stays clean.
- [x] Replaced placeholder chapters, resources, and service content with real content.
- [x] Fixed the holiday list going empty in December by pulling this year and next year.
- [x] Improved the mobile layout with media queries and better accessibility (skip link, focus styles, ARIA labels).

## Future Improvements

- Let chapter officers log in and post their own events instead of editing `events.json`
- Store service hours in a real database so they sync across devices and chapters can see totals
- Add a calendar view and a way to export events to Google Calendar
- Add a dark mode toggle
- Add a chapter leaderboard for service hours during Greek Week

## Author

Wesley Grant, B.S. Data Science, Millsaps College