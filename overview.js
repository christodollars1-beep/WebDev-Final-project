const API_URL = "https://www.openimmigration.us/data/stats.json";

const STAT_LABEL = {
   "totalCases": "Total Individuals Tracked",
   "pendingCases": "People Awaiting Decisions",
   "completedProceedings": "Resolved Legal Journeys",
   "totalProceedings": "Total Sessions Conducted",
   "asylumGranted": "Safe Havens Awarded",
   "asylumDenied": "Protection Requests Refused",
   "removalOrders": "Compelled Removals",
   "voluntaryDeparture": "Self-Elected Departures",
   "adminClosure": "Indefinitely Suspended",
   "inAbsentia": "Unattended Hearings",
   "representationRate": "Legal Representation Access",
   "totalJudges": "Adjudicating Officials",
   "totalCourts": "Justice Centers",
   "totalNationalities": "Global Diversity Count",
   "completedCases": "Closed Files"
};

// Bootstrap Icons class for each stat. Any stat not listed gets the default icon.
const STAT_ICON = {
  "totalCases": "bi-folder-fill",
  "pendingCases": "bi-hourglass-split",
  "completedProceedings": "bi-check2-square",
  "totalProceedings": "bi-calendar-event",
  "asylumGranted": "bi-check-circle-fill",
  "asylumDenied": "bi-x-circle-fill",
  "removalOrders": "bi-box-arrow-right",
  "voluntaryDeparture": "bi-door-open",
  "adminClosure": "bi-pause-circle",
  "inAbsentia": "bi-person-x",
  "representationRate": "bi-percent",
  "totalJudges": "bi-scale",
  "totalCourts": "bi-bank",
  "totalNationalities": "bi-globe2",
  "completedCases": "bi-archive"
};
const DEFAULT_ICON = "bi-info-circle";

const HIDDEN_KEYS = ["dataSource", "lastUpdated", "generatedAt"];

// Chart colours: sage teal for grants, terracotta coral for denials.
const SAGE = "#6FA08F";
const CORAL = "#D9735B";

const statsContainer = document.getElementById("statsContainer");
const chartCard = document.getElementById("outcomeChartCard");
const outcomeCanvas = document.getElementById("outcomeChart");
const chartMessage = document.getElementById("outcomeChartMessage");
const snapshotDate = document.getElementById("snapshotDate");
const readAloudButton = document.getElementById("readAloud");
const readAloudLabel = document.getElementById("readAloudLabel");

// Escapes text before it is placed into innerHTML.
function escapeHTML(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Formats one stat value for display.
function formatValue(key, value) {
  if (key === "representationRate") {
    return Number(value).toFixed(1) + "%";
  }
  if (typeof value === "number") {
    return value.toLocaleString();
  }
  return escapeHTML(value);
}

// Shows where the numbers came from and how current they are.
function renderSnapshot(stats) {
  if (!snapshotDate) return;
  const parts = [];
  if (stats.dataSource) parts.push(stats.dataSource);
  if (stats.lastUpdated) parts.push("Last updated " + stats.lastUpdated);
  snapshotDate.textContent = parts.join(" · ");
}

function renderCards(stats) {
  statsContainer.innerHTML = Object.entries(stats)
    .filter(([key]) => !HIDDEN_KEYS.includes(key))
    .map(([key, value]) => `
      <div class="col-md-4 mb-3">
        <div class="card stat-card p-3 h-100">
          <h5><i class="bi ${STAT_ICON[key] || DEFAULT_ICON} me-2" aria-hidden="true"></i>${escapeHTML(STAT_LABEL[key] || key)}</h5>
          <p class="stat-value mb-0">${formatValue(key, value)}</p>
        </div>
      </div>`)
    .join("");
}

// Draws a doughnut chart of asylum grants versus denials.
function renderOutcomeChart(stats) {
  if (!outcomeCanvas) return;

  if (typeof Chart === "undefined") {
    outcomeCanvas.classList.add("d-none");
    chartMessage.textContent = "The chart could not be loaded, but the statistics above are still shown.";
    return;
  }

  const granted = Number(stats.asylumGranted);
  const denied = Number(stats.asylumDenied);
  if (!Number.isFinite(granted) || !Number.isFinite(denied)) {
    outcomeCanvas.classList.add("d-none");
    chartMessage.textContent = "Outcome data is not available for this chart.";
    return;
  }

  new Chart(outcomeCanvas, {
    type: "doughnut",
    data: {
      labels: [STAT_LABEL.asylumGranted, STAT_LABEL.asylumDenied],
      datasets: [{
        data: [granted, denied],
        backgroundColor: [SAGE, CORAL]
      }]
    },
    options: {
      plugins: {
        legend: { position: "bottom" },
        tooltip: {
          callbacks: {
            // Shows the count and the percentage of the total for each slice.
            label: (ctx) => {
              const total = ctx.dataset.data.reduce((sum, n) => sum + n, 0);
              const percent = total ? ((ctx.parsed / total) * 100).toFixed(1) : "0.0";
              return `${ctx.label}: ${ctx.parsed.toLocaleString()} (${percent}%)`;
            }
          }
        }
      }
    }
  });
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

async function loadStats() {
  if (!statsContainer) {
    console.warn("Element with id 'statsContainer' was not found.");
    return;
  }

  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error("HTTP error " + response.status);
    }
    const stats = await response.json();

    renderSnapshot(stats);
    renderCards(stats);
    renderOutcomeChart(stats);
  } catch (error) {
    statsContainer.innerHTML = `
      <div class="col-12">
        <div class="alert alert-danger">Sorry, the statistics could not be loaded. Please try again later.</div>
      </div>`;
    if (snapshotDate) snapshotDate.textContent = "";
    if (chartCard) {
      chartCard.classList.add("d-none");
    }
    console.error("Something went wrong:", error);
  }
}

setupReadAloud(readAloudButton, readAloudLabel, () => {
  // Reads every heading and paragraph in the main content, in page order.
  return Array.from(document.querySelectorAll(".container h1, .container h2, .container h5, .container p"))
    .map((el) => el.textContent.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join(". ");
});

loadStats();
