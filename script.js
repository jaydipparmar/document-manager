let db;

// 1️⃣ Open / create database
const request = indexedDB.open("DocumentDB", 1);

request.onupgradeneeded = e => {
    db = e.target.result;
    if (!db.objectStoreNames.contains("docs")) {
        db.createObjectStore("docs", { keyPath: "id", autoIncrement: true });
    }
};

// 2️⃣ When DB is ready, load saved documents
request.onsuccess = e => {
    db = e.target.result;
    loadDocs(); // 🔥 THIS makes items stay after reload
};

// 3️⃣ Save document
document.getElementById("save").addEventListener("click", () => {
    const fileInput = document.getElementById("file");
    const titleInput = document.getElementById("title");

    if (!fileInput.files[0] || !titleInput.value) return;

    const reader = new FileReader();

    reader.onload = () => {
        const tx = db.transaction("docs", "readwrite");
        const store = tx.objectStore("docs");

        store.add({
            name: titleInput.value,
            file: reader.result
        });

        tx.oncomplete = () => {
            loadDocs(); // refresh UI
            titleInput.value = "";
            fileInput.value = "";
        };
    };

    reader.readAsDataURL(fileInput.files[0]);
});

// 4️⃣ Load documents (called on reload)
function loadDocs() {
    const output = document.getElementById("output");
    output.innerHTML = "";

    const tx = db.transaction("docs", "readonly");
    const store = tx.objectStore("docs");

    store.openCursor().onsuccess = e => {
        const cursor = e.target.result;
        if (cursor) {
            const card = document.createElement("div");
            card.className = "doc-card";

            card.innerHTML = `
                <h4>${cursor.value.name}</h4>
                <img src="${cursor.value.file}">
            `;

            card.addEventListener("click", () => {
                openViewer(cursor.value.file);
            });

            output.appendChild(card);
            cursor.continue();
        }
    };
}

/* ===== Fullscreen Viewer ===== */

const viewer = document.getElementById("viewer");
const viewerImg = document.getElementById("viewerImg");
const closeViewer = document.getElementById("closeViewer");

function openViewer(src) {
    viewerImg.src = src;
    viewer.style.display = "flex";
}

closeViewer.addEventListener("click", () => {
    viewer.style.display = "none";
    viewerImg.src = "";
});


self.addEventListener("install", e => {
  e.waitUntil(
    caches.open("app-cache").then(cache => {
      return cache.addAll([
        "/",
        "/index.html",
        "/style.css",
        "/script.js"
      ]);
    })
  );
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js");
}

