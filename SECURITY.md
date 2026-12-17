# Security Notes

## Security design

- The extension requests `activeTab` access only after the user clicks its toolbar icon.
- It does not auto-run on every ChatGPT page.
- It uses `scripting` only to inject its bundled local script into the active ChatGPT tab.
- It has no remote code, `eval`, analytics, or third-party network requests.
- A ChatGPT session token is held in memory only for the current batch operation and is never written to extension storage or logged.
- Archive and delete require an explicit confirmation dialog.
- Stop aborts the in-flight request and prevents additional requests from starting.

## Known limitation

ChatGPT's web endpoints and markup are not public APIs. A ChatGPT update can break this extension. Failed requests leave a conversation selected and do not report a false success.

## Vulnerability reports

Please report security issues privately via GitHub Security Advisories (`https://github.com/jagrati-s12/ChatGPT-Bulk-Delete/security/advisories/new`) or open an issue at `https://github.com/jagrati-s12/ChatGPT-Bulk-Delete/issues`.
