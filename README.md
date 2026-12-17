<div align="center">

![ChatGPT Bulk Delete Banner](assets/banner.svg)

<br/>

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-10a37f?style=for-the-badge&logo=googlechrome&logoColor=white)](manifest.json)
[![Permissions](https://img.shields.io/badge/Permissions-activeTab%20%2B%20scripting-3b82f6?style=for-the-badge)](manifest.json)
[![Privacy](https://img.shields.io/badge/Privacy-Zero%20Tracking-ef4444?style=for-the-badge)](PRIVACY.md)
[![Install](https://img.shields.io/badge/Install-Free%20via%20GitHub-18181b?style=for-the-badge&logo=github)](https://github.com/jagrati-s12/ChatGPT-Bulk-Delete)

<p><strong>A fast, privacy-first Chrome extension to bulk select, archive, or delete ChatGPT conversations — 100% free via GitHub.</strong></p>

</div>

---

## ✨ Live Preview

<div align="center">

![ChatGPT Bulk Delete Demo](assets/demo.svg)

</div>

---

## ⚙️ How the Code Works (Animated Flow)

<div align="center">

![ChatGPT Bulk Delete Code Flow](assets/architecture.svg)

</div>

1. **Click-to-Activate (`background.js`)**: Listening on `chrome.action.onClicked`, it checks `ALLOWED_ORIGINS` (`chatgpt.com` / `chat.openai.com`) and injects `styles.css` + `content.js` only into that active tab using `activeTab` + `scripting`.
2. **UI & Selection (`content.js`)**: Finds the visible sidebar container (or mounts a floating fallback), injects checkboxes onto `a[href*="/c/"]` links outside `<main>`, and stores valid IDs in a `Set` (`selectedIds`).
3. **Auth & Batch API (`runBatch`)**: After two-click inline confirmation, `fetchAccessToken()` fetches `/api/auth/session` (`cache: 'no-store'`), sends `PATCH /backend-api/conversation/{id}` with a `250ms` delay (`2s` backoff on `429`), removes deleted items from the sidebar, and wipes `token = null` in `finally`.

---

## 🚀 Features

| Feature | What it does |
| :--- | :--- |
| **☑️ Bulk Select Mode** | Adds checkboxes next to sidebar chats without triggering navigation when clicked. |
| **⇧ Shift + Click Range** | Select or deselect a whole range of chats in two clicks. |
| **📋 Select All / Deselect All** | Toggle every currently loaded conversation in the sidebar at once. |
| **🗑️ Bulk Delete & 📦 Archive** | Delete (`is_visible: false`) or safely archive (`is_archived: true`) in batches. |
| **🛡️ Two-Step Confirmation** | Requires a second click (`Confirm Delete` / `Confirm Archive`) before running. |
| **⏹️ Stop & Progress Bar** | Live progress bar with a **Stop** button and automatic `429` rate-limit backoff. |

---

## 🔒 Privacy & Security First

- **On-Demand Only (`activeTab` + `scripting`)**: No persistent background scripts running on every page — activates **only** when you click the extension icon on `chatgpt.com` or `chat.openai.com`.
- **Zero Data Collection**: No analytics, no `chrome.storage`, no external servers, and no `eval()`.
- **Safe Token & DOM Handling**: Uses `cache: 'no-store'`, validates conversation IDs, clears the in-memory session token immediately in `finally`, and avoids `innerHTML`.

---

## 💻 Install Free in Chrome (No Store Required)

1. **Download this repo**: Click **Code → Download ZIP** on GitHub (and unzip it), or clone it:
   ```bash
   git clone https://github.com/jagrati-s12/ChatGPT-Bulk-Delete.git
   ```
2. Open **`chrome://extensions/`** in Chrome (or Edge/Brave).
3. Turn on **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the downloaded project folder.
5. Open **[chatgpt.com](https://chatgpt.com/)**, click the **cat icon** in your browser toolbar, and start selecting chats!

> **Tip:** ChatGPT lazy-loads older chats when you scroll. Scroll down the sidebar first if you want to select older conversations.

---

## 📁 Project Structure

```text
├── assets/
│   ├── banner.svg          # Animated hero banner
│   ├── demo.svg            # Animated workflow preview
│   └── architecture.svg    # Animated code-flow diagram
├── icons/                  # 16x16, 48x48, 128x128 extension icons
├── test/
│   └── security.test.mjs   # Manifest & static security tests
├── background.js           # On-demand activeTab injector
├── content.js              # Sidebar selection UI & batch API runner
├── styles.css              # Extension UI styles
├── manifest.json           # Manifest V3 config
├── PRIVACY.md              # Privacy policy
└── SECURITY.md             # Security notes
```

<details>
<summary>🛠️ For Developers (Running Tests)</summary>

Run the automated manifest and static security checks with Node.js:

```bash
node --test
```

</details>
