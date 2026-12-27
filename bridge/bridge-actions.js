// Cross-origin read-only actions shared with other Open Agentic Web sites via bridge/action-bridge.html.
// Exposes ONLY public directory metadata, spec checklist, and pure manifest auditing (no visitor workspace state).
import { DIRECTORY_ENTRIES, SPEC_CHECKLIST } from "../js/directory-data.js";
import { ManifestAuditor } from "../js/auditor.js";

class BridgeActions {
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    actions.register({
      name: "get_site_state",
      description:
        "Read AgentDock's public directory of Open Agentic Web reference sites, infrastructure tools, and MVP specification checklist. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => ({
        directory: DIRECTORY_ENTRIES.map((e) => ({
          id: e.id,
          name: e.name,
          category: e.category,
          kind: e.kind,
          network: e.network,
          summary: e.summary,
          capabilities: [...e.capabilities],
          effects: [...e.effects],
          repoUrl: e.repoUrl,
          sampleQuery: e.sampleQuery,
          bridgeShared: e.bridgeShared,
        })),
        checklist: SPEC_CHECKLIST.map((c) => ({ ...c })),
        note: "Shared public read from AgentDock. Visitor workspace state is private to the AgentDock page.",
      }),
    });

    actions.register({
      name: "audit_manifest",
      description:
        "Audit an Open Agentic Web agent-manifest.json string for required fields, placeholders, HTTPS/BYOK router settings, peer_policy hygiene, and action bridge setup. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["manifestJson"],
        properties: {
          manifestJson: {
            type: "string",
            description: "Raw JSON string of an agent-manifest.json file to audit.",
          },
        },
      },
      execute: (args) => ManifestAuditor.audit(args.manifestJson),
    });
  }
}

export const registerActions = BridgeActions.registerActions;
export default BridgeActions;
