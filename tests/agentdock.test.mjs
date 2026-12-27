import test from "node:test";
import assert from "node:assert/strict";
import { App } from "../script.js";
import { ManifestAuditor } from "../js/auditor.js";
import { ManifestGenerator } from "../js/generator.js";
import { SAMPLE_MANIFESTS } from "../js/directory-data.js";
import { registerActions as registerSiteActions } from "../site-actions.js";
import { registerActions as registerBridgeActions } from "../bridge/bridge-actions.js";

test("ManifestAuditor passes the valid sample manifest with 100/100", () => {
  const result = ManifestAuditor.audit(JSON.stringify(SAMPLE_MANIFESTS.valid));
  assert.equal(result.ok, true);
  assert.equal(result.grade, "PASS");
  assert.equal(result.failCount, 0);
  assert.equal(result.score, 100);
});

test("ManifestAuditor flags risky draft manifest with FAIL", () => {
  const result = ManifestAuditor.audit(JSON.stringify(SAMPLE_MANIFESTS.risky));
  assert.equal(result.ok, true);
  assert.equal(result.grade, "FAIL");
  assert.ok(result.failCount >= 3);
  assert.ok(result.score < 50);
});

test("ManifestAuditor rejects invalid JSON cleanly", () => {
  const result = ManifestAuditor.audit("{not valid json");
  assert.equal(result.ok, false);
  assert.match(result.reason, /Invalid JSON/i);
});

test("ManifestGenerator produces a manifest that passes ManifestAuditor", () => {
  const gen = ManifestGenerator.generate({
    siteName: "Pedal Loop Bikes",
    networkName: "pedal_loop",
    frontAgent: "pedal_assistant",
    description: "Browse rentals and reserve a bike in the browser.",
    tools: "get_bikes, reserve_bike",
  });
  assert.equal(gen.ok, true);
  assert.equal(gen.networkName, "pedal_loop");
  const audit = ManifestAuditor.audit(gen.manifestJson);
  assert.equal(audit.ok, true);
  assert.equal(audit.grade, "PASS");
  assert.equal(audit.score, 100);
});

test("SiteActions registers all 5 expected actions with proper effect tiers", () => {
  const registered = new Map();
  registerSiteActions({ register: (def) => registered.set(def.name, def) });
  assert.deepEqual([...registered.keys()].sort(), [
    "audit_manifest",
    "bookmark_entry",
    "clear_workspace",
    "generate_starter_manifest",
    "get_site_state",
  ]);
  assert.equal(registered.get("get_site_state").effect, "read");
  assert.equal(registered.get("audit_manifest").effect, "read");
  assert.equal(registered.get("bookmark_entry").effect, "write");
  assert.equal(registered.get("generate_starter_manifest").effect, "write");
  assert.equal(registered.get("clear_workspace").effect, "irreversible");
});

test("BridgeActions shares only public read-only actions with callerOrigins '*'", () => {
  const registered = new Map();
  registerBridgeActions({ register: (def) => registered.set(def.name, def) });
  assert.deepEqual([...registered.keys()].sort(), ["audit_manifest", "get_site_state"]);
  for (const def of registered.values()) {
    assert.equal(def.effect, "read");
    assert.equal(def.availability, "bridge");
    assert.deepEqual(def.callerOrigins, ["*"]);
  }
  const state = registered.get("get_site_state").execute();
  assert.ok(Array.isArray(state.directory) && state.directory.length > 0);
  assert.equal(state.workspace, undefined);
});

test("App.page bookmark and clearWorkspace enforce version checks", () => {
  const initialVersion = App.page.getState().version;
  const badBookmark = App.page.setBookmark("does-not-exist", true);
  assert.equal(badBookmark.ok, false);

  const saved = App.page.setBookmark("marrow-point-pizza", true);
  assert.equal(saved.ok, true);
  assert.ok(saved.version > initialVersion);

  const staleClear = App.page.clearWorkspace(initialVersion);
  assert.equal(staleClear.ok, false);
  assert.match(staleClear.reason, /changed since it was read/i);

  const currentVersion = App.page.getState().version;
  const cleared = App.page.clearWorkspace(currentVersion);
  assert.equal(cleared.ok, true);
  assert.equal(App.page.getState().workspace.bookmarkCount, 0);

  const emptyClear = App.page.clearWorkspace(cleared.version);
  assert.equal(emptyClear.ok, false);
});
