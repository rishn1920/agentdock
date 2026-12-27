import { DIRECTORY_ENTRIES, SAMPLE_MANIFESTS, SPEC_CHECKLIST } from "./js/directory-data.js";
import { ManifestAuditor } from "./js/auditor.js";
import { ManifestGenerator } from "./js/generator.js";

/**
 * Core stateful application controller for AgentDock.
 * Both the manual UI controls and the agent's website_* actions call App.page methods,
 * so there is one single source of truth for all validation and state changes.
 */
class AgentDockPage {
  constructor() {
    this.entries = DIRECTORY_ENTRIES.map((e) => ({ ...e }));
    this.checklist = SPEC_CHECKLIST.map((c) => ({ ...c }));
    this.bookmarks = new Set(["open-agentic-web-spec"]);
    this.auditHistory = [];
    this.latestAudit = null;
    this.latestGenerated = null;
    this.version = 1;
    this.activeCategory = "all";
    this.searchQuery = "";
    this.onChange = null;
  }

  notify() {
    if (typeof this.onChange === "function") {
      this.onChange();
    }
  }

  entryIds() {
    return this.entries.map((e) => e.id);
  }

  getFilteredEntries() {
    const q = this.searchQuery.trim().toLowerCase();
    return this.entries.filter((entry) => {
      if (this.activeCategory !== "all" && entry.category !== this.activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.capabilities.some((c) => c.toLowerCase().includes(q)) ||
        entry.category.toLowerCase().includes(q)
      );
    });
  }

  getState() {
    return {
      version: this.version,
      directory: this.entries.map((e) => ({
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
      checklist: this.checklist.map((c) => ({ ...c })),
      workspace: {
        bookmarkIds: [...this.bookmarks],
        bookmarkCount: this.bookmarks.size,
        auditHistoryCount: this.auditHistory.length,
        latestAudit: this.latestAudit
          ? {
              brand: this.latestAudit.brand,
              score: this.latestAudit.score,
              grade: this.latestAudit.grade,
              failCount: this.latestAudit.failCount,
              warnCount: this.latestAudit.warnCount,
              passCount: this.latestAudit.passCount,
            }
          : null,
        latestGeneratedNetwork: this.latestGenerated?.networkName || null,
      },
      notSupported: [
        "Hosting or deploying websites directly to external cloud providers",
        "Submitting entries directly to Devpost or opening GitHub pull requests",
        "Running remote HTTP checks against sites that block browser CORS",
        "Paying for LLM inference or storing visitor API keys on a server",
      ],
    };
  }

  setBookmark(id, saved = true) {
    const entry = this.entries.find((e) => e.id === id);
    if (!entry) {
      return { ok: false, reason: `Unknown directory entry "${id}". Choose one from website_get_site_state.`, field: "id" };
    }
    const alreadySaved = this.bookmarks.has(id);
    if (saved && !alreadySaved) {
      this.bookmarks.add(id);
      this.version += 1;
      this.notify();
    } else if (!saved && alreadySaved) {
      this.bookmarks.delete(id);
      this.version += 1;
      this.notify();
    }
    return {
      ok: true,
      id,
      name: entry.name,
      saved: Boolean(saved),
      bookmarkIds: [...this.bookmarks],
      version: this.version,
    };
  }

  auditManifest(manifestJson) {
    const result = ManifestAuditor.audit(manifestJson);
    if (!result.ok) {
      return result;
    }
    this.latestAudit = result;
    this.auditHistory.unshift({
      brand: result.brand,
      score: result.score,
      grade: result.grade,
      checkedAt: result.checkedAt,
    });
    if (this.auditHistory.length > 10) {
      this.auditHistory.pop();
    }
    this.version += 1;
    this.notify();
    return {
      ok: true,
      ...result,
      version: this.version,
    };
  }

  generateStarterManifest(params) {
    const result = ManifestGenerator.generate(params || {});
    if (!result.ok) {
      return result;
    }
    this.latestGenerated = result;
    this.version += 1;
    this.notify();
    return {
      ok: true,
      networkName: result.networkName,
      frontAgent: result.frontAgent,
      buildCommand: result.buildCommand,
      manifestJson: result.manifestJson,
      headersSnippet: result.headersSnippet,
      version: this.version,
    };
  }

  checkClearWorkspace(expectedVersion) {
    if (this.bookmarks.size === 0 && this.auditHistory.length === 0 && !this.latestAudit && !this.latestGenerated) {
      return { ok: false, reason: "The workspace is already empty. Nothing to clear." };
    }
    if (typeof expectedVersion !== "number" || expectedVersion !== this.version) {
      return {
        ok: false,
        reason: `Workspace changed since it was read (expected version ${expectedVersion}, current version ${this.version}). Read website_get_site_state again first.`,
      };
    }
    return {
      ok: true,
      bookmarkCount: this.bookmarks.size,
      auditHistoryCount: this.auditHistory.length,
      version: this.version,
    };
  }

  clearWorkspace(expectedVersion) {
    const check = this.checkClearWorkspace(expectedVersion);
    if (!check.ok) {
      return check;
    }
    const removedBookmarks = this.bookmarks.size;
    const removedAudits = this.auditHistory.length;
    this.bookmarks.clear();
    this.auditHistory = [];
    this.latestAudit = null;
    this.latestGenerated = null;
    this.version += 1;
    this.notify();
    return {
      ok: true,
      removedBookmarks,
      removedAudits,
      version: this.version,
    };
  }

  bindUI() {
    if (typeof document === "undefined") return;
    const searchEl = document.querySelector("#dir-search");
    const catBtns = [...document.querySelectorAll(".filter-pill")];
    const dirGrid = document.querySelector("#directory-grid");
    const checklistEl = document.querySelector("#spec-checklist");
    const bookmarkCountEl = document.querySelector("#workspace-bookmark-count");
    const auditCountEl = document.querySelector("#workspace-audit-count");
    const versionEl = document.querySelector("#workspace-version");
    const bookmarkListEl = document.querySelector("#bookmark-list");
    const auditTextarea = document.querySelector("#audit-input");
    const auditResultEl = document.querySelector("#audit-result");
    const auditRunBtn = document.querySelector("#audit-run-btn");
    const presetValidBtn = document.querySelector("#preset-valid-btn");
    const presetRiskyBtn = document.querySelector("#preset-risky-btn");
    const genForm = document.querySelector("#generator-form");
    const genOutput = document.querySelector("#generator-output");
    const headersOutput = document.querySelector("#headers-output");
    const genCmdEl = document.querySelector("#generator-command");
    const copyManifestBtn = document.querySelector("#copy-manifest-btn");
    const exportBtn = document.querySelector("#export-workspace-btn");
    const clearBtn = document.querySelector("#clear-workspace-btn");
    const toastEl = document.querySelector("#workspace-toast");

    const showToast = (msg) => {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.classList.add("visible");
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => toastEl.classList.remove("visible"), 3200);
    };

    const escapeHtml = (str) =>
      String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const render = () => {
      // Directory cards
      if (dirGrid) {
        const filtered = this.getFilteredEntries();
        if (filtered.length === 0) {
          dirGrid.innerHTML = `<div class="empty-state">No entries match your filter. Try clearing the search box.</div>`;
        } else {
          dirGrid.innerHTML = filtered
            .map((entry) => {
              const saved = this.bookmarks.has(entry.id);
              const badgeClass = entry.category === "example" ? "badge-emerald" : entry.category === "infrastructure" ? "badge-sky" : "badge-amber";
              return `
                <article class="dir-card" data-entry-id="${escapeHtml(entry.id)}">
                  <div class="dir-card-top">
                    <span class="badge ${badgeClass}">${escapeHtml(entry.category)}</span>
                    ${entry.bridgeShared ? '<span class="badge badge-outline">Bridge Read</span>' : ""}
                  </div>
                  <h3>${escapeHtml(entry.name)}</h3>
                  <p>${escapeHtml(entry.summary)}</p>
                  <div class="chip-row">
                    ${entry.capabilities.map((c) => `<span class="chip">${escapeHtml(c)}</span>`).join("")}
                  </div>
                  <div class="dir-card-actions">
                    <button type="button" class="btn-secondary btn-bookmark" data-id="${escapeHtml(entry.id)}" data-saved="${saved}">
                      ${saved ? "Saved ★" : "Save ☆"}
                    </button>
                    <a class="btn-link" href="${escapeHtml(entry.repoUrl)}" target="_blank" rel="noopener noreferrer">Source ↗</a>
                  </div>
                </article>
              `;
            })
            .join("");

          dirGrid.querySelectorAll(".btn-bookmark").forEach((btn) => {
            btn.addEventListener("click", () => {
              const id = btn.dataset.id;
              const isSaved = btn.dataset.saved === "true";
              const res = this.setBookmark(id, !isSaved);
              if (res.ok) {
                showToast(res.saved ? `Saved "${res.name}" to workspace.` : `Removed "${res.name}" from workspace.`);
              }
            });
          });
        }
      }

      // Spec checklist
      if (checklistEl) {
        checklistEl.innerHTML = this.checklist
          .map(
            (item) => `
            <div class="spec-item">
              <code>${escapeHtml(item.title)}</code>
              <p>${escapeHtml(item.detail)}</p>
            </div>
          `
          )
          .join("");
      }

      // Workspace summary
      if (bookmarkCountEl) bookmarkCountEl.textContent = String(this.bookmarks.size);
      if (auditCountEl) auditCountEl.textContent = String(this.auditHistory.length);
      if (versionEl) versionEl.textContent = `v${this.version}`;
      if (bookmarkListEl) {
        if (this.bookmarks.size === 0) {
          bookmarkListEl.innerHTML = `<li class="muted">No saved entries yet. Bookmark one from the directory or ask the assistant.</li>`;
        } else {
          bookmarkListEl.innerHTML = [...this.bookmarks]
            .map((id) => {
              const e = this.entries.find((x) => x.id === id);
              return `<li><span>${escapeHtml(e ? e.name : id)}</span><button type="button" class="btn-text" data-remove="${escapeHtml(id)}">Remove</button></li>`;
            })
            .join("");
          bookmarkListEl.querySelectorAll("[data-remove]").forEach((btn) => {
            btn.addEventListener("click", () => this.setBookmark(btn.dataset.remove, false));
          });
        }
      }

      // Audit report
      if (auditResultEl) {
        if (!this.latestAudit) {
          auditResultEl.innerHTML = `<div class="empty-state">Load a preset or paste an <code>agent-manifest.json</code> above, then click <strong>Run Audit</strong>.</div>`;
        } else {
          const r = this.latestAudit;
          const gradeClass = r.grade === "PASS" ? "grade-pass" : r.grade === "WARN" ? "grade-warn" : "grade-fail";
          auditResultEl.innerHTML = `
            <div class="audit-header">
              <div class="score-ring ${gradeClass}">
                <strong>${r.score}</strong>
                <span>/ 100</span>
              </div>
              <div>
                <div class="audit-grade-row">
                  <span class="badge ${gradeClass}">${escapeHtml(r.grade)}</span>
                  <strong>${escapeHtml(r.brand)}</strong>
                </div>
                <p class="muted">${r.passCount} passed · ${r.warnCount} warnings · ${r.failCount} failed</p>
              </div>
            </div>
            <div class="audit-checks">
              ${r.checks
                .map(
                  (c) => `
                  <div class="audit-check check-${c.status.toLowerCase()}">
                    <span class="check-pill">${c.status}</span>
                    <div>
                      <strong>${escapeHtml(c.title)}</strong>
                      <p>${escapeHtml(c.detail)}</p>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>
          `;
        }
      }

      // Generator output
      if (this.latestGenerated) {
        if (genOutput) genOutput.textContent = this.latestGenerated.manifestJson;
        if (headersOutput) headersOutput.textContent = this.latestGenerated.headersSnippet;
        if (genCmdEl) genCmdEl.textContent = this.latestGenerated.buildCommand;
      }
    };

    this.onChange = render;

    if (searchEl) {
      searchEl.addEventListener("input", () => {
        this.searchQuery = searchEl.value;
        render();
      });
    }

    catBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeCategory = btn.dataset.category || "all";
        catBtns.forEach((b) => b.classList.toggle("active", b === btn));
        render();
      });
    });

    if (presetValidBtn && auditTextarea) {
      presetValidBtn.addEventListener("click", () => {
        auditTextarea.value = JSON.stringify(SAMPLE_MANIFESTS.valid, null, 2);
        this.auditManifest(auditTextarea.value);
      });
    }
    if (presetRiskyBtn && auditTextarea) {
      presetRiskyBtn.addEventListener("click", () => {
        auditTextarea.value = JSON.stringify(SAMPLE_MANIFESTS.risky, null, 2);
        this.auditManifest(auditTextarea.value);
      });
    }
    if (auditRunBtn && auditTextarea) {
      auditRunBtn.addEventListener("click", () => {
        const res = this.auditManifest(auditTextarea.value);
        if (!res.ok) {
          showToast(res.reason);
        } else {
          showToast(`Audit finished: ${res.score}/100 (${res.grade}).`);
        }
      });
    }

    if (genForm) {
      genForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(genForm);
        const res = this.generateStarterManifest({
          siteName: fd.get("siteName"),
          networkName: fd.get("networkName"),
          frontAgent: fd.get("frontAgent"),
          description: fd.get("description"),
          tools: fd.get("tools"),
        });
        if (!res.ok) {
          showToast(res.reason);
        } else {
          showToast(`Generated manifest for "${res.networkName}".`);
        }
      });
    }

    if (copyManifestBtn) {
      copyManifestBtn.addEventListener("click", async () => {
        const text = genOutput?.textContent || "";
        if (!text) return;
        try {
          await navigator.clipboard.writeText(text);
          showToast("Manifest JSON copied to clipboard.");
        } catch {
          showToast("Copy blocked by browser permissions.");
        }
      });
    }

    if (exportBtn) {
      exportBtn.addEventListener("click", () => {
        const blob = new Blob([JSON.stringify(this.getState().workspace, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "agentdock-workspace.json";
        a.click();
        URL.revokeObjectURL(url);
        showToast("Exported agentdock-workspace.json.");
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        const check = this.checkClearWorkspace(this.version);
        if (!check.ok) {
          showToast(check.reason);
          return;
        }
        const ok = window.confirm(
          `Clear workspace? This removes ${check.bookmarkCount} bookmark(s) and ${check.auditHistoryCount} audit snapshot(s).`
        );
        if (ok) {
          const res = this.clearWorkspace(this.version);
          if (res.ok) showToast("Workspace cleared.");
        }
      });
    }

    // Seed initial preview outputs so the Studio feels alive right on load
    if (auditTextarea && !auditTextarea.value.trim()) {
      auditTextarea.value = JSON.stringify(SAMPLE_MANIFESTS.valid, null, 2);
      this.latestAudit = ManifestAuditor.audit(auditTextarea.value);
    }
    this.latestGenerated = ManifestGenerator.generate({
      siteName: "My Agentic Site",
      networkName: "my_agentic_site",
      frontAgent: "site_assistant",
      description: "Browse public data and run actions directly in the visitor's browser.",
      tools: "get_site_state, add_bookmark",
    });

    render();
  }
}

export class App {
  static page = new AgentDockPage();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => App.page.bindUI());
  } else {
    App.page.bindUI();
  }
}
