# Immigration Statistics Dashboard
Repo link (GitHub): https://github.com/christodollars1-beep/WebDev-Final-project

Live site (github.io): https://christodollars1-beep.github.io/WebDev-Final-project/

A two-page web app that displays immigration statistics from the openimmigration.us open data API. It is built with HTML, Bootstrap 5, Bootstrap Icons, Chart.js and vanilla JavaScript.

## Pages
1. Overview (index.html, overview.js): summary cards for all cases, such as total cases, pending cases, and asylum outcomes. A doughnut chart compares asylum grants with denials.
2. Yearly Trends (trends.html, trends.js): a line chart and a table of filings, grants, and denials by year. A search box filters both the table and the chart. The latest year is labelled as a partial year.

## Features
- Fetches data from two REST API endpoints with `fetch()`.
- Renders the data dynamically with vanilla JavaScript.
- Shows charts with Chart.js (overview doughnut chart, trends line chart). The doughnut tooltip shows each count and its percentage.
- Filters and searches the yearly data by year. The table, chart and result count update together.
- Uses a responsive Bootstrap layout (cards, a responsive table and a collapsible navbar) that works on phones, tablets and desktops.
- Navigates between pages with the navbar. The current page is highlighted.
- Custom deep teal theme, with icons on each stat card and bold numbers.
- Shows where the data came from and when it was last updated.
- Read-aloud button on each page. It reads the whole page, including every row of the trends table, using the browser's built-in speech feature.
- Shows a loading spinner while data loads.
- Handles errors gracefully: a red alert for failed requests, a blue message when no year matches, and a fallback message if the chart library fails to load.
- Skips metadata fields using HIDDEN_KEYS.

## How to Use
1. Open the live site's index.html page (https://christodollars1-beep.github.io/WebDev-Final-project/).
2. Use the navbar to switch between Overview and Yearly Trends.
3. On the Yearly Trends page, type a year in the search box to filter the table and chart. The result count shows how many years match. Clear the box to show all years.
4. Press "Read aloud" to hear the whole page, including the table on Yearly Trends. Press it again to stop. The button is disabled in browsers that do not support speech.

## API
- Endpoint 1: https://www.openimmigration.us/data/stats.json
  (overall statistics, used by overview.js)
- Endpoint 2: https://www.openimmigration.us/data/yearly-trends.json
  (yearly data, used by trends.js)
- Both endpoints are public. No API key or authentication is required.

## Third-Party Tools
- Bootstrap 5.3.3 (CSS framework), loaded from cdn.jsdelivr.net
- Bootstrap Icons 1.11.3 (icons), loaded from cdn.jsdelivr.net
- Chart.js 4.4.1 (charts), loaded from cdn.jsdelivr.net
- Data source: DOJ EOIR FOIA case data, via openimmigration.us

## Files
- index.html, overview.js: overview page
- trends.html, trends.js: yearly trends page
- README.md: this documentation

## Testing Checklist
- Both pages load data from the live API with no console errors.
- Overview shows the spinner first, then the stat cards with icons, the data snapshot line and the asylum chart.
- Yearly Trends shows the chart and table, oldest year first. The 2026 row and point read "2026 (Partial Year)."
- Typing 2023 filters the table and chart. Typing a year that does not exist (such as 1800) shows the blue message and an empty chart. Clearing the box restores all rows.
- Read aloud speaks the whole page on both pages (the table rows on Yearly Trends) and the button can stop it.
- Layout is checked at phone width (about 375px) with no horizontal scrolling.
- Failed requests show the red alert. Turning off the network or blocking the API URL in browser dev tools tests this.

## How to Handle Errors
1. If a request fails, the page shows a red Bootstrap alert and hides the chart.
2. If the Chart.js library cannot load, the table or cards still display, and a short message replaces the chart.
3. When no year matches, the table shows a blue "No years match that search." message.

## Next Steps
- Add column sorting to the trends table.
