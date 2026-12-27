// Generates a starter spec-compliant agent-manifest.json and static-host CORS headers.
export class ManifestGenerator {
  static slugify(value) {
    return String(value || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");
  }

  static generate({ siteName, networkName, frontAgent, description, tools }) {
    const cleanName = String(siteName || "").trim();
    if (cleanName.length < 2) {
      return { ok: false, reason: "Site name must be at least 2 characters.", field: "siteName" };
    }
    const slug = ManifestGenerator.slugify(networkName || cleanName);
    if (!slug) {
      return { ok: false, reason: "Network name must contain letters or numbers.", field: "networkName" };
    }
    const agent = ManifestGenerator.slugify(frontAgent || `${slug}_assistant`);
    const desc = String(description || "").trim() || `Ask questions and interact with ${cleanName} directly in your browser.`;
    const parsedTools = Array.isArray(tools)
      ? tools.map((t) => ManifestGenerator.slugify(t)).filter(Boolean)
      : String(tools || "")
          .split(",")
          .map((t) => ManifestGenerator.slugify(t))
          .filter(Boolean);

    const agentTools = parsedTools.length > 0 ? [...new Set(parsedTools)] : [`get_${slug}_state`];

    const manifest = {
      brand: `${cleanName} Assistant`,
      networks: [
        {
          name: slug,
          front_man: agent,
          hocon: `./${slug}.network.json`,
          description: desc,
          tags: ["agentified-website"],
          sample_queries: [
            `What can I do on ${cleanName}?`,
            `What requests are not supported on ${cleanName}?`,
          ],
        },
      ],
      llm_router: {
        base_url: "https://api.otari.ai/api/v1",
        mock: false,
        byok_router: "https://api.otari.ai/api/v1",
      },
      allowed_peers: [],
      peer_policy: {
        mode: "closed",
        deny_origins: [],
        note: "Local agents and page-local actions only.",
      },
      agent_mcp: {
        protocol: "nsdeploy-agent-mcp/v1",
        network: slug,
        front_man: agent,
        available: false,
        reason: "This is a static bundle; a public MCP facade requires an application host.",
      },
      theme: {
        primary: "#0f766e",
      },
      linking: {
        protocol: "nsdeploy-link/v1",
        exports: [
          {
            network: slug,
            front_man: agent,
            aliases: [slug, agent],
            url: slug,
          },
        ],
        imports: [],
        link_updates: {
          mode: "browser-local",
        },
      },
      deployment: {
        mode: "static",
        self_contained_runtime: true,
        browser_mock: false,
        direct_byok: true,
        direct_mcp_requires_cors: true,
        public_mcp_facade: false,
      },
      actions: {
        version: 1,
        module: "./site-actions.js",
        bridge: "./bridge/action-bridge.html",
        agentTools,
      },
    };

    const headersSnippet = [
      `/agent-manifest.json`,
      `  Access-Control-Allow-Origin: *`,
      `/${slug}.network.json`,
      `  Access-Control-Allow-Origin: *`,
      `/agent-mcp.json`,
      `  Access-Control-Allow-Origin: *`,
      `/links.json`,
      `  Access-Control-Allow-Origin: *`,
      `/.well-known/*`,
      `  Access-Control-Allow-Origin: *`,
      `/bridge/agent-manifest.json`,
      `  Access-Control-Allow-Origin: *`,
    ].join("\n");

    return {
      ok: true,
      networkName: slug,
      frontAgent: agent,
      manifest,
      manifestJson: JSON.stringify(manifest, null, 2),
      headersSnippet,
      buildCommand: `node skills/agentify-website/scripts/build_network.mjs ${slug}.hocon --manifest agent-manifest.json`,
    };
  }
}
