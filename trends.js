const API_URL = "https://www.openimmigration.us/data/yearly-trends.json";

// The latest year in the dataset only covers part of the year.
const PARTIAL_YEAR = 2026;

// Chart colours: deep teal for filed, sage teal for grants, coral for denials.
const TEAL = "#0F4C5C";
const SAGE = "#6FA08F";
const CORAL = "#D9735B";

const trendsTableBody = document.getElementById("trendsTableBody");
const yearSearch = document.getElementById("yearSearch");
const resultCount = document.getElementById("resultCount");
const chartCanvas = document.getElementById("trendsChart");
const chartMessage = document.getElementById("chartMessage");
const chartNote = document.getElementById("chartNote");
const readAloudButton = document.getElementById("readAloud");
const readAloudLabel = document.getElementById("readAloudLabel");

let records = [];
let trendsChart = null;

// Escapes text before it is placed into innerHTML.
function escapeHTML(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Shows the partial-year label on the latest year.
function labelFor(year) {
  return Number(year) === PARTIAL_YEAR ? `${year} (Partial Year)` : String(year);
}

function renderRows(list) {
  trendsTableBody.innerHTML = "";

  if (list.length === 0) {
    trendsTableBody.innerHTML = `
      <tr>
        <td colspan="4">
          <div class="alert alert-info">No years match that search.</div>
        </td>
      </tr>
    `;
    return;
  }

  list.forEach((record) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${escapeHTML(labelFor(record.year))}</td>
      <td class="text-end">${Number(record.filed).toLocaleString()}</td>
      <td class="text-end">${Number(record.grants).toLocaleString()}</td>
      <td class="text-end">${Number(record.denials).toLocaleString()}</td>`;
    trendsTableBody.appendChild(row);
  });
}

// Creates the empty line chart once. Data is added later by updateChart().
function createChart() {
  if (!chartCanvas) return;

  if (typeof Chart === "undefined") {
    chartCanvas.classList.add("d-none");
    chartMessage.textContent = "The chart could not be loaded, but the table below still works.";
    return;
  }

  const series = [
    { label: "Filed", color: TEAL },
    { label: "Grants", color: SAGE },
    { label: "Denials", color: CORAL }
  ];

  trendsChart = new Chart(chartCanvas, {
    type: "line",
    data: {
      labels: [],
      datasets: series.map((s) => ({
        label: s.label,
        data: [],
        borderColor: s.color,
        backgroundColor: s.color,
        tension: 0.2,
        pointRadius: 2
      }))
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { callback: (value) => Number(value).toLocaleString() }
        }
      }
    }
  });
}

// Redraws the chart so it shows only the years in the list.
function updateChart(list) {
  if (!trendsChart) return;

  trendsChart.data.labels = list.map((record) => labelFor(record.year));
  trendsChart.data.datasets[0].data = list.map((record) => Number(record.filed));
  trendsChart.data.datasets[1].data = list.map((record) => Number(record.grants));
  trendsChart.data.datasets[2].data = list.map((record) => Number(record.denials));
  trendsChart.update();
}

// Applies the search term to the table, the chart and the result count.
function applyFilter() {
  const term = yearSearch.value.trim();
  const matches = records.filter((record) => String(record.year).includes(term));

  renderRows(matches);
  updateChart(matches);
  resultCount.textContent = `Showing ${matches.length} of ${records.length} years`;
}

// Chooses a Nigerian English voice if the browser has one, otherwise a female English voice.
// Browsers cannot choose a voice by age, so the speaker's age cannot be set in code.
let preferredVoice = null;

function choosePreferredVoice() {
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const nigerian = voices.filter((v) => /^en[-_]NG/i.test(v.lang));
  const femaleHints = /female|ezinne|woman|zira|aria|jenny|samantha/i;
  return nigerian.find((v) => /ezinne/i.test(v.name))
    || nigerian.find((v) => femaleHints.test(v.name))
    || nigerian[0]
    || voices.find((v) => /^en/i.test(v.lang) && femaleHints.test(v.name))
    || voices.find((v) => /^en/i.test(v.lang))
    || null;
}

// Reads the page title and intro aloud. The button toggles between starting and stopping.
function setupReadAloud(button, label, getText) {
  if (!button) return;

  if (!("speechSynthesis" in window)) {
    button.disabled = true;
    button.title = "Read aloud is not supported in this browser.";
    return;
  }

  preferredVoice = choosePreferredVoice();
  window.speechSynthesis.onvoiceschanged = () => {
    preferredVoice = choosePreferredVoice();
  };

  button.addEventListener("click", () => {
    try {
      const synth = window.speechSynthesis;
      if (synth.speaking) {
        synth.cancel();
        label.textContent = "Read aloud";
        return;
      }
      const utterance = new SpeechSynthesisUtterance(getText());
      if (preferredVoice) {
        utterance.voice = preferredVoice;
        utterance.lang = preferredVoice.lang;
      } else {
        utterance.lang = "en-NG";
      }
      utterance.rate = 0.95;
      utterance.pitch = 1;
      utterance.onend = () => { label.textContent = "Read aloud"; };
      utterance.onerror = () => { label.textContent = "Read aloud"; };
      label.textContent = "Stop reading";
      synth.speak(utterance);
    } catch (error) {
      label.textContent = "Read aloud";
      console.error("Read aloud failed:", error);
    }
  });
}

yearSearch.addEventListener("input", applyFilter);

async function loadTrends() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("Unexpected data format");
    }

    // Sort by year so the table and chart always run oldest to newest.
    records = data.slice().sort((a, b) => Number(a.year) - Number(b.year));
    applyFilter();
  } catch (error) {
    trendsTableBody.innerHTML = `
      <tr>
        <td colspan="4">
          <div class="alert alert-danger">Sorry, the statistics could not be loaded. Please try again later.</div>
        </td>
      </tr>`;
    resultCount.textContent = "";
    console.error("Something went wrong:", error);
  }
}

createChart();

setupReadAloud(readAloudButton, readAloudLabel, () => {
  // Reads every heading and paragraph, then each row of the trends table.
  const text = Array.from(document.querySelectorAll(".container h1, .container h2, .container p"))
    .map((el) => el.textContent.replace(/\s+/g, " ").trim());
  const rows = Array.from(document.querySelectorAll("#trendsTableBody tr"))
    .map((row) => row.textContent.replace(/\s+/g, " ").trim());
  return [...text, ...rows].filter(Boolean).join(". ");
});

loadTrends();
