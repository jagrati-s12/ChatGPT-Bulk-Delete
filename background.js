const ALLOWED_ORIGINS = ["https://chatgpt.com", "https://chat.openai.com"];

chrome.runtime.onInstalled.addListener(() => {
  console.log("ChatGPT Bulk Delete extension installed.");
});

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab || !tab.id || !tab.url) return;

  let origin = "";
  try {
    origin = new URL(tab.url).origin;
  } catch {
    return;
  }

  if (!ALLOWED_ORIGINS.includes(origin)) {
    chrome.tabs.create({ url: "https://chatgpt.com/" });
    return;
  }

  try {
    await chrome.tabs.sendMessage(tab.id, { type: "CGPT_TOGGLE_PANEL" });
  } catch {
    await chrome.scripting.insertCSS({
      target: { tabId: tab.id },
      files: ["styles.css"],
    });
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["content.js"],
    });
  }
});
