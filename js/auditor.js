// Deterministic client-side auditor for Open Agentic Web agent-manifest.json files.
// Mirrors key checks from the MVP Profile 0.3 specification and conformance suite.
export class ManifestAuditor {
  /**
   * Audit a manifest given as a JSON string or plain object.
   *
   * :param input: JSON string or parsed object.
   * :return: Audit result with ok, score (0-100), grade, summary, and checks[].
   */
  static audit(input) {
    let rawText = "";
    let manifest = null;

    if (typeof input === "string") {
      rawText = input.trim();
      if (!rawText) {
        return { ok: false, reason: "Manifest JSON is empty. Paste an agent-manifest.json or load a preset." };
      }
      try {
        manifest = JSON.parse(rawText);
      } catch (err) {
        return { ok: false, reason: `Invalid JSON: ${err.message}` };
      }
    } else if (input && typeof input === "object" && !Array.isArray(input)) {
      manifest = input;
      rawText = JSON.stringify(manifest, null, 2);
    } else {
      return { ok: false, reason: "Manifest must be a JSON object." };
    }

    if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
      return { ok: false, reason: "Top-level manifest value must be a JSON object." };
    }

    const checks = [];
    const push = (id, status, title, detail, weight) => {
      checks.push({ id, status, title, detail, weight });
    };

    // 1. Placeholders
    const hasTodo = /\bTODO\b/i.test(rawText) || /<[a-z0-9_ -]+>/i.test(rawText);
    push(
      "placeholders",
      hasTodo ? "FAIL" : "PASS",
      "No leftover placeholders",
      hasTodo
        ? "Found TODO or <placeholder> text. Replace all template markers before publishing."
        : "No TODO or <placeholder> markers detected.",
      15
    );

    // 2. Brand
    const validBrand = typeof manifest.brand === "string" && manifest.brand.trim().length >= 3;
    push(
      "brand",
      validBrand ? "PASS" : "FAIL",
      "Brand defined",
      validBrand ? `Brand set to "${manifest.brand.trim()}".` : "Missing or too short `brand` string.",
      5
    );

    // 3. Networks array
    const nets = Array.isArray(manifest.networks) ? manifest.networks : [];
    const net = nets[0];
    const validNet =
      nets.length >= 1 &&
      typeof net?.name === "string" &&
      net.name.trim().length > 0 &&
      typeof net?.front_man === "string" &&
      net.front_man.trim().length > 0 &&
      typeof net?.hocon === "string" &&
      net.hocon.endsWith(".network.json");
    push(
      "networks",
      validNet ? "PASS" : "FAIL",
      "Primary network entry",
      validNet
        ? `Network "${net.name}" -> front_man "${net.front_man}" (${net.hocon}).`
        : "Expected `networks[0]` with `name`, `front_man`, and `hocon` ending in `.network.json`.",
      15
    );

    // 4. Sample queries
    const queries = Array.isArray(net?.sample_queries) ? net.sample_queries.filter((q) => typeof q === "string" && q.trim()) : [];
    push(
      "sample_queries",
      queries.length >= 2 ? "PASS" : queries.length === 1 ? "WARN" : "FAIL",
      "Sample queries",
      queries.length >= 2
        ? `${queries.length} sample queries defined for visitors and judges.`
        : "Add at least 2 realistic `sample_queries` (including one the assistant should decline).",
      10
    );

    // 5. LLM router & BYOK
    const routerUrl = manifest.llm_router?.base_url || "";
    const isHttpsRouter = typeof routerUrl === "string" && routerUrl.startsWith("https://");
    const mockDisabled = manifest.llm_router?.mock === false;
    push(
      "llm_router",
      isHttpsRouter && mockDisabled ? "PASS" : isHttpsRouter ? "WARN" : "FAIL",
      "BYOK LLM router",
      isHttpsRouter && mockDisabled
        ? `Uses HTTPS router (${routerUrl}) with mock disabled.`
        : !isHttpsRouter
        ? "Set `llm_router.base_url` to an HTTPS CORS-enabled provider (e.g. https://api.otari.ai/api/v1)."
        : "Set `llm_router.mock` to `false` for production conformance.",
      15
    );

    // 6. Peer policy & HTTPS allowed_peers
    const policyMode = manifest.peer_policy?.mode;
    const peers = Array.isArray(manifest.allowed_peers) ? manifest.allowed_peers : [];
    const insecurePeers = peers.filter((p) => typeof p === "string" && p.startsWith("http://") && !/^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|$)/.test(p));
    let peerStatus = "PASS";
    let peerDetail = `Peer policy is "${policyMode || "unset"}" with ${peers.length} allowed peer(s).`;
    if (insecurePeers.length > 0) {
      peerStatus = "FAIL";
      peerDetail = `Non-HTTPS peer origin(s) found: ${insecurePeers.join(", ")}.`;
    } else if (policyMode === "open") {
      peerStatus = "WARN";
      peerDetail = 'Peer policy is "open". Prefer "closed" with explicit `allowed_peers` for safety.';
    } else if (policyMode !== "closed") {
      peerStatus = "WARN";
      peerDetail = 'Missing `peer_policy.mode`. Set `"closed"` with explicit `allowed_peers`.';
    }
    push("peer_policy", peerStatus, "Peer policy & origin hygiene", peerDetail, 10);

    // 7. Linking exports
    const exportsArr = Array.isArray(manifest.linking?.exports) ? manifest.linking.exports : [];
    const hasLinkProtocol = typeof manifest.linking?.protocol === "string" && manifest.linking.protocol.endsWith("-link/v1");
    push(
      "linking",
      hasLinkProtocol && exportsArr.length > 0 ? "PASS" : "WARN",
      "Linking exports",
      hasLinkProtocol && exportsArr.length > 0
        ? `Exports ${exportsArr.length} network(s) via ${manifest.linking.protocol}.`
        : "Define `linking.protocol` (e.g. nsdeploy-link/v1) and at least one export.",
      10
    );

    // 8. Deployment flags
    const staticOk = manifest.deployment?.mode === "static" && manifest.deployment?.direct_byok === true;
    push(
      "deployment",
      staticOk ? "PASS" : "WARN",
      "Static BYOK deployment",
      staticOk
        ? "Configured for static hosting with direct BYOK execution."
        : "Set `deployment.mode` to `\"static\"` and `deployment.direct_byok` to `true`.",
      5
    );

    // 9. Actions & Bridge
    const tools = Array.isArray(manifest.actions?.agentTools) ? manifest.actions.agentTools : [];
    const hasBridge = typeof manifest.actions?.bridge === "string" && manifest.actions.bridge.includes("action-bridge.html");
    const hasModule = typeof manifest.actions?.module === "string" && manifest.actions.module.endsWith(".js");
    push(
      "actions",
      hasModule && hasBridge && tools.length > 0 ? "PASS" : hasModule && tools.length > 0 ? "WARN" : "FAIL",
      "Actions module & bridge",
      hasModule && hasBridge && tools.length > 0
        ? `${tools.length} agent tool(s) wired via ${manifest.actions.module} and ${manifest.actions.bridge}.`
        : !hasModule
        ? "Missing `actions.module` pointing to your site-actions JS file."
        : tools.length === 0
        ? "No tools listed in `actions.agentTools`."
        : "Missing `actions.bridge` (`./bridge/action-bridge.html`) for cross-site calls.",
      15
    );

    let earned = 0;
    let total = 0;
    for (const c of checks) {
      total += c.weight;
      if (c.status === "PASS") earned += c.weight;
      else if (c.status === "WARN") earned += Math.round(c.weight * 0.5);
    }
    const score = total > 0 ? Math.round((earned / total) * 100) : 0;
    const failCount = checks.filter((c) => c.status === "FAIL").length;
    const warnCount = checks.filter((c) => c.status === "WARN").length;
    const grade = failCount > 0 ? "FAIL" : warnCount > 0 ? "WARN" : "PASS";

    return {
      ok: true,
      brand: manifest.brand || "Unnamed site",
      score,
      grade,
      failCount,
      warnCount,
      passCount: checks.filter((c) => c.status === "PASS").length,
      checks,
      checkedAt: new Date().toISOString(),
    };
  }
}
