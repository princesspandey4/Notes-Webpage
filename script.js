const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const addBtn = document.getElementById("addNote");
const notesDiv = document.getElementById("notes");
const searchInput = document.getElementById("search");
const clearSearch = document.getElementById("clearSearch");
const counter = document.getElementById("counter");
const darkToggle = document.getElementById("darkToggle");
const limitError = document.getElementById("limitError");
const clearAllBtn = document.getElementById("clearAll");

const LIMIT = 1500;

let notes = JSON.parse(localStorage.getItem("notes")) || [];
let editId = null;
let deletedNote = null;
let undoTimer = null;

/* CHARACTER COUNTER */
contentInput.addEventListener("input", () => {
  const len = contentInput.value.length;
  counter.textContent = `${len} / ${LIMIT}`;
  limitError.style.display = len === LIMIT ? "block" : "none";
});

/* DARK MODE */
darkToggle.onclick = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("dark", document.body.classList.contains("dark"));
};
if (localStorage.getItem("dark") === "true") {
  document.body.classList.add("dark");
}

/* ADD / EDIT NOTE */
addBtn.onclick = () => {
  if (!titleInput.value && !contentInput.value) return;

  if (editId) {
    notes = notes.map(n =>
      n.id === editId
        ? { ...n, title: titleInput.value, content: contentInput.value }
        : n
    );
    editId = null;
  } else {
    notes.push({
      id: Date.now(),
      title: titleInput.value,
      content: contentInput.value,
      pinned: false,
      date: new Date().toLocaleString(),
      expanded: false
    });
  }

  titleInput.value = "";
  contentInput.value = "";
  counter.textContent = `0 / ${LIMIT}`;
  limitError.style.display = "none";

  saveNotes();
};

/* SAVE */
function saveNotes() {
  localStorage.setItem("notes", JSON.stringify(notes));
  renderNotes();
  toggleClearAll(); // ✅ added
}

/* RENDER */
function renderNotes() {
  notesDiv.innerHTML = "";
  document.getElementById("emptyState").style.display = "none";

  let filtered = notes.filter(n =>
    n.title.toLowerCase().includes(searchInput.value.toLowerCase()) ||
    n.content.toLowerCase().includes(searchInput.value.toLowerCase())
  );

  if (filtered.length === 0) {
    document.getElementById("emptyState").style.display = "block";
    return;
  }

  const pinned = filtered.filter(n => n.pinned);
  const others = filtered.filter(n => !n.pinned);

  if (pinned.length) {
    notesDiv.innerHTML += "<h4>📌 Pinned</h4>";
    pinned.forEach(renderNote);
  }

  if (others.length) {
    notesDiv.innerHTML += "<h4>📝 Notes</h4>";
    others.forEach(renderNote);
  }
}

function renderNote(note) {
  const div = document.createElement("div");
  div.className = `note ${note.pinned ? "pinned" : ""}`;

  const text = note.expanded
    ? note.content
    : note.content.length > 200
      ? note.content.slice(0, 200) + "..."
      : note.content;

  div.innerHTML = `
    <h4>${note.title}</h4>
    <p>${text}</p>
    ${note.content.length > 200
      ? `<span class="read-more" onclick="toggleRead(${note.id})">
          ${note.expanded ? "Show less" : "Read more"}
        </span>`
      : ""}
    <small>${note.date}</small>
    <div class="actions">
      <button onclick="pinNote(${note.id})">📌</button>
      <button onclick="editNote(${note.id})">✏️</button>
      <button onclick="deleteNote(${note.id})">❌</button>
    </div>
  `;
  notesDiv.appendChild(div);
}

/* ACTIONS */
window.editNote = id => {
  const note = notes.find(n => n.id === id);
  titleInput.value = note.title;
  contentInput.value = note.content;
  counter.textContent = `${note.content.length} / ${LIMIT}`;
  limitError.style.display = note.content.length === LIMIT ? "block" : "none";
  editId = id;
};

window.pinNote = id => {
  notes = notes.map(n =>
    n.id === id ? { ...n, pinned: !n.pinned } : n
  );
  saveNotes();
};

window.toggleRead = id => {
  notes = notes.map(n =>
    n.id === id ? { ...n, expanded: !n.expanded } : n
  );
  saveNotes();
};

window.deleteNote = id => {
  if (!confirm("Delete this note?")) return;

  deletedNote = notes.find(n => n.id === id);
  notes = notes.filter(n => n.id !== id);
  saveNotes();

  const box = document.getElementById("undoBox");
  box.style.display = "flex";

  undoTimer = setTimeout(() => {
    deletedNote = null;
    box.style.display = "none";
  }, 7000);
};

window.undoDelete = () => {
  if (deletedNote) {
    notes.push(deletedNote);
    saveNotes();
  }
  deletedNote = null;
  clearTimeout(undoTimer);
  document.getElementById("undoBox").style.display = "none";
};

/* SEARCH */
searchInput.addEventListener("input", () => {
  clearSearch.style.display = searchInput.value ? "block" : "none";
  renderNotes();
});

clearSearch.onclick = () => {
  searchInput.value = "";
  clearSearch.style.display = "none";
  renderNotes();
};

/* CLEAR ALL */
clearAllBtn.onclick = () => {
  if (notes.length === 0) return;

  if (confirm("Are you sure you want to delete ALL notes?")) {
    notes = [];
    localStorage.removeItem("notes");
    renderNotes();
    toggleClearAll();
  }
};

/* TOGGLE CLEAR ALL BUTTON */
function toggleClearAll() {
  clearAllBtn.disabled = notes.length === 0;
}

/* INITIAL LOAD */
renderNotes();
toggleClearAll();
