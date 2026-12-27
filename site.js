import { App } from "./script.js";

/**
 * Boots the Open Agentic Web browser runtime inside #agent-app.
 */
export class AssistantMount {
  static GREETING =
    "I can search the Open Agentic Web directory, audit an agent-manifest.json, generate a starter manifest, or manage your saved workspace bookmarks.";

  static DIALOGS = {
    clear_workspace: {
      title: "Clear your workspace?",
      sentence: "This removes all saved bookmarks and audit snapshots from this browser session.",
      confirm: "Clear workspace",
      decline: "Keep workspace",
    },
  };

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      AssistantMount.engine = booted.engine;
      AssistantMount.defaultReview = booted.engine.onActionConfirm;
      booted.engine.onActionConfirm = AssistantMount.review;
      const needsKey = AssistantMount.needsKey(booted.engine);
      if (status) {
        status.textContent = needsKey
          ? "Assistant ready — add your AI provider key in AI model settings below."
          : "Assistant connected to AgentDock.";
      }
      if (!needsKey) {
        AssistantMount.greet();
      }
      return booted.engine;
    } catch (error) {
      if (status) {
        status.textContent = "The assistant could not load. You can still use the Directory, Auditor, and Generator directly.";
      }
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  static needsKey(engine) {
    return !engine.mockLLM && !engine.publisherFundedLLM && (!engine.byokKey || engine.byokKey === "demo");
  }

  static greet() {
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first) {
      first.textContent = AssistantMount.GREETING;
    }
  }

  static async review(items) {
    const pageOrigin = new URL(document.URL).origin;
    if (items.length > 1) {
      for (const item of items) {
        if (item.origin === pageOrigin && Object.hasOwn(AssistantMount.DIALOGS, item.action)) {
          throw new Error(
            `Nothing ran. "${AssistantMount.DIALOGS[item.action].confirm}" needs its own confirmation, so ask the assistant to do that on its own.`
          );
        }
      }
    }
    if (items.length === 1 && items[0].origin === pageOrigin && items[0].action === "clear_workspace") {
      const check = App.page.checkClearWorkspace(items[0].arguments?.expectedVersion);
      if (!check.ok) {
        throw new Error(check.reason);
      }
      const dialog = AssistantMount.DIALOGS.clear_workspace;
      return window.confirm(
        `${dialog.title}\n\n${dialog.sentence}\n\nBookmarks: ${check.bookmarkCount}\nAudit snapshots: ${check.auditHistoryCount}`
      );
    }
    if (typeof AssistantMount.defaultReview === "function") {
      return AssistantMount.defaultReview(items);
    }
    return false;
  }
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => AssistantMount.start());
  } else {
    AssistantMount.start();
  }
}
