# Release Checklist

- [ ] Test archive, delete, stop, close, and reopen on a non-critical ChatGPT account.
- [ ] Confirm failed API calls do not hide or delete a chat locally.
- [x] Add `icons/icon16.png`, `icons/icon48.png`, and `icons/icon128.png` to the manifest.
- [x] Host `PRIVACY.md` at a public HTTPS URL (`https://github.com/jagrati-s12/ChatGPT-Bulk-Delete/blob/main/PRIVACY.md`).
- [ ] Add screenshots (`1280x800` or `640x400`) and upload `dist/chatgpt-bulk-delete-v1.0.0.zip` in the Chrome Web Store Developer Dashboard.
- [x] Run `node --test` and verify manifest/package build.
- [ ] Review the Chrome Web Store data-use disclosures truthfully before submitting.
