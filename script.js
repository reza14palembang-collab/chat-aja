// Firebase Config (Ganti dengan konfigurasi Anda)
const firebaseConfig = {
  apiKey: "AIzaSyBErjAgP_Q_1by00dvnmc8lhAGo5BdEd3U",
  authDomain: "chat-dong-7e6f0.firebaseapp.com",
  projectId: "chat-dong-7e6f0",
  storageBucket: "chat-dong-7e6f0.firebasestorage.app",
  messagingSenderId: "1060639534968",
  appId: "1:1060639534968:web:4de72b81add987aa21e28d",
  measurementId: "G-6E4PZKJ4DY"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

let username = "";
let currentRoom = "general";
let mood = "#00ff88";

function login() {
  const input = document.getElementById("usernameInput").value.trim();
  if (!input) return;
  username = input;
  document.getElementById("myName").textContent = username;
  document.getElementById("loginScreen").classList.add("hidden");
  document.getElementById("appScreen").classList.remove("hidden");
  initUser();
  loadMessages();
}

function initUser() {
  const userRef = db.ref("users/" + username);
  userRef.set({ online: true, mood });
  userRef.onDisconnect().remove();
}

function loadMessages() {
  const msgRef = db.ref("rooms/" + currentRoom);
  msgRef.on("child_added", (snap) => {
    const data = snap.val();
    displayMessage(data.user, data.text, data.mood);
  });
}

function displayMessage(user, text, userMood) {
  const win = document.getElementById("chatWindow");
  const div = document.createElement("div");
  div.className = "chat-bubble";
  div.style.background = `linear-gradient(135deg, ${userMood}33, ${userMood}66)`;
  div.innerHTML = `<strong>${user}</strong>: ${text}`;
  win.appendChild(div);
  win.scrollTop = win.scrollHeight;
}

function sendMessage() {
  const input = document.getElementById("messageInput");
  const text = input.value.trim();
  if (!text) return;
  db.ref("rooms/" + currentRoom).push({ user: username, text, mood });
  input.value = "";
}

document.getElementById("messageInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendMessage();
});

// Mood picker
document.getElementById("myMood").addEventListener("click", () => {
  const colors = ["#00ff88", "#ff0080", "#ffae00", "#00bfff", "#ff4d4d"];
  mood = colors[(colors.indexOf(mood) + 1) % colors.length];
  document.getElementById("myMood").style.background = mood;
  db.ref("users/" + username).update({ mood });
});

// Emoji picker
const emojiBtn = document.getElementById("emojiBtn");
const emojiPicker = document.getElementById("emojiPicker");
emojiBtn.addEventListener("click", () => {
  emojiPicker.classList.toggle("hidden");
});
emojiPicker.addEventListener("emoji-click", (e) => {
  document.getElementById("messageInput").value += e.detail.unicode;
  emojiPicker.classList.add("hidden");
});

// Dark mode
document.getElementById("darkToggle").addEventListener("change", (e) => {
  document.body.classList.toggle("dark", e.target.checked);
});

// Voice-to-text (Web Speech API)
function startVoice() {
  if (!("webkitSpeechRecognition" in window)) return alert("Browser tidak mendukung voice input.");
  const recognition = new webkitSpeechRecognition();
  recognition.lang = "id-ID";
  recognition.onresult = (e) => {
    document.getElementById("messageInput").value = e.results[0][0].transcript;
  };
  recognition.start();
}

// Image upload
document.getElementById("imageInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = `<img src="${reader.result}" style="max-width:100%;border-radius:12px;" />`;
    db.ref("rooms/" + currentRoom).push({ user: username, text: img, mood });
  };
  reader.readAsDataURL(file);
});

// Wallpaper customizer
function toggleCustomizer() {
  document.getElementById("wallpaperCustomizer").classList.toggle("hidden");
}
function applyWallpaper() {
  const file = document.getElementById("wallpaperInput").files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    document.getElementById("chatWindow").style.backgroundImage = `url(${reader.result})`;
  };
  reader.readAsDataURL(file);
}

// Secret room
function openSecretRoom() {
  const code = prompt("Ketik kode rahasia:");
  if (code === "BOMBA") {
    currentRoom = "secret";
    document.getElementById("chatWindow").innerHTML = "";
    document.getElementById("chatTitle").textContent = "#secret";
    loadMessages();
  } else {
    alert("Kode salah.");
  }
}