# ANVIRA Classroom

A simple anonymous live classroom message board. Students scan a lecture-specific QR code, write anything, and submit. The teacher sees messages appear live in a protected dashboard.

## What is included

- `index.html` — student message page
- `teacher.html` — teacher sign-in, lecture creation, QR display and live inbox
- `student.js`, `teacher.js` — application logic
- `styles.css` — responsive styling
- `firebase-config.js` — paste your Firebase web app configuration here
- `database.rules.json` — suggested Realtime Database security rules

## Architecture

- GitHub Pages hosts the static website.
- Firebase Authentication protects the teacher dashboard.
- Firebase Realtime Database streams messages live.
- Each lecture creates a new random Firebase session ID and a unique student URL/QR code.

## 1. Create and configure Firebase

1. Open https://console.firebase.google.com/ and create a project.
2. In Project settings → General → Your apps, add a **Web app**.
3. Copy the Firebase web configuration into `firebase-config.js`.
4. In Build → Realtime Database, create a database. Choose a region close to your users.
5. Copy the database URL into `databaseURL` in `firebase-config.js`. It typically looks like:
   - `https://YOUR-PROJECT-default-rtdb.firebaseio.com` (US region), or
   - `https://YOUR-PROJECT-default-rtdb.asia-southeast1.firebasedatabase.app` (regional instance).
   Use the exact URL shown by Firebase.
6. In Build → Authentication → Sign-in method, enable **Email/Password**.
7. In Authentication → Users, add your own teacher email and a strong password.
8. In Realtime Database → Rules, paste the contents of `database.rules.json` and click Publish.

### Important about the database rules

- Only signed-in teachers can read session data and the live inbox.
- Signed-in teachers can create lecture sessions.
- The public can submit a message under a session path without signing in.
- The rules validate message text and length.
- This is a simple starter configuration, not an abuse-proof production system. Public writes can be spammed. For a public deployment, consider adding App Check, rate limiting through a trusted backend/Cloud Function, and a moderation workflow. Do not make the whole database publicly readable or writable.

## 2. Configure `firebase-config.js`

Replace every `PASTE_...` placeholder. Example shape (use your own values):

```js
export const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  databaseURL: "https://your-project-default-rtdb.firebaseio.com",
  projectId: "your-project",
  storageBucket: "your-project.firebasestorage.app",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

Firebase web config is designed to be included in a client app. Database security rules and Authentication are what protect your data. Never put service-account keys, private keys or Admin SDK credentials in this repository.

## 3. Publish on GitHub Pages

1. Create a GitHub repository named **Anvira-classroom**.
2. Upload all files and folders from this ZIP to the repository root (not inside an extra nested folder).
3. Commit the files.
4. In the repository, open Settings → Pages.
5. Under Build and deployment, choose **Deploy from a branch**.
6. Select branch `main` and folder `/ (root)`, then Save.
7. Wait for GitHub Pages to publish. Your website address will look like:
   `https://YOUR-GITHUB-USERNAME.github.io/Anvira-classroom/`

Use the actual published URL. GitHub Pages can take a few minutes to deploy after the first save.

## 4. Run a lecture

1. Open `https://YOUR-GITHUB-USERNAME.github.io/Anvira-classroom/teacher.html`.
2. Sign in with the teacher email/password created in Firebase Authentication.
3. Enter an optional lecture title and click **Generate new QR code**.
4. Project the QR code. Students scan it with their phone camera.
5. Students can type a question, answer, opinion, doubt or any classroom message and tap **Send message**.
6. Incoming messages appear automatically in the teacher dashboard.
7. Click **Remove** on a message to remove it from the live inbox/database.
8. Generate a new QR for each lecture. Old QR links remain usable unless you remove/disable that session in Firebase.

## 5. Test before using in class

- Test the teacher login and lecture creation.
- Scan the QR using a phone that is not signed in to Firebase.
- Send a test message and confirm it appears on the teacher dashboard.
- Confirm a student cannot read the database or open the teacher dashboard without teacher credentials.
- Test on mobile data as well as classroom Wi-Fi.

## Privacy and practical notes

- The student page does not ask for a name, roll number, email address or account.
- This means messages are anonymous to the teacher by default, not guaranteed untraceable. Firebase/Google and network providers may process technical data such as IP address, device/browser details and service logs.
- Do not ask students to share sensitive personal, medical or confidential information.
- The teacher dashboard is password-protected, but anyone who obtains the teacher password can access it. Use a strong, unique password and do not share the dashboard link with students.
- The current starter app does not include a student-facing feed, reactions, attachments, editing or per-student identity.
- The QR code library and Firebase SDK are loaded from third-party CDNs, so an internet connection is required.

## Troubleshooting

**“This classroom is not configured yet”** — Check that every placeholder in `firebase-config.js` has been replaced and that the deployed files include the updated config.

**Student message fails** — Check the exact Realtime Database URL, database rules, internet connection and Firebase project. Ensure the rules were published.

**Teacher cannot sign in** — Confirm Email/Password is enabled and the teacher user exists in Firebase Authentication.

**QR code does not appear** — Check internet access to the QRCode CDN. The student link is also shown in the dashboard and can be copied.

**GitHub Pages shows 404** — Confirm Pages is enabled for `main` and `/ (root)`, and that `index.html` is in the repository root.

## License

You may customize this starter project for ANVIRA Classroom.
