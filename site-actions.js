import { App } from "./script.js";

/**
 * Registers AgentDock's operations as website_* actions for the browser runtime.
 */
class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getSiteStateAction());
    actions.register(SiteActions.auditManifestAction());
    actions.register(SiteActions.bookmarkEntryAction());
    actions.register(SiteActions.generateStarterManifestAction());
    actions.register(SiteActions.clearWorkspaceAction());
  }

  static getSiteStateAction() {
    return {
      name: "get_site_state",
      description:
        "Read the AgentDock directory of Open Agentic Web sites/tools, the MVP spec checklist, the visitor's saved bookmarks, latest audit summary, and workspace version. Call this before answering questions about directory entries, spec requirements, or workspace state, and before calling clear_workspace.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => App.page.getState(),
    };
  }

  static auditManifestAction() {
    return {
      name: "audit_manifest",
      description:
        "Audit an Open Agentic Web agent-manifest.json string for required fields, placeholders, HTTPS/BYOK router settings, peer_policy hygiene, linking exports, and action bridge setup. Updates the displayed audit report on the page. Returns score (0-100), grade (PASS/WARN/FAIL), and detailed checks.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["manifestJson"],
        properties: {
          manifestJson: {
            type: "string",
            description: "The raw JSON string of an agent-manifest.json file to audit.",
          },
        },
      },
      execute: (args) => App.page.auditManifest(args.manifestJson),
    };
  }

  static bookmarkEntryAction() {
    return {
      name: "bookmark_entry",
      description:
        "Save or remove a directory entry from the visitor's workspace bookmarks. Reversible change. Use an id from website_get_site_state.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id", "saved"],
        properties: {
          id: {
            type: "string",
            enum: App.page.entryIds(),
            description: "Directory entry id from website_get_site_state.",
          },
          saved: {
            type: "boolean",
            description: "True to bookmark the entry, false to remove it.",
          },
        },
      },
      execute: (args) => App.page.setBookmark(args.id, args.saved),
    };
  }

  static generateStarterManifestAction() {
    return {
      name: "generate_starter_manifest",
      description:
        "Generate a spec-compliant starter agent-manifest.json, static host CORS headers snippet, and build_network.mjs command, updating the Studio generator panel on the page. Reversible.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["siteName"],
        properties: {
          siteName: {
            type: "string",
            description: "Human-readable name of the website.",
          },
          networkName: {
            type: "string",
            description: "Optional snake_case network slug.",
          },
          frontAgent: {
            type: "string",
            description: "Optional snake_case front agent name.",
          },
          description: {
            type: "string",
            description: "Optional one-sentence assistant description.",
          },
          tools: {
            type: "string",
            description: "Optional comma-separated list of action tool names.",
          },
        },
      },
      execute: (args) => App.page.generateStarterManifest(args),
    };
  }

  static clearWorkspaceAction() {
    return {
      name: "clear_workspace",
      description:
        "Clear all saved bookmarks and audit history from the visitor's workspace. Call website_get_site_state first in the same turn to obtain expectedVersion. The browser asks the visitor to confirm before clearing.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["expectedVersion"],
        properties: {
          expectedVersion: {
            type: "integer",
            minimum: 1,
            description: "The current workspace version from website_get_site_state.",
          },
        },
      },
      execute: (args) => App.page.clearWorkspace(args.expectedVersion),
    };
  }
}

export const registerActions = SiteActions.registerActions;
export default SiteActions;
