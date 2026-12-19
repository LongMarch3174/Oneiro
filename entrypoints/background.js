import { browser } from "wxt/browser";

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request?.action === "getVoice") {
      sendResponse({ error: "朗读服务未启用" });
    }
  });
});
