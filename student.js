import { db, configReady } from "./firebase.js";
import { ref, push, set, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

const form = document.querySelector("#message-form");
const field = document.querySelector("#message");
const button = document.querySelector("#submit-button");
const status = document.querySelector("#session-status");
const feedback = document.querySelector("#feedback");
const counter = document.querySelector("#char-count");
const params = new URLSearchParams(location.search);
const sessionId = params.get("session");

field.addEventListener("input", () => counter.textContent = `${field.value.length} / 1000`);

if (!configReady) {
  status.textContent = "This classroom is not configured yet. Please ask your teacher to complete Firebase setup.";
  status.classList.add("error");
} else if (!sessionId || !/^[a-zA-Z0-9_-]{8,80}$/.test(sessionId)) {
  status.textContent = "This lecture link is missing or invalid. Please scan the QR code shown by your teacher.";
  status.classList.add("error");
} else {
  status.textContent = "You're connected to this lecture. Write anything you would like to share.";
  button.disabled = false;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = field.value.trim();
  if (!message || !sessionId || !configReady) return;
  button.disabled = true;
  button.textContent = "Sending…";
  feedback.textContent = "";
  feedback.classList.remove("error");
  try {
    const messageRef = push(ref(db, `sessions/${sessionId}/messages`));
    await set(messageRef, { text: message, createdAt: serverTimestamp() });
    field.value = "";
    counter.textContent = "0 / 1000";
    feedback.textContent = "Your message has been sent. Thank you for participating!";
  } catch (error) {
    console.error(error);
    feedback.textContent = "Message could not be sent. Please check your connection or ask your teacher.";
    feedback.classList.add("error");
  } finally {
    button.disabled = false;
    button.innerHTML = 'Send message <span aria-hidden="true">→</span>';
  }
});
