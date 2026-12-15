# ChatGPT Bulk Delete

A lightweight Manifest V3 Chrome extension to select multiple ChatGPT conversations in the sidebar and **bulk delete** or **bulk archive** them.

## Features
- **On-Demand Activation (`activeTab`)**: No persistent background access — activates only when you click the extension icon on `chatgpt.com` or `chat.openai.com`.
- **Bulk Select Mode**: Adds checkboxes to sidebar conversations without triggering navigation on click.
- **Range Selection**: Hold `Shift` + click to select or deselect a range of chats.
- **Select All / Deselect All**: Quickly toggle all currently loaded chats in the sidebar.
- **Bulk Delete & Bulk Archive**: Two-step inline confirmation, rate-limit handling, progress bar, and a **Stop** button.
- **Privacy-First**: No analytics, no external servers, no `chrome.storage`, and no `innerHTML` injection.

## Local Installation (Developer Mode)
1. Clone this repository.
2. Open `chrome://extensions/` in Chrome and enable **Developer mode** (top-right).
3. Click **Load unpacked** and select this folder.
4. Open [chatgpt.com](https://chatgpt.com/) and click the **ChatGPT Bulk Delete** icon in Chrome's toolbar.

## Testing
Run the test suite with Node.js:

```bash
npm test
```

## Packaging for Chrome Web Store
Run the packaging script from PowerShell:

```powershell
./package.ps1
```

This creates `dist/chatgpt-bulk-delete-v<version>.zip` containing only the runtime extension files (`manifest.json`, `background.js`, `content.js`, `styles.css`, and `icons/`).

### Chrome Web Store Submission Checklist
1. Register a [Chrome Web Store Developer](https://chrome.google.com/webstore/devconsole) account.
2. Upload the generated `.zip` from `dist/`.
3. Add store screenshots (1280×800 or 640×400) and reference [PRIVACY.md](PRIVACY.md).
4. Declare single purpose: *Bulk select, archive, and delete ChatGPT conversations from the sidebar.*
