import { db, auth, configReady } from "./firebase.js";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { ref, push, set, onValue, off, remove, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

const $ = (s) => document.querySelector(s);
const loginPanel = $("#login-panel"), appPanel = $("#app-panel");
const loginFeedback = $("#login-feedback"), globalFeedback = $("#global-feedback");
let activeSession = null, unsubscribeMessages = null, currentMessages = [];

function feedback(el, message, error=false) {
  el.textContent = message;
  el.classList.toggle("error", error);
}
function toast(message) {
  globalFeedback.textContent = message;
  globalFeedback.classList.add("show");
  setTimeout(() => globalFeedback.classList.remove("show"), 2600);
}
function safeText(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function renderMessages(data) {
  currentMessages = data ? Object.entries(data).map(([id, value]) => ({id, ...value})).sort((a,b) => (a.createdAt || 0) - (b.createdAt || 0)) : [];
  $("#message-total").textContent = currentMessages.length;
  $("#empty-state").hidden = currentMessages.length > 0;
  $("#messages-list").innerHTML = currentMessages.map((m, i) => {
    const time = m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"}) : "Just received";
    return `<article class="message-item">
      <div class="message-index">${i+1}</div>
      <div class="message-content"><div class="message-text">${safeText(m.text)}</div><div class="message-time">${time}</div></div>
      <div class="message-actions"><button class="small-action" data-delete="${safeText(m.id)}" type="button">Remove</button></div>
    </article>`;
  }).join("");
}
function stopListening() {
  if (unsubscribeMessages) { unsubscribeMessages(); unsubscribeMessages = null; }
  activeSession = null;
}
function listenToSession(sessionId) {
  stopListening();
  activeSession = sessionId;
  $("#inbox-state").textContent = "Listening live";
  $("#empty-state").hidden = false;
  $("#messages-list").innerHTML = "";
  $("#message-total").textContent = "0";
  const messagesRef = ref(db, `sessions/${sessionId}/messages`);
  const handler = onValue(messagesRef, snapshot => renderMessages(snapshot.val()));
  unsubscribeMessages = () => off(messagesRef, "value", handler);
}
function studentUrl(sessionId) {
  const url = new URL("./index.html", location.href);
  url.searchParams.set("session", sessionId);
  return url.href;
}

if (!configReady) {
  feedback(loginFeedback, "Firebase is not configured. Complete firebase-config.js and reload.", true);
  $("#login-form").querySelector("button").disabled = true;
}
$("#login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!configReady) return;
  const button = e.currentTarget.querySelector("button");
  button.disabled = true;
  feedback(loginFeedback, "Signing in…");
  try {
    await signInWithEmailAndPassword(auth, $("#email").value.trim(), $("#password").value);
  } catch (error) {
    console.error(error);
    feedback(loginFeedback, "Sign-in failed. Check your email and password.", true);
  } finally { button.disabled = false; }
});
$("#sign-out").addEventListener("click", () => signOut(auth));
onAuthStateChanged(auth, user => {
  loginPanel.hidden = !!user;
  appPanel.hidden = !user;
  if (!user) { stopListening(); $("#inbox-state").textContent = "No active lecture"; }
});
$("#create-session").addEventListener("click", async () => {
  const button = $("#create-session");
  button.disabled = true;
  feedback($("#session-feedback"), "Creating a new lecture link…");
  try {
    const sessionRef = push(ref(db, "sessions"));
    const title = $("#lecture-title").value.trim() || "Classroom lecture";
    await set(sessionRef, { title, createdAt: serverTimestamp(), createdBy: auth.currentUser.uid });
    const sessionId = sessionRef.key;
    const url = studentUrl(sessionId);
    $("#active-title").textContent = title;
    $("#session-id").textContent = `Session: ${sessionId}`;
    $("#student-link").href = url;
    $("#qr-area").hidden = false;
    $("#qrcode").innerHTML = "";
    if (window.QRCode) new QRCode($("#qrcode"), { text: url, width: 128, height: 128, correctLevel: QRCode.CorrectLevel.M });
    else $("#qrcode").textContent = "QR library unavailable. Use the student link.";
    $("#copy-link").onclick = async () => {
      try { await navigator.clipboard.writeText(url); toast("Student link copied"); }
      catch { toast("Copy unavailable; select the link manually"); }
    };
    listenToSession(sessionId);
    feedback($("#session-feedback"), "New lecture created. Display this QR code to your students.");
    $("#lecture-title").value = "";
  } catch (error) {
    console.error(error);
    feedback($("#session-feedback"), "Could not create lecture. Check Firebase setup and database rules.", true);
  } finally { button.disabled = false; }
});
$("#messages-list").addEventListener("click", async (event) => {
  const id = event.target.dataset.delete;
  if (!id || !activeSession) return;
  if (!confirm("Remove this message from the live dashboard?")) return;
  try { await remove(ref(db, `sessions/${activeSession}/messages/${id}`)); toast("Message removed"); }
  catch (error) { console.error(error); toast("Could not remove message"); }
});
