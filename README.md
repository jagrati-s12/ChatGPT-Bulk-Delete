# ChatGPT Bulk Delete

A lightweight Manifest V3 Chrome extension to select multiple ChatGPT conversations in the sidebar and **bulk delete** or **bulk archive** them.

## Features
- **Bulk Select Mode**: Toggle checkboxes on sidebar conversations without cluttering ChatGPT when not in use.
- **Range Selection**: Hold `Shift` + click to select or deselect a range of chats.
- **Select All / Deselect All**: Quickly toggle all currently loaded chats in the sidebar.
- **Bulk Delete & Bulk Archive**: Uses ChatGPT's conversation endpoint with rate-limit handling, progress bar, and a **Stop** button.

## Local Installation (Developer Mode)
1. Open `chrome://extensions/` in Chrome.
2. Enable **Developer mode** (top-right).
3. Click **Load unpacked** and select this folder.
4. Open [chatgpt.com](https://chatgpt.com/) and click the **ChatGPT Bulk Delete** icon in Chrome's toolbar to activate Bulk Select mode.

## Packaging for Chrome Web Store Deployment
Run the packaging script from PowerShell:

```powershell
./package.ps1
```

This creates `dist/chatgpt-bulk-delete-v1.0.0.zip` containing only the runtime extension files (`manifest.json`, `background.js`, `content.js`, `styles.css`, and `icons/`).

### Chrome Web Store Submission Checklist
1. Register a [Chrome Web Store Developer](https://chrome.google.com/webstore/devconsole) account.
2. Upload `dist/chatgpt-bulk-delete-v1.0.0.zip`.
3. Add store screenshots (1280×800 or 640×400) and link or paste [PRIVACY.md](PRIVACY.md) for the Privacy Policy requirement.
4. Declare single purpose: *Bulk select, archive, and delete ChatGPT conversations from the sidebar.*
"# ChatGPT-Bulk-Delete" 
