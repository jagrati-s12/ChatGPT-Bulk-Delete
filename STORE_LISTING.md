# Chrome Web Store Listing Draft

## Name

ChatGPT Bulk Delete

## Summary

Select visible ChatGPT conversations, then archive or delete them in a confirmed batch.

## Description

ChatGPT Bulk Delete adds a selection panel to ChatGPT only when you click the extension icon. Select currently visible conversations, review the count, then archive or delete your selection. Every destructive action requires confirmation, and you can stop a running batch.

The extension runs locally in your browser. It does not collect, sell, or send your conversation data to third parties. It uses your existing ChatGPT session only to perform the archive or delete action you confirm.

## Privacy

Publish `PRIVACY.md` at a public HTTPS URL and place that URL in the Chrome Web Store privacy-policy field before submitting.

## Permission justification

- `activeTab`: lets the extension run only in the ChatGPT tab after the user clicks its icon.
- `scripting`: injects the bundled selection UI into that user-invoked tab.
- `storage`: saves only the user-selected panel position.
