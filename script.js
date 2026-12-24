// ---------- Accounts ----------
const users = [
  { username: "dradamhakim", password: "adam1234", name: "Dr. Adam Hakim", role: "doctor" },
  { username: "drfarisdanial", password: "faris1234", name: "Dr. Faris Danial", role: "doctor" },
  {
    username: "syahmianiq",
    password: "syahmi1234",
    name: "Syahmi Aniq",
    role: "patient",
    id: "P001",
    illness: "Asthma",
  },
  {
    username: "ammarputra",
    password: "ammar1234",
    name: "Ammar Putra",
    role: "patient",
    id: "P002",
    illness: "Hypertension",
  },
  {
    username: "shahrilhakimi",
    password: "shahril1234",
    name: "Shahril Hakimi",
    role: "patient",
    id: "P003",
    illness: "Type 2 diabetes",
  },
  {
    username: "shafaqghamdan",
    password: "shafaq1234",
    name: "Shafaq Ghamdan",
    role: "patient",
    id: "P004",
    illness: "Migraine",
  },
];

const doctors = users.filter((user) => user.role === "doctor");
const patients = users.filter((user) => user.role === "patient");
const times = ["09:00", "10:30", "11:00", "14:00", "15:30"];

const menus = {
  patient: {
    overview: "Overview",
    appointments: "Appointments",
    booking: "Book an appointment",
    records: "Medical records",
    prescriptions: "Prescriptions",
    messages: "Messages",
    help: "Help centre",
    settings: "Settings",
  },
  doctor: {
    overview: "Dashboard",
    records: "Patient records",
    appointments: "Appointment history",
    booking: "Book an appointment",
    consult: "Video consultation",
    prescriptions: "Prescriptions",
    messages: "Messages",
    help: "Help centre",
    settings: "Settings",
  },
};

const icons = {
  overview: "⌂",
  appointments: "▦",
  booking: "＋",
  records: "▤",
  consult: "▣",
  prescriptions: "✚",
  messages: "▱",
  help: "ⓘ",
  settings: "⚙",
};

// ---------- Patient health details ----------
const health = {
  P001: {
    medicine: "Salbutamol inhaler",
    strength: "100 mcg",
    dosage: "2 puffs when needed",
    heart: 76,
    pressure: "116/76",
    temperature: "36.6",
  },
  P002: {
    medicine: "Amlodipine",
    strength: "5 mg",
    dosage: "1 tablet daily",
    heart: 78,
    pressure: "142/90",
    temperature: "36.7",
  },
  P003: {
    medicine: "Metformin",
    strength: "500 mg",
    dosage: "1 tablet twice daily with meals",
    heart: 80,
    pressure: "128/82",
    temperature: "36.5",
  },
  P004: {
    medicine: "Sumatriptan",
    strength: "50 mg",
    dosage: "1 tablet at onset of migraine",
    heart: 72,
    pressure: "118/78",
    temperature: "36.8",
  },
};

// ---------- Helpers ----------
const $ = (id) => document.getElementById(id);
const findUser = (username) => users.find((user) => user.username === username);
const initials = (name) =>
  name
    .replace("Dr. ", "")
    .split(" ")
    .map((word) => word[0])
    .join("");

function escapeHtml(text) {
  const element = document.createElement("div");
  element.textContent = text;
  return element.innerHTML;
}

function dateFromToday(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is blocked, so changes last only until the page reloads.
  }
}

let toastTimer;
function showToast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2600);
}

// ---------- State ----------
const seed = patients.map((patient, index) => ({
  id: index + 1,
  patient: patient.username,
  doctor: doctors[index % 2].username,
  date: dateFromToday(index),
  time: times[index],
  type: "Video consultation",
  status: "Upcoming",
}));

let appointments = load("hp-appointments", seed);
let currentUser = findUser(load("hp-session", null));
let currentPage = "overview";
let filter = "All";

const myAppointments = () =>
  appointments
    .filter((item) => item[currentUser.role] === currentUser.username)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

// ---------- Page templates ----------
let chatWith;

const doctorOf = (patient) => doctors[patients.indexOf(patient) % doctors.length];
const myPatients = () => (currentUser.role === "doctor" ? patients : [currentUser]);

const chatScripts = {
  P001: [
    "Doctor, my chest felt tight after jogging yesterday.",
    "Did your inhaler help, and how are you breathing now?",
    "It helped and I feel fine today.",
  ],
  P002: [
    "Good morning, doctor. I have been checking my blood pressure at home.",
    "Good. Please bring your readings to the next appointment.",
    "Sure, I will bring them.",
  ],
  P003: [
    "Doctor, should I fast before my next blood test?",
    "It depends on the test. I will confirm which one before your visit.",
    "Okay, thank you.",
  ],
  P004: [
    "I had another migraine two days ago.",
    "Sorry to hear that. Did you note what you were doing before it started?",
    "I slept very late the night before.",
  ],
};

const seedChats = patients.flatMap((patient) =>
  chatScripts[patient.id].map((text, index) => {
    const pair = [patient.username, doctorOf(patient).username];
    if (index % 2) pair.reverse();
    return { from: pair[0], to: pair[1], text, time: `09:${15 + index * 3}` };
  }),
);

let messages = load("hp-chats", seedChats);

const heading = (title, text, action = "") => `
  <div class="page-heading">
    <div>
      <h1>${title}</h1>
      <p class="subheading">${text}</p>
    </div>
    ${action}
  </div>`;

const panelHeading = (title, text, page) => `
  <div class="panel-heading">
    <div>
      <h2>${title}</h2>
      <p>${text}</p>
    </div>
    ${page ? `<button class="text-link" data-page="${page}">View all <span>→</span></button>` : ""}
  </div>`;

const bookButton = `<button class="primary-btn" data-page="booking">＋ Book an appointment</button>`;

const options = (list) =>
  list
    .map(
      (user) =>
        `<option value="${user.username}">${user.name}${user.id ? ` (${user.id})` : ""}</option>`,
    )
    .join("");

function appointmentRows(list) {
  if (!list.length) {
    return `<p class="list-panel">No appointments here. Use "Book an appointment" to add one.</p>`;
  }

  const isDoctor = currentUser.role === "doctor";

  return list
    .map((item) => {
      const other = findUser(isDoctor ? item.patient : item.doctor);
      const upcoming = item.status === "Upcoming";
      const date = new Date(`${item.date}T00:00`);

      return `
        <div class="appointment-row">
          <div class="date-tile ${upcoming ? "" : "muted-date"}">
            <strong>${date.getDate()}</strong>
            <span>${date.toLocaleString("en", { month: "short" }).toUpperCase()}</span>
          </div>
          <div class="row-main"><strong>${other.name}</strong><span>${item.type}</span></div>
          <div class="row-time">${item.time} <small>30 minutes</small></div>
          <span class="table-status ${upcoming ? "upcoming" : "completed"}">${item.status}</span>
          ${upcoming && item.type === "Video consultation" ? `<button class="primary-btn" data-call="${item.id}">Join call</button>` : ""}
          ${isDoctor && upcoming ? `<button class="secondary-btn" data-done="${item.id}">Mark completed</button>` : ""}
        </div>`;
    })
    .join("");
}

function recordRows(patient) {
  const diagnosis = `
    <div class="record-row">
      <div class="record-file pdf">DOC</div>
      <div class="row-main"><strong>${patient.illness}</strong><span>Diagnosis, ${doctorOf(patient).name}</span></div>
      <span class="record-tag">Verified</span>
      <button class="download-btn" data-download="${patient.username}" aria-label="Download record">↓</button>
    </div>`;

  return diagnosis;
}

const views = {
  overview() {
    const upcoming = myAppointments().filter((item) => item.status === "Upcoming");
    const isDoctor = currentUser.role === "doctor";
    const info = health[currentUser.id];

    const stat = (label, value, icon, colour) => `
      <article class="stat-card">
        <div class="stat-top"><span>${label}</span><span class="stat-icon ${colour}">${icon}</span></div>
        <div class="stat-number">${value}</div>
      </article>`;

    const vital = (icon, colour, label, value) => `
      <div class="vital-row">
        <div class="vital-icon ${colour}">${icon}</div>
        <div class="vital-copy"><strong>${label}</strong></div>
        <div class="vital-value">${value}</div>
      </div>`;

    const activity = myAppointments()
      .slice(-3)
      .map((item) => {
        const other = findUser(isDoctor ? item.patient : item.doctor);
        return `
          <div class="activity-item">
            <div class="activity-icon blue">▦</div>
            <div class="activity-copy"><strong>Appointment ${item.status.toLowerCase()}</strong><span>${other.name}</span></div>
            <time>${item.date}</time>
          </div>`;
      })
      .join("");

    return `
      ${heading(`Welcome, ${currentUser.name}`, isDoctor ? "Your patients and schedule." : `Patient ID ${currentUser.id}`, bookButton)}
      <div class="stats-grid">
        ${stat("Upcoming appointments", upcoming.length, "▦", "blue")}
        ${stat(isDoctor ? "Patients" : "Medical records", isDoctor ? patients.length : 1, "▤", "mint")}
        ${stat("Active prescriptions", myPatients().length, "✚", "purple")}
      </div>
      <div class="content-grid">
        <div class="left-column">
          <article class="panel">
            ${panelHeading("Upcoming appointments", "Your next consultations", "appointments")}
            ${appointmentRows(upcoming.slice(0, 2))}
          </article>
          <article class="panel activity-panel">
            ${panelHeading("Recent activity", "Your latest updates", "records")}
            <div class="activity-list">${activity}</div>
          </article>
        </div>
        <div class="right-column">
          ${
            info
              ? `<article class="panel health-panel">
                  ${panelHeading("Health summary", "Your latest vital signs")}
                  ${vital("♡", "heart", "Heart rate", `${info.heart} <small>bpm</small>`)}
                  ${vital("⌁", "pressure", "Blood pressure", `${info.pressure} <small>mmHg</small>`)}
                  ${vital("♨", "temp", "Body temperature", `${info.temperature} <small>°C</small>`)}
                </article>`
              : ""
          }
          <article class="tip-card">
            <div class="tip-spark">✦</div>
            <div class="tip-label">WELLNESS TIP</div>
            <h3>Small steps make a big difference.</h3>
            <p>Stay hydrated and aim for 7–9 hours of sleep each night.</p>
            <span class="tip-decoration">✳</span>
          </article>
        </div>
      </div>`;
  },

  records() {
    const isDoctor = currentUser.role === "doctor";
    const cards = myPatients()
      .map(
        (patient) => `
          <article class="panel table-panel record-card" data-search="${`${patient.name} ${patient.id} ${patient.illness}`.toLowerCase()}">
            ${panelHeading(patient.name, `Patient ID ${patient.id}`)}
            <div class="record-list">${recordRows(patient)}</div>
          </article>`,
      )
      .join("");

    return `
      ${heading(isDoctor ? "Patient records" : "Medical records", "Medical history and documents.")}
      <input class="search-box" id="search" placeholder="Filter records" aria-label="Filter records">
      ${cards}`;
  },

  appointments() {
    const list = myAppointments().filter((item) => filter === "All" || item.status === filter);
    const chips = ["All", "Upcoming", "Completed"]
      .map(
        (name) =>
          `<button class="filter-chip ${name === filter ? "selected" : ""}" data-filter="${name}">${name}</button>`,
      )
      .join("");

    return `
      ${heading("Appointment history", "Upcoming and past consultations.", bookButton)}
      <div class="filter-row">${chips}</div>
      <article class="panel table-panel">${appointmentRows(list)}</article>`;
  },

  booking() {
    const isDoctor = currentUser.role === "doctor";
    const choice = (value, icon, text, checked) => `
      <label class="choice-card ${checked ? "selected-choice" : ""}">
        <input type="radio" name="type" value="${value}" ${checked ? "checked" : ""}>
        <span class="choice-icon">${icon}</span>
        <span><strong>${value}</strong><small>${text}</small></span>
        <span class="radio-mark"></span>
      </label>`;

    return `
      ${heading("Book an appointment", "Choose a consultation and a suitable time.")}
      <div class="booking-layout">
        <form class="panel booking-form" id="bookingForm">
          <h2>Choose your consultation</h2>
          ${choice("Video consultation", "▣", "Meet from anywhere", true)}
          ${choice("In-clinic visit", "✚", "Visit a HealthPulse partner clinic", false)}
          <label class="full-label">${isDoctor ? "Patient" : "Doctor"}
            <select name="person">${options(isDoctor ? patients : doctors)}</select>
          </label>
          <label class="full-label">Specialty
            <select name="specialty">
              <option>General Practice</option>
              <option>Dermatology</option>
              <option>Cardiology</option>
              <option>Paediatrics</option>
            </select>
          </label>
          <label class="full-label">Date
            <input type="date" name="date" min="${dateFromToday(0)}" value="${dateFromToday(1)}" required>
          </label>
          <label class="full-label">Time
            <select name="time">${times.map((time) => `<option>${time}</option>`).join("")}</select>
          </label>
          <button class="primary-btn" type="submit">Confirm booking</button>
        </form>
        <aside class="booking-aside">
          <div class="booking-aside-icon">♡</div>
          <h3>Care that fits your life.</h3>
          <div class="aside-feature">✓ Flexible appointment times</div>
          <div class="aside-feature">✓ Convenient online consultations</div>
        </aside>
      </div>`;
  },

  consult() {
    const list = myAppointments().filter(
      (item) => item.status === "Upcoming" && item.type === "Video consultation",
    );

    return `
      ${heading("Video consultation", "Join a call with your patient.")}
      <article class="panel table-panel">${appointmentRows(list)}</article>`;
  },

  prescriptions() {
    const cards = myPatients()
      .map((patient) => {
        const info = health[patient.id];
        const detail = (label, value) =>
          `<div class="rx-detail"><span>${label}</span><strong>${value}</strong></div>`;

        return `
          <article class="panel prescription-card">
            <div class="rx-top"><span class="rx-symbol">℞</span><span class="table-status ongoing">Ongoing</span></div>
            <h3>${info.medicine}</h3>
            <p>${info.strength}</p>
            <div class="rx-divider"></div>
            ${detail("Patient", patient.name)}
            ${detail("Dosage", info.dosage)}
            ${detail("Prescribed by", doctorOf(patient).name)}
            <button class="secondary-btn full-width" data-rx="${patient.username}">View prescription</button>
          </article>`;
      })
      .join("");

    return `${heading("Prescriptions", "Current medications and instructions.")}<div class="prescription-grid">${cards}</div>`;
  },

  messages() {
    const contacts = currentUser.role === "doctor" ? patients : doctors;
    if (!contacts.some((user) => user.username === chatWith)) {
      const hasChat = (user) =>
        messages.some(
          (m) =>
            [m.from, m.to].includes(user.username) && [m.from, m.to].includes(currentUser.username),
        );
      chatWith = (contacts.find(hasChat) ?? contacts[0]).username;
    }
    const other = findUser(chatWith);

    const list = contacts
      .map(
        (user) => `
          <button class="conversation ${user === other ? "active-conversation" : ""}" data-chat="${user.username}">
            <div class="doctor-avatar mini-doctor">${initials(user.name)}</div>
            <div><strong>${user.name}</strong></div>
          </button>`,
      )
      .join("");

    const thread = messages
      .filter(
        (m) => [m.from, m.to].includes(currentUser.username) && [m.from, m.to].includes(chatWith),
      )
      .map(
        (m) => `
          <div class="message ${m.from === currentUser.username ? "sent" : "received"}">
            <p>${escapeHtml(m.text)}</p>
            <time>${m.time}</time>
          </div>`,
      )
      .join("");

    return `
      ${heading("Messages", "Your conversations.")}
      <article class="panel messages-panel">
        <div class="conversation-list">
          <div class="conversation-title">CONVERSATIONS <span>${contacts.length}</span></div>
          ${list}
        </div>
        <div class="chat-area">
          <div class="chat-header">
            <div class="doctor-avatar mini-doctor">${initials(other.name)}</div>
            <div><strong>${other.name}</strong></div>
          </div>
          <div class="chat-body">${thread || "<p>No messages yet.</p>"}</div>
          <form class="chat-compose" id="chatForm">
            <input name="text" placeholder="Write a message..." aria-label="Message" required>
            <button type="submit" aria-label="Send">➤</button>
          </form>
        </div>
      </article>`;
  },

  help() {
    const tile = (icon, title, text) => `
      <article class="panel help-tile"><span>${icon}</span><h3>${title}</h3><p>${text}</p></article>`;

    return `
      ${heading("Help centre", "Find answers and learn how to use HealthPulse.")}
      <div class="help-grid">
        ${tile("▣", "Appointments", "Book from the booking page and join video calls from your appointments.")}
        ${tile("▤", "Medical records", "View, filter and download records.")}
        ${tile("♧", "Account and privacy", "Check your account details in Settings. Log out on shared devices.")}
      </div>`;
  },

  settings() {
    return `
      ${heading("Settings", "Your account.")}
      <article class="panel settings-panel">
        <p>Name: <strong>${currentUser.name}</strong></p>
        <p>Username: <strong>${currentUser.username}</strong></p>
        <p>Account type: <strong>${currentUser.role}</strong></p>
      </article>`;
  },
};

// ---------- Rendering ----------
function render() {
  $("loginScreen").hidden = Boolean(currentUser);
  $("appShell").hidden = !currentUser;
  if (!currentUser) return;

  const menu = menus[currentUser.role];

  document.querySelectorAll("[data-user]").forEach((element) => {
    const values = {
      name: currentUser.name,
      initials: initials(currentUser.name),
      role: currentUser.role === "doctor" ? "Doctor account" : "Patient account",
    };
    element.textContent = values[element.dataset.user];
  });

  $("nav").innerHTML = Object.entries(menu)
    .map(
      ([page, label]) =>
        `<button class="nav-item ${page === currentPage ? "active" : ""}" data-page="${page}"><span class="nav-icon">${icons[page]}</span> ${label}</button>`,
    )
    .join("");

  $("breadcrumbTitle").textContent = menu[currentPage];
  $("content").innerHTML = views[currentPage]();
}

// ---------- Login and logout ----------
$("loginForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const username = $("username").value.trim().toLowerCase();
  const password = $("password").value;
  const user = findUser(username);

  if (!username || !password) {
    $("loginError").textContent = "Enter both your username and password.";
    return;
  }

  if (!user || user.password !== password) {
    $("loginError").textContent = "Wrong username or password. Please try again.";
    $("password").value = "";
    $("password").focus();
    return;
  }

  currentUser = user;
  currentPage = "overview";
  filter = "All";
  save("hp-session", user.username);
  event.target.reset();
  $("password").type = "password";
  $("loginError").textContent = "";
  render();
});

$("showPassword").addEventListener("change", (event) => {
  $("password").type = event.target.checked ? "text" : "password";
});

$("logoutBtn").addEventListener("click", () => {
  closeCall();
  currentUser = undefined;
  save("hp-session", null);
  render();
});

// ---------- Actions inside the app ----------
$("appShell").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const { page, filter: chosenFilter, call, done } = button.dataset;

  if (page) currentPage = page;
  if (chosenFilter) filter = chosenFilter;

  if (done) {
    appointments.find((item) => item.id === Number(done)).status = "Completed";
    save("hp-appointments", appointments);
    showToast("Appointment marked as completed.");
  }

  if (call) openCall(appointments.find((item) => item.id === Number(call)));
  if (page || chosenFilter || done) render();
});

$("content").addEventListener("input", (event) => {
  if (event.target.id !== "search") return;

  const query = event.target.value.trim().toLowerCase();
  document.querySelectorAll(".record-card").forEach((card) => {
    card.hidden = !card.dataset.search.includes(query);
  });
});

$("content").addEventListener("submit", (event) => {
  event.preventDefault();

  if (event.target.id === "chatForm") {
    const text = event.target.elements.text.value.trim();
    if (!text) return;

    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    messages.push({ from: currentUser.username, to: chatWith, text, time });
    save("hp-chats", messages);
    render();
    return;
  }

  const { person, type, date, time } = Object.fromEntries(new FormData(event.target));
  const isDoctor = currentUser.role === "doctor";
  const doctor = isDoctor ? currentUser.username : person;
  const patient = isDoctor ? person : currentUser.username;

  const isTaken = appointments.some(
    (item) =>
      item.status === "Upcoming" &&
      item.date === date &&
      item.time === time &&
      (item.doctor === doctor || item.patient === patient),
  );

  if (isTaken) {
    showToast("That time is already booked. Choose another.");
    return;
  }

  appointments.push({
    id: Date.now(),
    patient,
    doctor,
    date: escapeHtml(date),
    time,
    type,
    status: "Upcoming",
  });
  save("hp-appointments", appointments);
  currentPage = "appointments";
  filter = "All";
  render();
  showToast("Appointment booked.");
});

// ---------- Video call ----------
let callInterval;

function openCall(appointment) {
  const isDoctor = currentUser.role === "doctor";
  const other = findUser(isDoctor ? appointment.patient : appointment.doctor);
  let seconds = 0;

  $("callName").textContent = other.name;
  $("callRole").textContent = isDoctor ? `Patient ${other.id}` : "Doctor";
  $("callDuration").textContent = "00:00";
  $("callModal").classList.add("show");

  clearInterval(callInterval);
  callInterval = setInterval(() => {
    seconds++;
    const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
    $("callDuration").textContent = `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
  }, 1000);
}

function setToggle(id, isOff, label) {
  $(id).classList.toggle("off", isOff);
  $(id).querySelector("small").textContent = label;
}

function closeCall() {
  $("callModal").classList.remove("show");
  clearInterval(callInterval);
  setToggle("micBtn", false, "Mute");
  setToggle("cameraBtn", false, "Camera");
}

$("micBtn").addEventListener("click", () => {
  const isOff = !$("micBtn").classList.contains("off");
  setToggle("micBtn", isOff, isOff ? "Unmute" : "Mute");
});

$("cameraBtn").addEventListener("click", () => {
  const isOff = !$("cameraBtn").classList.contains("off");
  setToggle("cameraBtn", isOff, isOff ? "Camera off" : "Camera");
});

$("closeCall").addEventListener("click", closeCall);
$("endCall").addEventListener("click", closeCall);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeCall();
});

// ---------- Messages, records, prescriptions and notifications ----------
$("appShell").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const { chat, download, rx } = button.dataset;

  if (chat) {
    chatWith = chat;
    render();
  }

  if (rx) {
    const info = health[findUser(rx).id];
    showToast(`${info.medicine} ${info.strength}: ${info.dosage}.`);
  }

  if (download) {
    const patient = findUser(download);
    const text = `HealthPulse medical record\n${patient.name} (${patient.id})\nDiagnosis: ${patient.illness}\n`;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    link.download = `${patient.id}-record.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
  }
});

$("content").addEventListener("change", (event) => {
  const input = event.target;

  if (input.name === "type") {
    document.querySelectorAll(".choice-card").forEach((card) => {
      card.classList.toggle("selected-choice", card.contains(input));
    });
  }
});

$("notifyBtn").addEventListener("click", () => {
  const count = myAppointments().filter((item) => item.status === "Upcoming").length;
  showToast(`You have ${count} upcoming appointment(s).`);
});

$("callSettingsBtn").addEventListener("click", () => {
  showToast("Choose your camera and microphone in your browser settings.");
});

render();
