# Privacy Policy — ChatGPT Bulk Delete

**Last updated:** December 15, 2026

ChatGPT Bulk Delete does **not** collect, store, transmit, sell, or share any personal data, conversation content, browsing history, or authentication credentials with any third party.

## How the extension works
- The extension does **not** run persistently in the background on any site. It injects only into the active `https://chatgpt.com/` or `https://chat.openai.com/` tab when you explicitly click the extension's toolbar icon.
- When you trigger a bulk delete or bulk archive action, your browser sends requests directly to ChatGPT's own same-origin endpoints using your active browser session, with HTTP caching disabled (`cache: 'no-store'`).
- No analytics, tracking pixels, local storage, external servers, or third-party SDKs are used.

## Permissions
- **`activeTab` and `scripting`**: Grants temporary access only to the active tab and only when you click the extension icon, so the extension can inject the selection checkboxes and bulk-action controls on ChatGPT.

## Contact
If you have questions about this privacy policy, please open an issue in the project repository.
