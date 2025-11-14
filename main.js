let schedule = [];
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
let isListView = true;

async function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const msg = document.getElementById("loginMsg");

  const res = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });

  const data = await res.json();

  if (!data.success) {
    msg.textContent = "Invalid login";
    return;
  }

  schedule = data.schedule;
  document.getElementById("pilotName").textContent = data.name;

  document.getElementById("loginBox").style.display = "none";
  document.getElementById("dashboard").style.display = "block";

  if (data.isAdmin) {
    document.getElementById("adminPanel").style.display = "block";
  }

  showListView();
  showCalendar();
  document.getElementById("calendarContainer").style.display = "block";
  document.getElementById("settingsCog").style.display = "block";
}

function showListView() {
  const list = document.getElementById("flightList");
  list.innerHTML = "";

  schedule.forEach(f => {
    const div = document.createElement("div");
    div.className = "flight-card";
    div.innerHTML = `
      <strong>${f.flight}</strong>
      <p>${f.date}</p>
      <p>${f.dep} → ${f.arr}</p>
    `;
    list.appendChild(div);
  });
}

function showCalendar() {
  const grid = document.getElementById("calendarGrid");
  grid.innerHTML = "";

  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  document.getElementById("monthTitle").textContent = 
      `${monthNames[currentMonth]} ${currentYear}`;

  const days = new Date(currentYear, currentMonth + 1, 0).getDate();

  for (let d = 1; d <= days; d++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.textContent = d;

    schedule.forEach(f => {
      const date = new Date(f.date);
      if (
        date.getFullYear() === currentYear &&
        date.getMonth() === currentMonth &&
        date.getDate() === d
      ) {
        const tag = document.createElement("div");
        tag.className = "flight-tag";
        tag.textContent = f.flight;
        tag.onclick = () => openPopup(f);
        cell.appendChild(tag);
      }
    });

    grid.appendChild(cell);
  }
}

function prevMonth() {
  currentMonth--;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  }
  showCalendar();
}

function nextMonth() {
  currentMonth++;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }
  showCalendar();
}

function openPopup(f) {
  document.getElementById("popupFlight").textContent = f.flight;
  document.getElementById("popupDate").textContent = "Date: " + f.date;
  document.getElementById("popupRoute").textContent = f.dep + " → " + f.arr;
  document.getElementById("flightPopup").style.display = "flex";
}

function closePopup() {
  document.getElementById("flightPopup").style.display = "none";
}

function openSimBrief() {
  window.open("https://dispatch.simbrief.com/home");
}

function toggleView() {
  isListView = !isListView;

  document.getElementById("calendarContainer").style.display = 
    isListView ? "block" : "none";

  document.getElementById("calendarView").style.display = 
    isListView ? "none" : "block";
}

async function savePilot() {
  const id = document.getElementById("pilotId").value.trim();
  const name = document.getElementById("pilotNameInput").value.trim();
  const password = document.getElementById("pilotPassword").value.trim();
  const scheduleJson = document.getElementById("pilotSchedule").value.trim();
  const msg = document.getElementById("adminMsg");

  let sched = [];
  try {
    sched = JSON.parse(scheduleJson || "[]");
  } catch {
    msg.textContent = "Invalid schedule JSON";
    return;
  }

  const res = await fetch("/api/pilot", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      adminKey: "jetstarAdmin123",
      id, name, password, schedule: sched
    })
  });

  const data = await res.json();
  msg.textContent = data.success ? "Saved!" : "Error";
}
