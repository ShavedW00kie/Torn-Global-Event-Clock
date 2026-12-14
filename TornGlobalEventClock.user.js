// ==UserScript==
// @name         Torn Global Event Clock
// @namespace    https://github.com/ShavedW00kie/
// @version      1.3.7
// @description  Draggable global event countdown clock for Torn.com (Desktop & TornPDA) with granular toggles & API Cooldowns
// @author       ShavedW00kie (Torn: ThaWookie [2954173] )
// @license      BSD-3-Clause
// @homepageURL  https://github.com/ShavedW00kie
// @match        https://www.torn.com/*
// @match        https://torn.com/*
// @icon         https://raw.githubusercontent.com/ShavedW00kie/PasteByn_Public/refs/heads/main/Stopwatch%2001.png
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_addStyle
// @grant        GM_info
// @grant        GM_xmlhttpRequest
// @grant        GM_setClipboard
// @run-at       document-start
// @connect      api.torn.com
// @noframes
// ==/UserScript==

(async function (GM_info) {
    "use strict";
if (window.top!==window.self || !/^https:\/\/(www\.)?torn\.com$/.test(location.origin) || !(true)) return;

/**
 * File: userscript-debugger-module.js
 * Version: 1.0.5
 * Module ID: userscript-debugger-module
 * 2026-12-12: preserve named counters, filter private fields before clipping,
 * stop on focus loss or detach, batch watch paints and isolate debugger UI.
 * In-memory only. No network, storage, interception or independent matches.
 * Send reviewed event names, numeric counts/statuses and route templates only.
 * Never supply page text, raw responses, secrets, proxies or personal data.
 * Filters cannot identify arbitrary prose or private application identifiers.
 * Structural selectors are best effort. Review reports before sharing.
 * Limits below count UTF-16 units. Copy includes all retained entries.
 * Sample up to 8 changes per delivery, retain 40. Re-pick after replacement.
 * Host owns settings, donations and teardown. If GM_info.script.name is
 * unavailable use the literal host name. Bind once per mounted settings row.
 * Keep the toggle and Copy Logs to Clipboard beside the support controls.
 * Frozen API. log(message, level="INFO"), info/warn/error(message), clear(),
 * stopInspection() and destroy() return undefined. toggleView() returns
 * visibility. inspect(), inspectElement(node) and watchElement(node=selection)
 * return success booleans. getInspectionReport() returns plain text.
 * copy(button=null) and copyInspection(button=null) resolve to booleans.
 * Only use inspection on the page the user opened and is actively viewing.
 * Blur ends selection. Stop watch retains only selection lifecycle tracking.
 * Clipboard fallback briefly creates a read-only textarea in the page.
 * Reserved count labels are literal only as keys. Other ambiguous credential-
 * shaped names get distinct masked labels. No raw headers or stack traces.
 * Advanced Modular Userscript Debugger with optional DOM Inspector
 * Author: ShavedW00kie (Torn: ThaWookie [2954173] )
 * Namespace: https://github.com/ShavedW00kie/
 * Target: Embedded inside a Torn.com userscript IIFE (desktop and TornPDA).
 * License: BSD-3-Clause
 *
 * Copyright (c) 2026 ShavedW00kie
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 * 1. Redistributions of source code must retain the above copyright notice,
 *    this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 *    this list of conditions and the following disclaimer in the documentation
 *    and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holder nor the names of its contributors
 *    may be used to endorse or promote products derived from this software
 *    without specific prior written permission.
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
 * POSSIBILITY OF SUCH DAMAGE.
 *
 * Integration inside the host userscript's IIFE, AFTER this function definition:
 *   const MyDebug = initializeModularDebugger(GM_info.script.name);
 *   MyDebug.log("Ready");
 *   bugButton.addEventListener("click", () => MyDebug.toggleView());
 *   copyButton.addEventListener("click", function () { void MyDebug.copy(this); });
 *   // Optional: MyDebug.inspect(), MyDebug.inspectElement(element),
 *   // MyDebug.watchElement(element), MyDebug.stopInspection(), MyDebug.destroy().
 *
 * This file is a source module, not an independently installable userscript.
 * The host userscript supplies its own ==UserScript== metadata and IIFE.
 */
function initializeModularDebugger(scriptNamespace) {
    "use strict";
    if (scriptNamespace === undefined) scriptNamespace = "App";


    const randomId = (() => {
        try {
            if (typeof crypto !== "undefined" && crypto.randomUUID) {
                return crypto.randomUUID().replace(/-/g, "");
            }
        } catch (_) { /* WebView fallback. */ }
        return Math.random().toString(36).slice(2) + Date.now().toString(36);
    })();
    const id = `tw-debug-${randomId}`;
    const LIMITS = Object.freeze({
        buffer: (10 * 1024 * 1024) - (900 * 1024),
        entry: 64 * 1024,
        renderEntries: 180,
        renderChars: 128 * 1024,
        report: 15000,
        html: 6000,
        parents: 6,
        children: 12,
        nodes: 65,
        mutations: 40
    });
    const state = {
        logs: [], head: 0, length: 0, destroyed: false, 
        controls: new Map(), frames: new Set(), statuses: new Map(), resizeObserver: null,
        root: null, logArea: null, inspector: null, inspectorText: null,
        style: null, statusBar: null, highlight: null,
        panelMode: "logs", selected: null, picking: false,
        watching: false, changeLog: [],
        observer: null, parentObserver: null, uiObserver: null,
        observedBody: null, renderPending: false,
        pendingMutations: 0, mutationLogPending: false,
        viewportListeners: false, highlightPending: false
    };
    const SENSITIVE = /(?:key$|headers?|payload|postdata|requestbody|response(?!Status|Time|Code|Count)|body$|private|^form|formData|value$|^text$|pageText|innerText|textContent|html|stack|url|href|query|^data$|api[_-]?key|apikey|token|auth|authorization|cookie|secret|passwd|password|csrf|session|bearer|credential|client[_-]?secret|refresh[_-]?token|access[_-]?token)/i;
    const SAFE_ATTRIBUTES = new Set([
        "id", "class", "role", "type", "aria-expanded",
        "aria-hidden", "data-testid", "data-test", "data-role", "data-state"
    ]);

    /* ---------- Redacted, bounded logging ---------- */
    const counters = new Set(["outsideContainer", "comparisonErrors"]);
    const namespace = typeof scriptNamespace === "string" ? redact(scriptNamespace) : "App";
    function redact(value) {
        const text = String(value);
        // Drop whole credential-bearing lines, including multi-cookie tails.
        // Match each assignment name once even on long repeated input.
        const clean = /[:=]|\b(?:bearer|basic|apikey)\s/i.test(text) ?
            text.split(/\r?\n/).map(line => {
                if (/\b(?:bearer|basic|apikey)\s/i.test(line)) return "[REDACTED]";
                const assignment = /(?:^|[^\w-])([\w-]+)["']?\s*[:=]/g;
                let match;
                while ((match = assignment.exec(line))) {
                    if (SENSITIVE.test(match[1])) return "[REDACTED]";
                    assignment.lastIndex--; // Reuse the delimiter for chained assignments.
                }
                return line;
            }).join("\n") : text;
        return clean
            .replace(/(?:[a-z][\w+.-]{0,20}:\/\/|\/\/|(?:^|\s)\/[^\s?]*[?#]|\?\w+=|\b(?:data|javascript|mailto):)[^\s]*/gi, "[URL OMITTED]")
            .replace(/(^|[^A-Za-z0-9])[A-Za-z0-9]{16}(?![A-Za-z0-9])/g, "$1[POSSIBLE KEY REDACTED]");
    }
    function fieldName(result, key) {
        const base = counters.has(key) ? key : trim(redact(key), 160);
        let name = base;
        for (let i = 2; Object.prototype.hasOwnProperty.call(result, name); i++) name = base + "#" + i;
        return name;
    }

    // Does not call getters or toJSON. Proxies can still execute traps; never
    // deliberately pass hostile proxies to an in-process diagnostic function.
    function safeSerialize(value) {
        let remaining = 240;
        const path = new WeakSet();
        function visit(item, depth) {
            if (--remaining < 0) return "[Traversal limit]";
            if (typeof item === "string") return trim(redact(item), 8192);
            if (typeof item === "number" && /^\d{16}$/.test(String(item))) return "[POSSIBLE KEY REDACTED]";
            if (item === null || typeof item === "boolean" || typeof item === "number") return item;
            if (typeof item === "undefined") return "[undefined]";
            if (typeof item === "bigint" || typeof item === "symbol") return redact(item);
            if (typeof item === "function") return "[Function]";
            if (path.has(item)) return "[Circular]";
            if (depth >= 5) return "[Depth limit]";
            path.add(item);
            try {
                const result = Object.create(null);
                let count = 0;
                // Lazy stack formatting can invoke custom message/name getters.
                if (item instanceof Error) {
                    for (const key of ["name", "message"]) {
                        const d = Object.getOwnPropertyDescriptor(item, key);
                        result[key] = d && "value" in d ? visit(d.value, depth + 1) : "[Unavailable/accessor]";
                    }
                    result.stack = "[REDACTED]";
                }
                if (typeof Node === "function" && item instanceof Node) return "[DOM omitted]";
                // for-in permits early exit without allocating Object.keys for
                // every property. Reflection itself is not a hard time limit.
                for (const key in item) {
                    if (!Object.prototype.hasOwnProperty.call(item, key)) continue;
                    if (++count > 40 || remaining <= 0) { result["[Truncated]"] = true; break; }
                    const descriptor = Object.getOwnPropertyDescriptor(item, key);
                    if (item instanceof Error && ["name", "message", "stack"].includes(key)) continue;
                    result[fieldName(result, key)] = SENSITIVE.test(key) ? "[REDACTED]"
                        : descriptor && "value" in descriptor ? visit(descriptor.value, depth + 1) : "[Accessor omitted]";
                }
                return result;
            } catch (_) { return "[Unserializable]"; }
            finally { path.delete(item); }
        }
        try {
            if (typeof value === "string") return trim(redact(value), LIMITS.entry);
            return JSON.stringify(visit(value, 0));
        } catch (_) { return "[Unserializable]"; }
    }
    function scheduleFrame(callback) {
        if (state.destroyed) return;
        if (typeof requestAnimationFrame !== "function") { callback(); return; }
        const handle = requestAnimationFrame(() => {
            state.frames.delete(handle);
            if (!state.destroyed) callback();
        });
        state.frames.add(handle);
    }
    function trim(text, max) {
        text = String(text);
        return text.length > max ? `${text.slice(0, Math.max(0, max - 17))}[TRUNCATED]` : text;
    }
    function log(message, level = "INFO") {
        if (state.destroyed) return;
        const label = typeof level === "string" && /^(INFO|WARN|ERROR|DEBUG)$/i.test(level) ? level.toUpperCase() : "INFO";
        const timestamp = new Date().toISOString();
        const entry = trim(`[${timestamp}] [${label}] ${safeSerialize(message)}`, LIMITS.entry);
        const size = entry.length + 1;
        while (state.head < state.logs.length && state.length + size > LIMITS.buffer) {
            state.length -= state.logs[state.head].length + 1;
            state.logs[state.head++] = null; // Release pruned strings immediately.
        }
        if (state.head > 2048) { state.logs = state.logs.slice(state.head); state.head = 0; }
        state.logs.push(entry);
        state.length += size;
        queueRender();
    }
    const info = message => log(message, "INFO");
    const warn = message => log(message, "WARN");
    const error = message => log(message, "ERROR");
    function clear() {
        state.logs.length = 0;
        state.head = 0;
        state.length = 0;
        renderLogs();
    }
    function queueRender() {
        if (!state.logArea || !state.root || state.root.hidden || state.panelMode !== "logs") return;
        if (state.renderPending) return;
        state.renderPending = true;
        scheduleFrame(() => { state.renderPending = false; renderLogs(); });
    }
    function renderLogs() {
        if (state.destroyed || !state.root || state.root.hidden || !state.logArea || !state.logArea.isConnected || state.panelMode !== "logs") return;
        const subset = [];
        let chars = 0;
        for (let i = state.logs.length - 1; i >= state.head && subset.length < LIMITS.renderEntries; i--) {
            if (chars + state.logs[i].length + 1 > LIMITS.renderChars) break;
            subset.unshift(state.logs[i]); chars += state.logs[i].length + 1;
        }
        const skipped = state.logs.length - state.head - subset.length;
        state.logArea.textContent = (skipped ? `[${skipped} earlier entries retained for copying]\n` : "") + subset.join("\n");
        state.logArea.scrollTop = state.logArea.scrollHeight;
    }

    /* ---------- Clipboard (Tampermonkey, TornPDA, browser) ---------- */
    function copyFallback(text) {
        if (!document.body) return false;
        const input = document.createElement("textarea");
        const previousFocus = document.activeElement;
        const selection = typeof window.getSelection === "function" ? window.getSelection() : null;
        const ranges = [];
        if (selection) for (let i = 0; i < selection.rangeCount; i++) ranges.push(selection.getRangeAt(i).cloneRange());
        let caret = null;
        try { if (previousFocus && typeof previousFocus.selectionStart === "number") caret = [previousFocus.selectionStart, previousFocus.selectionEnd, previousFocus.selectionDirection]; } catch (_) {}
        markUI(input);
        input.value = text;
        input.readOnly = true;
        input.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;z-index:-1";
        try {
            document.body.appendChild(input);
            input.focus();
            input.select();
            input.setSelectionRange(0, text.length);
            return Boolean(document.execCommand("copy"));
        } catch (_) { return false; }
        finally {
            input.remove();
            try { if (previousFocus && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
                if (caret) previousFocus.setSelectionRange(...caret);
                else if (selection) { selection.removeAllRanges(); ranges.forEach(range => selection.addRange(range)); } } catch (_) { /* Non-focusable element. */ }
        }
    }
    async function writeClipboard(text) {
        try {
            if (typeof GM_setClipboard === "function") {
                if (await Promise.resolve(GM_setClipboard(text, "text")) !== false) return true;
            }
        } catch (_) { /* Try modern manager. */ }
        try {
            if (typeof GM !== "undefined" && typeof GM.setClipboard === "function") {
                if (await GM.setClipboard(text, "text") !== false) return true;
            }
        } catch (_) { /* Try browser APIs. */ }
        try {
            if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
                return true;
            }
        } catch (_) { /* Restricted WebView. */ }
        return copyFallback(text);
    }
    function showCopyResult(button, result) {
        if (state.destroyed || !button || !button.isConnected) return;
        let saved = state.statuses.get(button);
        if (saved) clearTimeout(saved.timer);
        else saved = { nodes: Array.from(button.childNodes), timer: null };
        button.textContent = result;
        // This timer is only UI feedback, never element discovery or polling.
        saved.timer = setTimeout(() => {
            button.replaceChildren(...saved.nodes);
            state.statuses.delete(button);
        }, 1300);
        state.statuses.set(button, saved);
    }
    async function copy(button = null) {
        if (!active()) return false;
        const text = state.logs.slice(state.head).join("\n");
        if (!text) { showCopyResult(button, "Empty"); return false; }
        const success = await writeClipboard(text);
        showCopyResult(button, success ? "Copied!" : "Failed");
        if (!success) warn("Clipboard unavailable. Open debugger to select and copy manually.");
        return success;
    }

    /* ---------- Safe DOM descriptions ---------- */
    function isElement(node) { return Boolean(node && node.nodeType === 1 && node.tagName); }
    function tag(node) { return isElement(node) ? redact(node.tagName.toLowerCase()) : "(none)"; }
    function safeToken(name) {
        return /^[\w-]+$/.test(name) && !SENSITIVE.test(name) && redact(name) === name;
    }
    function firstChildren(element) {
        const list = [];
        for (let child = element.firstElementChild; child && list.length < LIMITS.children; child = child.nextElementSibling) {
            if (!isOurUI(child)) list.push(child);
        }
        return list;
    }
    function describe(node) {
        if (!isElement(node) || isOurUI(node)) return "(none)";
        let text = tag(node);
        const nodeId = node.getAttribute("id");
        if (nodeId && safeToken(nodeId)) text += `#${trim(redact(nodeId), 50)}`;
        const classes = Array.from(node.classList || []).filter(name => safeToken(name)).slice(0, 3);
        if (classes.length) text += "." + classes.map(name => trim(redact(name), 48)).join(".");
        return trim(text, 180);
    }
    function selectorSegment(node) {
        if (!isElement(node)) return "";
        const nodeId = node.getAttribute("id");
        if (nodeId && /^[A-Za-z_][\w-]{0,60}$/.test(nodeId) && safeToken(nodeId)) {
            return `#${nodeId}`;
        }
        let part = tag(node);
        const classNames = Array.from(node.classList || [])
            .filter(name => /^[A-Za-z_][\w-]{0,45}$/.test(name) && safeToken(name))
            .slice(0, 2);
        part += classNames.map(name => `.${name}`).join("");
        if (node.parentElement) {
            const same = Array.from(node.parentElement.children).filter(sibling => sibling.tagName === node.tagName);
            if (same.length > 1) part += `:nth-of-type(${same.indexOf(node) + 1})`;
        }
        return part;
    }
    function makeSelector(element) {
        const segments = [];
        let current = element;
        for (let step = 0; step < LIMITS.parents && isElement(current); step++) {
            const segment = selectorSegment(current);
            segments.unshift(segment);
            if (segment.startsWith("#")) break;
            current = current.parentElement;
        }
        const selector = segments.join(" > ");
        if (selector.length > 500) return "(selector exceeds safe length)";
        if (redact(selector) !== selector) return "(selector omitted: possible credential)";
        return selector;
    }
    function safeAttributeText(element) {
        const result = [];
        if (!isElement(element)) return "";
        for (const attr of Array.from(element.attributes || [])) {
            if (!SAFE_ATTRIBUTES.has(attr.name) || SENSITIVE.test(attr.name)) continue;
            if (!attr.value.split(/\s+/).every(safeToken)) continue;
            if (attr.name !== "class" && /\s/.test(attr.value)) continue;
            result.push(`${attr.name}="${escapeHTML(trim(redact(attr.value), 90))}"`);
            if (result.length >= 8) break;
        }
        return result.length ? ` ${result.join(" ")}` : "";
    }
    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        })[character]);
    }
    function structuralHTML(element) {
        let budget = LIMITS.nodes;
        const skip = /^(script|style|noscript|template|iframe|object|embed)$/i;
        function recurse(node, depth) {
            if (!isElement(node) || budget-- <= 0) return "";
            const name = tag(node);
            const open = `<${name}${safeAttributeText(node)}>`;
            if (skip.test(name)) return `${open}[contents omitted]</${name}>`;
            if (depth >= 2) return `${open}[descendants omitted]</${name}>`;
            const kids = firstChildren(node);
            const nested = kids.map(child => recurse(child, depth + 1)).join("\n");
            const note = node.children.length > LIMITS.children ? "\n[additional children omitted]" : "";
            return `${open}${nested ? `\n${nested}${note}\n` : "[text omitted]"}</${name}>`;
        }
        return trim(recurse(element, 0), LIMITS.html);
    }
    function reactRootHint(element) {
        let node = element;
        for (let i = 0; i < LIMITS.parents && isElement(node); i++, node = node.parentElement) {
            const candidateId = node.getAttribute("id") || "";
            if (/^(?:react-root|root|__next)$/i.test(candidateId) || node.hasAttribute("data-reactroot")) {
                return `${describe(node)} (heuristic only)`;
            }
        }
        return "Not detected (does not rule out React)";
    }
    function getInspectionReport() {
        const element = state.selected;
        if (!active() || !isElement(element) || !element.isConnected) return "No element selected.";
        const ancestors = [];
        let ancestor = element.parentElement;
        for (let i = 0; i < LIMITS.parents && isElement(ancestor); i++, ancestor = ancestor.parentElement) {
            ancestors.push(`  ${i + 1}. ${describe(ancestor)}`);
        }
        const children = firstChildren(element)
            .map((child, index) => `  ${index + 1}. ${describe(child)}`);
        const page = typeof location !== "undefined" && location.hostname === "www.torn.com"
            ? "www.torn.com" : "(origin omitted)";
        return trim([
            `DOM INSPECTION | ${redact(namespace)}`,
            `Time: ${new Date().toISOString()}`,
            `Page (path and query omitted): ${redact(page)}`,
            `Selected: ${describe(element)}`,
            `Connected: ${element.isConnected}`,
            `Selector (best effort): ${makeSelector(element)}`,
            `React container hint: ${reactRootHint(element)}`,
            `Parent chain:\n${ancestors.join("\n") || "  (none)"}`,
            `Immediate children (${element.children.length}):\n${children.join("\n") || "  (none)"}`,
            `Sibling context: previous=${describe(element.previousElementSibling)}, next=${describe(element.nextElementSibling)}`,
            `Structural preview (text nodes, form values, URLs and scripts omitted; review attributes before sharing):\n${structuralHTML(element)}`,
            `Recent observed mutations (${state.changeLog.length}):\n${state.changeLog.join("\n") || "  (none)"}`
        ].join("\n\n"), LIMITS.report);
    }

    /* ---------- On-demand DOM selection and mutation watch ---------- */
    function active() {
        return !state.destroyed && typeof document !== "undefined" && !document.hidden &&
            (typeof document.hasFocus !== "function" || document.hasFocus());
    }
    function markUI(node) { node.setAttribute("data-tw-debug-ui", ""); }
    function isOurUI(node) {
        return Boolean(isElement(node) && ((node.closest && node.closest("[data-tw-debug-ui]")) ||
            (state.root && state.root.contains(node)) || node === state.highlight));
    }
    function leavePage() {
        if (state.selected || state.picking || state.panelMode === "inspect") stopInspection();
    }
    function onVisibility() { if (!active()) leavePage(); }
    function ensureHighlight() {
        if (state.destroyed || !state.selected || !state.root || state.root.hidden || state.panelMode !== "inspect") return null;
        if (state.highlight && state.highlight.isConnected) return state.highlight;
        if (!document.body) return null;
        const node = document.createElement("div");
        markUI(node);
        node.setAttribute("aria-hidden", "true");
        node.style.cssText = "position:fixed;pointer-events:none;z-index:2147483646;border:2px solid #00dbff;box-shadow:0 0 0 1px #001e28;box-sizing:border-box;display:none";
        document.body.appendChild(node);
        state.highlight = node;
        return node;
    }
    function updateHighlight() {
        if (!active()) return;
        const marker = ensureHighlight();
        if (!marker) return;
        const node = state.selected;
        if (!isElement(node) || !node.isConnected || !state.root || state.root.hidden || state.panelMode !== "inspect") {
            marker.style.display = "none";
            return;
        }
        const rect = node.getBoundingClientRect();
        marker.style.display = "block";
        marker.style.top = `${rect.top}px`;
        marker.style.left = `${rect.left}px`;
        marker.style.width = `${rect.width}px`;
        marker.style.height = `${rect.height}px`;
    }
    function onViewportChanged() {
        if (state.destroyed || !state.selected || state.highlightPending || state.panelMode !== "inspect") return;
        state.highlightPending = true;
        scheduleFrame(() => {
            state.highlightPending = false;
            updateHighlight();
        });
    }
    function setViewportListeners(enable) {
        if (typeof window === "undefined" || enable === state.viewportListeners) return;
        state.viewportListeners = enable;
        const method = enable ? "addEventListener" : "removeEventListener";
        window[method]("blur", leavePage);
        window[method]("pagehide", leavePage);
        document[method]("visibilitychange", onVisibility);
        window[method]("scroll", onViewportChanged, true);
        window[method]("resize", onViewportChanged);
    }
    function removeHighlight() {
        if (state.highlight) { state.highlight.remove(); state.highlight = null; }
    }
    function updateInspector() {
        if (!state.inspectorText || !active() || state.panelMode !== "inspect") return;
        state.inspectorText.textContent = state.selected ? trim([
            `Selected: ${describe(state.selected)}`,
            `Parent: ${describe(state.selected.parentElement)}`,
            `Children: ${state.selected.children.length}`,
            `Selector: ${makeSelector(state.selected)}`,
            `Connected: ${state.selected.isConnected}`,
            `Watch: ${state.watching ? "ON" : "OFF"} | Changes: ${state.changeLog.length}`
        ].join("\n"), 1100) : "Tap Pick, then tap a Torn page element.\nNo page data is collected until inspection is used.";
        if (state.statusBar) state.statusBar.textContent = state.picking ? "PICK MODE: tap a page element or press Esc" : "Inspector idle";
        updateHighlight();
    }
    function suppressPickAction(event) {
        if (isOurUI(event.target)) return;
        event.stopImmediatePropagation();
        // Preserve the browser synthetic click needed for tap selection.
    }
    function onPickClick(event) {
        if (isOurUI(event.target)) return;
        // Capture before Torn/React click handlers so selecting a link does not navigate.
        event.preventDefault();
        event.stopImmediatePropagation();
        if (isElement(event.target)) inspectElement(event.target);
        stopPicker();
    }
    function onPickKey(event) {
        if (event.key === "Escape") {
            event.stopImmediatePropagation();
            event.preventDefault();
            stopPicker();
            updateInspector();
        }
    }
    function startPicker() {
        if (!active() || !state.root || !state.root.isConnected || state.root.hidden || state.picking) return;
        state.picking = true;
        document.addEventListener("click", onPickClick, true);
        ["pointerdown", "pointerup", "touchstart", "touchend", "mousedown", "mouseup"].forEach(type => document.addEventListener(type, suppressPickAction, { capture: true, passive: false }));
        document.addEventListener("keydown", onPickKey, true);
        updateInspector();
    }
    function stopPicker() {
        if (!state.picking) return;
        state.picking = false;
        document.removeEventListener("click", onPickClick, true);
        ["pointerdown", "pointerup", "touchstart", "touchend", "mousedown", "mouseup"].forEach(type => document.removeEventListener(type, suppressPickAction, true));
        document.removeEventListener("keydown", onPickKey, true);
        updateInspector();
    }
    function stopWatch() {
        if (state.observer) state.observer.disconnect();
        state.observer = null;
        state.watching = false;
        state.pendingMutations = 0;
        updateInspector();
    }
    function handleMutations(mutations) {
        if (!active()) { leavePage(); return; }
        if (!state.watching || !state.selected) return;
        const stamp = new Date().toISOString();
        let changed = 0;
        for (const mutation of mutations) {
            if (changed >= 8) break;
            if (isOurUI(mutation.target)) continue;
            if (mutation.type === "childList" &&
                Array.prototype.every.call(mutation.addedNodes, isOurUI) &&
                Array.prototype.every.call(mutation.removedNodes, isOurUI)) continue;
            const detail = mutation.type === "characterData" ? "text node changed (content omitted)" : mutation.type === "attributes"
                ? `attribute ${mutation.attributeName} on ${describe(mutation.target)}`
                : `childList (+${mutation.addedNodes.length}/-${mutation.removedNodes.length}) on ${describe(mutation.target)}`;
            state.changeLog.push(`[${stamp}] ${detail}`);
            changed++;
        }
        while (state.changeLog.length > LIMITS.mutations) state.changeLog.shift();
        if (changed) {
            state.pendingMutations += changed;
            if (!state.mutationLogPending) {
                state.mutationLogPending = true;
                scheduleFrame(() => {
                    state.mutationLogPending = false;
                    const count = state.pendingMutations;
                    state.pendingMutations = 0;
                    if (!active()) { leavePage(); return; }
                    if (count && state.watching) updateInspector();
                    if (count && state.watching) log(`DOM watch: ${count} sampled change(s) near ${describe(state.selected)}`, "DEBUG");
                });
            }
        }
        checkSelection();
    }
    function parentOf(node) {
        return node.parentNode || (node.nodeType === 11 ? node.host : null);
    }
    function checkSelection() {
        if (!state.selected) return;
        if (!active()) { leavePage(); return; }
        if (!state.selected.isConnected || isOurUI(state.selected)) {
            warn("DOM selection detached or replaced. Pick again.");
            stopInspection();
        } else if (state.ancestors.some((node, i) => node !==
            parentOf(i ? state.ancestors[i - 1] : state.selected))) {
            observeParents();
        }
    }
    function observeParents() {
        if (state.parentObserver) state.parentObserver.disconnect();
        state.ancestors = [];
        if (!state.selected || typeof MutationObserver === "undefined") return;
        state.parentObserver = new MutationObserver(records => {
            if (state.watching) handleMutations(records);
            else checkSelection();
        });
        for (let node = state.selected.parentNode; node; node = parentOf(node)) {
            state.ancestors.push(node);
            state.parentObserver.observe(node, { childList: true });
        }
    }
    function watchElement(element = state.selected) {
        if (!active() || !isElement(element) || isOurUI(element) || !element.isConnected || element === document.documentElement || element === document.body) {
            warn("DOM watch requires a specific element, not the document root/body.");
            return false;
        }
        if (typeof MutationObserver === "undefined") {
            warn("MutationObserver is unavailable in this WebView.");
            return false;
        }
        stopWatch();
        if (element !== state.selected && !inspectElement(element)) return false;
        state.changeLog.length = 0;
        // Observe the chosen subtree and direct child lists along its ancestor chain.
        state.observer = new MutationObserver(handleMutations);
        state.observer.observe(element, {
            attributes: true, childList: true, characterData: true, subtree: true,
            attributeFilter: ["class", "id", "role", "aria-expanded", "hidden", "disabled", "data-state"]
        });
        state.watching = true;
        info(`DOM watch enabled: ${describe(element)}`);
        updateInspector();
        return true;
    }
    function moveSelection(direction) {
        const selected = state.selected;
        if (!isElement(selected)) return;
        const next = direction === "parent" ? selected.parentElement : selected.firstElementChild;
        if (next && next !== document.body && next !== document.documentElement) inspectElement(next);
    }
    function inspectElement(element) {
        if (!active() || !isElement(element) || !element.isConnected || (element.ownerDocument && element.ownerDocument !== document) || isOurUI(element) || !ensureUI()) return false;
        if (state.watching && state.selected !== element) stopWatch();
        state.selected = element;
        observeParents();
        if (state.resizeObserver) state.resizeObserver.disconnect();
        if (typeof ResizeObserver === "function") {
            state.resizeObserver = new ResizeObserver(onViewportChanged);
            state.resizeObserver.observe(element);
        }
        state.changeLog.length = 0;
        showPanel("inspect");
        info(`DOM selected: ${describe(element)} | ${makeSelector(element)}`);
        return true;
    }
    function inspect() {
        if (!active() || !showPanel("inspect")) return false;
        startPicker();
        return true;
    }
    function stopInspection() {
        stopPicker();
        stopWatch();
        state.selected = null;
        if (state.parentObserver) state.parentObserver.disconnect();
        state.parentObserver = null;
        state.ancestors = [];
        if (state.resizeObserver) state.resizeObserver.disconnect();
        state.resizeObserver = null;
        state.changeLog.length = 0;
        removeHighlight();
        setViewportListeners(false);
        if (!state.destroyed && state.root && state.root.isConnected && !state.root.hidden) showPanel("logs");
        state.panelMode = "logs";
        if (state.inspectorText) state.inspectorText.textContent = "";
    }
    async function copyInspection(button = null) {
        if (state.destroyed) return false;
        if (!active() || !state.selected || !state.selected.isConnected) { showCopyResult(button, "No selection"); return false; }
        const result = await writeClipboard(getInspectionReport());
        showCopyResult(button, result ? "Copied!" : "Failed");
        return result;
    }

    /* ---------- Compact UI, created on first use ---------- */
    function createButton(text, label, handler) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = text;
        button.title = label;
        button.setAttribute("aria-label", label);
        button.className = `${id}-btn`;
        button.addEventListener("click", handler);
        state.controls.set(button, handler);
        return button;
    }
    function ensureStyles() {
        if (state.destroyed) return;
        if (state.style && state.style.isConnected) return;
        if (!document.head && !document.body) return;
        const style = document.createElement("style");
        markUI(style);
        style.id = `${id}-styles`;
        style.textContent = `
          @keyframes ${id}-reset {from{opacity:.7}to{opacity:1}}
          .${id}-flash{animation:${id}-reset 1.3s ease 1}
          #${id}{position:fixed;right:12px;bottom:12px;width:min(430px,calc(100vw - 24px));
            height:320px;max-height:70vh;display:flex;flex-direction:column;gap:8px;padding:10px;
            background:#191919;color:#e2ffe7;border:1px solid #46db85;border-radius:8px;
            box-shadow:0 6px 25px #0009;box-sizing:border-box;font:12px/1.45 monospace;
            z-index:2147483647;touch-action:manipulation}
          #${id}[hidden],#${id} [hidden]{display:none!important}
          #${id} button{font:11px/1.2 sans-serif;min-height:30px;cursor:pointer}
          #${id} .${id}-btn{border:1px solid #616161;border-radius:4px;background:#292929;
            color:#fff;padding:6px;touch-action:manipulation}
          #${id} .${id}-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:4px}
          #${id} .${id}-title{font-weight:bold;flex:1 1 120px;min-width:0;overflow:hidden;text-overflow:ellipsis}
          #${id} .${id}-body{flex:1;min-height:0;overflow:auto;white-space:pre-wrap;
            overflow-wrap:anywhere;user-select:text}
          #${id} .${id}-actions{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:5px}
          #${id} .${id}-status{font-size:11px;color:#ace3fc}
          #${id} button:focus-visible{outline:2px solid #91dfff;outline-offset:2px}
          @media(max-width:480px){#${id}{right:8px;bottom:8px;width:calc(100vw - 16px);
            height:290px;font-size:11px}}
          @media(prefers-reduced-motion:reduce){.${id}-flash{animation:none}}
        `;
        (document.head || document.body).appendChild(style);
        state.style = style;
    }
    function ensureUI() {
        if (state.destroyed || typeof document === "undefined") return false;
        if (state.root && state.root.isConnected && state.observedBody === document.body) { ensureStyles(); return true; }
        if (state.root && !state.uiObserver && state.root.isConnected) { ensureStyles(); return true; }
        if (state.root) releasePanel();
        if (!document.body) return false;
        ensureStyles();
        const root = document.createElement("section");
        markUI(root);
        root.id = id;
        root.hidden = true;
        root.setAttribute("aria-label", `Debug console: ${namespace}`);
        const toolbar = document.createElement("div");
        toolbar.className = `${id}-toolbar`;
        const title = document.createElement("span");
        title.className = `${id}-title`;
        title.textContent = `🪲 ${namespace}`;
        toolbar.append(title,
            createButton("Copy", "Copy logs", function () { void copy(this); }),
            createButton("Clear", "Clear logs", clear),
            createButton("🔍", "Inspect Torn DOM element", inspect),
            createButton("Hide", "Hide debugger", () => toggleView()));
        const logArea = document.createElement("pre");
        logArea.className = `${id}-body`;
        logArea.style.margin = "0";
        const inspector = document.createElement("div");
        inspector.className = `${id}-body`;
        inspector.hidden = true;
        const actions = document.createElement("div");
        actions.className = `${id}-actions`;
        actions.append(
            createButton("Pick", "Pick element by tapping it", startPicker),
            createButton("↑ Parent", "Inspect parent element", () => moveSelection("parent")),
            createButton("↓ Child", "Inspect first child element", () => moveSelection("child")),
            createButton("Watch", "Watch selected element for DOM mutations", () => { watchElement(); }),
            createButton("Stop watch", "Stop recording changes", stopWatch),
            createButton("Copy DOM", "Copy sanitized DOM report", function () { void copyInspection(this); }),
            createButton("Exit", "Close inspector", stopInspection));
        const status = document.createElement("div");
        status.className = `${id}-status`;
        const details = document.createElement("pre");
        details.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere;margin:5px 0;font:inherit";
        inspector.append(actions, status, details);
        root.append(toolbar, logArea, inspector);
        document.body.appendChild(root);
        Object.assign(state, { root, logArea, inspector, inspectorText: details, statusBar: status });
        attachUIObserver();
        return true;
    }
    function releasePanel() {
        if (state.uiObserver) state.uiObserver.disconnect();
        state.uiObserver = state.observedBody = null;
        for (const [button, handler] of state.controls) {
            button.removeEventListener("click", handler);
            const saved = state.statuses.get(button);
            if (saved) {
                clearTimeout(saved.timer);
                button.replaceChildren(...saved.nodes);
                state.statuses.delete(button);
            }
        }
        state.controls.clear();
        stopInspection();
        if (state.root) state.root.remove();
        state.root = state.logArea = state.inspector = state.inspectorText = state.statusBar = null;
    }
    function attachUIObserver() {
        if (typeof MutationObserver === "undefined" || !document.body) return;
        if (state.uiObserver) state.uiObserver.disconnect();
        // Only direct children of body, not the constantly changing React subtree.
        state.uiObserver = new MutationObserver(() => {
            if (state.root && (!state.root.isConnected || state.observedBody !== document.body)) {
                releasePanel();
            }
        });
        state.uiObserver.observe(document.body, { childList: true });
        if (document.documentElement) state.uiObserver.observe(document.documentElement, { childList: true });
        state.observedBody = document.body;
    }
    function showPanel(panel) {
        if (!ensureUI()) return false;
        state.root.hidden = false;
        state.panelMode = panel;
        setViewportListeners(panel === "inspect");
        state.logArea.hidden = panel !== "logs";
        state.inspector.hidden = panel !== "inspect";
        if (panel === "logs") renderLogs();
        else updateInspector();
        return true;
    }
    function toggleView() {
        if (!ensureUI()) return false;
        if (!state.root.hidden) {
            // A hidden debugger must not keep an active DOM picker or watch.
            stopInspection();
            state.root.hidden = true;
            return false;
        }
        showPanel("logs");
        return true;
    }

    function destroy() {
        if (state.destroyed) return;
        state.destroyed = true;
        releasePanel();

        for (const handle of state.frames) {
            if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(handle);
        }
        state.frames.clear();
        for (const [button, saved] of state.statuses) {
            clearTimeout(saved.timer);
            button.replaceChildren(...saved.nodes);
        }
        state.statuses.clear();
        if (state.style) state.style.remove();
        removeHighlight();
        state.root = state.logArea = state.inspector = state.inspectorText = state.statusBar = state.style = null;
        clear();
    }

    return Object.freeze({
        log, info, warn, error, copy, clear, toggleView,
        inspect, inspectElement, watchElement, stopInspection,
        getInspectionReport, copyInspection, destroy
    });
}


    // Initialize Debugger Module
    const SCRIPT_NAME = (typeof GM_info !== "undefined" && GM_info.script) ? GM_info.script.name : 'Torn Global Event Clock';
    const SCRIPT_VERSION = (typeof GM_info !== "undefined" && GM_info.script) ? GM_info.script.version : "1.3.7";
    const MyDebug = initializeModularDebugger(GM_info.script.name);
/* W00kie Command Deck 1.0.0 | Client 1.0.0 | Debugger 1.0.5 | Donation UI 1.4 (inline tip) | API Master Codex 1.0.1 | Usage Guide 1.0.1 | OpenAPI 6.24.1 */
/* Local lifecycle for the host. Only public capabilities cross the DOM. */
let wd=null, wdShared=false, wdSlot=null, wdTip=null;
function wdLocal(target) {
    if (target) wdSlot = target;
    if (wdShared || !wdSlot) {wdTip?.remove();return;}
    if (!wdTip) wdTip = deckSupport('clock');
    if (wdTip.parentNode!==wdSlot) wdSlot.append(wdTip);
    return wdTip;
}
function wdJoin(render, info, change) {
    if(wd){wd.refresh();return;}
    wd=createDeckClient('clock', MyDebug, render, joined=>{
        wdShared=joined;wdLocal();change?.(joined);
    },info);
}
function wdRemove(){
    wd?.destroy();wd=null;wdShared=false;wdTip?.remove();wdSlot=null;
}
function wdReport(ok) {
    if(!wd?.mounted)return;
    const msg=document.querySelector('#wdc-host .wdc-status');
    if(msg){msg.textContent=ok?'Settings saved':'Could not save. Check storage.';msg.classList.toggle('wdc-warn',!ok);}
}
function wdActive(){
    return !document.hidden && (typeof document.hasFocus!=='function'||document.hasFocus());
}

/* W00kie Command Deck client 1.0.0 | BSD-3-Clause | ShavedW00kie
 * An owner offers its existing settings element on the current route.
 * Events have no payload. No settings, authentication or network operations via events. */
function createDeckClient(id, debug, provide, after, describe) {
    "use strict";
    if(!/^[a-z][a-z0-9-]{0,23}$/.test(id))throw TypeError('Invalid Deck client ID');
    const doc = document, marker = doc.createElement("span");
    const findHub = () => doc.getElementById("wdc-host");
    marker.hidden = true;
    marker.dataset.wdcClient = id;
    marker.dataset.wdcProtocol = "1";
    let node, origin, restore, host, claimed = false, ownDebug, opened = false, busy = false;
    const send = name => marker.dispatchEvent(new Event("wdc:" + name, {bubbles:true}));
    function release() {
        if (!node) return;
        const old = node;
        node = null;
        try {
            delete old.dataset.wdcPanel;
            if (origin?.parentNode?.isConnected) origin.replaceWith(old);
            else if (!old.isConnected || old.closest("#wdc-host")) doc.body.append(old);
            origin?.remove();
            restore?.();
        } finally {
            origin = restore = null;
            ownDebug?.remove();
            ownDebug = null;
            delete marker.dataset.wdcMounted;
            opened = false;
        }
    }
    function attach() {
        if (busy) return;
        const hub = findHub();
        const slot = hub?.querySelector('[data-wdc-slot="' + id + '"]');
        const valid = hub?.dataset.wdcHub === "1" && hub.parentNode === doc.body && marker.isConnected &&
            marker.dataset.wdcProtocol==='1' && !!hub.querySelector('[data-wdc-owner-tools]');
        if (!valid || !slot || node && !slot.contains(node)) release();
        if (claimed !== valid || host !== hub) {
            host = hub; claimed = !!valid;
            marker.toggleAttribute('data-wdc-joined', claimed);
            after?.(claimed);
        }
        if (!valid || !slot || node) return;
        busy = true;
        try {
            const item = provide();
            if (!item || !item.panel || item.panel.ownerDocument !== doc || item.panel.contains(hub)) return;
            node = item.panel;
            restore = item.restore;
            if (node.parentNode) {
                origin = doc.createComment('Settings return point');
                node.before(origin);
            }
            node.dataset.wdcPanel = id;
            slot.append(node);
            item.show?.();
            const bar = hub.querySelector('[data-wdc-owner-tools]');
            if (bar) {
                ownDebug = deckDebugControls(debug);
                bar.append(ownDebug);
            }
            marker.dataset.wdcMounted = '1';
            opened = true;
        } catch (_) {
            release();
            debug.log({event:'Settings mount failed'},'WARN');
        } finally { busy = false; }
    }
    function publish() {
        if (!doc.body) return;
        if (!marker.isConnected) doc.body.append(marker);
        if (describe) {
            let state;
            try { state = describe(); } catch (_) {}
            if (['session','configured','missing','partial','ready','paused','external'].includes(state) && marker.dataset.wdcAccess !== state)
                marker.dataset.wdcAccess = state;
        }
        attach();
        send("ready");
    }
    function select() {
        if (busy || !findHub() || !marker.isConnected) return false;
        send('select');
        return !!node && opened && node.isConnected;
    }
    function close() { if (!node || busy) return false; send('close'); return !node; }
    const observer = new MutationObserver(records=>{
        if (!marker.isConnected || host !== findHub() || (node && !node.isConnected)) publish();
    });
    function start(){
        if (!doc.body) return;
        if (doc.querySelector('[data-wdc-client="'+id+'"]')) return;
        marker.addEventListener('wdc:layout', attach);
        marker.addEventListener('wdc:query', publish);
        observer.observe(doc.body,{childList:true});
        publish();
    }
    function destroy(){
        doc.removeEventListener('DOMContentLoaded',start);
        observer.disconnect();
        release();
        marker.removeEventListener('wdc:layout',attach);
        marker.removeEventListener('wdc:query',publish);
        marker.remove();
        doc.dispatchEvent(new Event('wdc:removed'));
    }
    if(doc.body) start(); else doc.addEventListener('DOMContentLoaded',start,{once:true});
    return {select,close,refresh:publish,destroy,get active(){return claimed},get mounted(){return !!node}};
}
function deckDebugControls(debug) {
    const group=document.createElement('span');
    group.className='wdc-diag';
    function action(label,call){
        const b=document.createElement('button');
        b.type='button';
        b.textContent=label;
        b.addEventListener('click',function(event){
            if(event.isTrusted) call.call(this);
        });
        group.append(b);
        return b;
    }
    action('View logs',()=>debug.toggleView());
    action('📋 Copy Logs to Clipboard',function(){ void debug.copy(this); });
    return group;
}
function deckPanel(panel, extra) {
    if(!panel) return null;
    const before = [panel.hidden,panel.getAttribute("aria-hidden"),panel.classList.contains('open'),panel.open];
    return {panel,show(){
        panel.hidden=false;
        panel.removeAttribute("aria-hidden");
        if(panel.tagName==='DETAILS')panel.open=true;
        panel.classList.add('open');
        extra?.(true);
    },restore(){
        panel.hidden=before[0];
        if(before[1]!==null)panel.setAttribute('aria-hidden',before[1]);
        if(panel.tagName==='DETAILS')panel.open=before[3];
        panel.classList.toggle('open',before[2]);
        extra?.(false);
    }};
}

// Donation UI Module 1.4, inline in-game option. Real-money control omitted pending permission.
function deckSupport(owner) {
    const tornUserId='2954173';
const tipLink =
    document.createElement("a");

tipLink.href =
    "https://www.torn.com/item.php";

tipLink.target =
    "_blank";

tipLink.rel =
    "noopener noreferrer";

tipLink.className =
    "tw-support-btn tw-torn-tip";

tipLink.title =
    `Opens Items - search "Xanax", ` +
    `tap Send, enter ThaWookie ` +
    `[${tornUserId}]`;

tipLink.setAttribute(
    "aria-label",
    `Send a Xanax tip to ThaWookie ` +
    `[${tornUserId}]`
);

tipLink.textContent =
    "💊 Send a Xanax Tip";
    tipLink.classList.add('wd-tip');
    tipLink.dataset.wdSupport=owner;
    tipLink.style.cssText='display:inline-flex;align-items:center;min-height:36px;color:#a4f1f2;background:#12303a;border:1px solid #366675;border-radius:7px;padding:5px 10px;font:600 13px system-ui;text-decoration:none';
    return tipLink;
}
// Local entry. Never populate a DOM input with a stored credential.
const wdSecrets = new WeakMap();
function wdProtect(input,label='API key') {
    if(!input || wdSecrets.has(input)) return;
    input.value='';
    const shell=document.createElement('span');
    shell.style.cssText="display:inline-block;max-width:100%;min-width:120px;flex:1";
    const root=shell.attachShadow({mode:'closed'});
    const secret=document.createElement('input');
    secret.type='password';secret.autocomplete='off';secret.spellcheck=false;
    secret.placeholder=input.placeholder||label;
    secret.setAttribute('aria-label',label);
    if(input.maxLength>0)secret.maxLength=input.maxLength;
    secret.style.cssText='box-sizing:border-box;display:block;width:100%;min-height:38px;padding:7px;border:1px solid #548496;border-radius:5px;background:#0d1923;color:white;font:16px system-ui';
    for(const event of ['input','beforeinput','change','keydown','keyup','keypress','paste','copy','cut','compositionupdate','drop'])
        secret.addEventListener(event,e=>e.stopPropagation());
    input.hidden=true;input.style.setProperty('display','none','important');input.after(shell);
    root.append(secret);wdSecrets.set(input,secret);
    if(typeof wdTerms==="function")wdTerms(input,input.id==="tmm-history-key"?"history":"clock");
}
function wdField(input) {
    const secret=wdSecrets.get(input);
    if(!secret)throw new Error('Protected entry unavailable. Reopen settings.');
    return secret;
}
function wdPrivateStore(){
    return typeof PDA_storage==='undefined' && typeof PDA_httpGet!=='function' && !window.flutter_inappwebview &&
        typeof GM_info!=='undefined' && /^(Tampermonkey|Violentmonkey|Greasemonkey)$/i.test(GM_info?.scriptHandler||'');
}
function wdTerms(input,id){
    const data={
        tmaa:['Preferences on this device until reset. Catalog cached for 24 h, quotes in memory.','Torn only.','Compare prices and plan trades.','Public or Custom market.itemmarket and/or torn.items.'],
        inv:['Local catalog 24 h, item stats 6 h, inventory 1 h. Cache entries may remain until refresh or removal.','Torn only.','Compare items on the current page.','Minimal, or Custom user.equipment and user.inventory plus torn.items and torn.itemdetails.'],
        clock:['Timer expiry on this device until cleared or replaced.','Torn only.','Track your personal cooldowns.','Minimal or Custom user.cooldowns.'],
        marks:['500 cached reads on this device until evicted or cleared. Synced rows remain until removed in Sheets.','Torn and selected fields to your Google Sheet, accessible to its collaborators.','Update saved player records.','Public or Custom user.profile, user.job, company.profile and user.personalstats. History checks also need user.basic and torn.logtypes.'],
        history:['Temporary preview. Confirmed data in Google Sheets until deleted.','Torn and normalized preview rows to your Sheets deployment.','Review your own history and avoid duplicates.','Full or Custom user.basic and user.log with the required log type.']
    };
    const spec=data[id];if(!spec)return;
    const info=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent='Torn API data use and access';info.append(summary);info.style.cssText='display:block;margin:6px 0;max-width:100%;overflow:auto;font:13px/1.4 system-ui';
    const table=document.createElement('table'),tr=table.insertRow(),td=table.insertRow();
    const retention=id==='history'||!wdPrivateStore()?'Memory only for this page.':'Manager storage until changed or removed.';
    for(const [title,value] of [['Data storage',spec[0]],['Data sharing',spec[1]],['Purpose of use',spec[2]],['Key storage and sharing',retention+' Only api.torn.com receives the Torn key.'],['Key access level',spec[3]]]){
        const head=document.createElement('th'),cell=td.insertCell();head.textContent=title;tr.append(head);cell.textContent=value;
        for(const n of [head,cell])n.style.cssText='white-space:normal;min-width:100px;padding:4px;border:1px solid #54717e;text-align:left;vertical-align:top';
    }
    const terms=document.createElement('a');terms.textContent='Torn API terms';terms.href='https://www.torn.com/api.html#tos';terms.rel='noopener noreferrer';terms.target='_blank';
    info.append(table,terms);
    if(id==='history'||id==='marks'){const a=terms.cloneNode();a.textContent='Google terms';a.href='https://policies.google.com/terms';info.append(' · ',a);}
    const row=input.closest('label')||input.parentElement;
    row.before(info);
}

// Shared timestamps only. A manager cannot measure other devices or unrelated clients.
const wdLedger=[];
async function wdReserve(){
    if(!wdActive())throw new Error('Return to the active page to continue.');
    function reserve(){
        const now=Date.now(),key='wdc.quota.1';
        let calls=[],shared=true;
        try{calls=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(calls))calls=[];}catch{shared=false;}
        calls=calls.filter(v=>Number.isFinite(v)&&v>now-60050&&v<=now);
        while(wdLedger[0]<=now-60050)wdLedger.shift();
        if(calls.length>=65||wdLedger.length>=(shared?38:12))throw new Error('Local API budget reached. Retry after one minute.');
        calls.push(now);wdLedger.push(now);
        try{localStorage.setItem(key,JSON.stringify(calls));}catch{if(wdLedger.length>12)throw new Error('Storage unavailable. Please wait one minute.');}
    }
    if(navigator.locks?.request)await navigator.locks.request('wdc:quota',reserve);else reserve();
}
async function wdReadTorn(path,key){
    if(!['key/info','user/cooldowns'].includes(path)||!/^[A-Za-z0-9]{16}$/.test(key))throw new Error('Use a 16-character Torn key.');
    await wdReserve();
    const url='https://api.torn.com/v2/'+path;
    const headers={Authorization:'ApiKey '+key,Accept:'application/json','X-Http-Status-Codes':'true'};
    let data;
    if(typeof PDA_httpGet==='function'){
        const result=await PDA_httpGet(url,headers);
        if(result.status!==200||result.redirected||(result.finalUrl&&result.finalUrl!==url))throw new Error('Torn request failed.');
        data=JSON.parse(result.responseText);
    }else if(typeof GM_xmlhttpRequest==='function'){
        const res=await new Promise((resolve,reject)=>{
            const fail=()=>reject(new Error('Torn connection failed.'));
            GM_xmlhttpRequest({method:'GET',url,headers,anonymous:true,redirect:'error',timeout:15000,onload:resolve,onerror:fail,ontimeout:fail,onabort:fail});
        });
        if(res.status!==200||res.redirected||(res.finalUrl&&res.finalUrl!==url))throw new Error('Torn request failed.');
        data=JSON.parse(res.responseText);
    }else{
        const res=await fetch(url,{headers,redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(15000):undefined});
        if(!res.ok||res.redirected||res.url!==url)throw new Error('Torn request failed.');
        data=await res.json();
    }
    if(!data||data.error||!wdActive())throw new Error('Check your key, permission or rate limit.');
    return data;
}
async function wdVerify(key,grants=[]){
    const {info}=await wdReadTorn('key/info',key);
    if(!Number.isSafeInteger(info?.user?.id)||info.user.id<1||!info.access?.type||!info.selections)throw new Error('Key access could not be verified.');
    const current=document.body?.dataset?.currentUserId;
    if(current&&/^[1-9]\d+$/.test(current)&&Number(current)!==info.user.id)throw Error('Account changed. Check the key owner.');
    for(const pair of grants){
        const [s,name]=pair.split('.');
        if(!Array.isArray(info.selections[s])||!info.selections[s].includes(name))throw new Error('Missing access to '+pair);
    }
    return info;
}

    MyDebug.log(`[Lifecycle] ${SCRIPT_NAME} v${SCRIPT_VERSION} initializing...`);

    // ==========================================
    // 1. UNIVERSAL STORAGE MANAGER (PDA Optimized)
    // ==========================================
    const native=typeof PDA_storage!=='undefined'&&PDA_storage?.get&&PDA_storage?.set?PDA_storage:null;
    let last={},saveTail=Promise.resolve(),epoch=0,checked=false,nextSync=Date.now()+180000,syncing=false;
    await Promise.all((["isCollapsed", "isSuperCollapsed", "pos", "useLocalTime", "localOffset", "apiKey", "apiCooldownsExpiry", "cat_cooldowns", "cat_hourly", "cat_daily", "cat_weekly", "cat_monthly", "cat_regen", "ev_cd_drug", "ev_cd_medical", "ev_cd_booster", "ev_hourly_vendors", "ev_daily_reset", "ev_daily_virus", "ev_daily_prop", "ev_daily_addiction", "ev_daily_company", "ev_weekly_lotto", "ev_weekly_news", "ev_weekly_company", "ev_monthly_sub", "ev_regen_energy", "ev_regen_nerve"]).map(async k=>{
        if(k==='apiKey'&&!wdPrivateStore())return;
        try {
            let v=native?await native.get(k,null):null;
            if(v==null&&typeof GM_getValue==='function')v=await GM_getValue(k,null);
            if(v==null&&k!=='apiKey')v=JSON.parse(localStorage.getItem('TornClock_'+k)||'null');
            if(v!=null)last[k]=v;
        }catch{MyDebug.warn({event:'Preference unavailable'});}
    }));
    const Storage={get(k,d){
        const v=last[k];if(v==null||typeof v!==typeof d)return d;
        if(typeof d==='object')return Object.fromEntries(Object.entries(d).map(([name,n])=>[name,Number.isFinite(v[name])?v[name]:n]));
        if(k==='localOffset'&&(!Number.isFinite(v)||Math.abs(v)>24))return d;
        if(k==='apiKey'&&!/^[a-z0-9]{16}$/i.test(v))return '';
        return v;
    }};


    // Default configuration state
    const State = {
        isCollapsed: Storage.get("isCollapsed", false),
        isSuperCollapsed: Storage.get("isSuperCollapsed", false),
        pos: Storage.get("pos", { top: 50, left: 50 }),
        useLocalTime: Storage.get("useLocalTime", false),
        localOffset: Storage.get("localOffset", 0),
        
        // API Management
        apiKey: Storage.get("apiKey", ""),
        apiCooldownsExpiry: Storage.get("apiCooldownsExpiry", { drug: 0, medical: 0, booster: 0 }),

        // Category Toggles
        cat_cooldowns: Storage.get("cat_cooldowns", true),
        cat_hourly: Storage.get("cat_hourly", true),
        cat_daily: Storage.get("cat_daily", true),
        cat_weekly: Storage.get("cat_weekly", true),
        cat_monthly: Storage.get("cat_monthly", true),
        cat_regen: Storage.get("cat_regen", true),

        // Individual Event Toggles
        ev_cd_drug: Storage.get("ev_cd_drug", true),
        ev_cd_medical: Storage.get("ev_cd_medical", true),
        ev_cd_booster: Storage.get("ev_cd_booster", true),

        ev_hourly_vendors: Storage.get("ev_hourly_vendors", true),
        
        ev_daily_reset: Storage.get("ev_daily_reset", true),
        ev_daily_virus: Storage.get("ev_daily_virus", true),
        ev_daily_prop: Storage.get("ev_daily_prop", true),
        ev_daily_addiction: Storage.get("ev_daily_addiction", true),
        ev_daily_company: Storage.get("ev_daily_company", true),
        
        ev_weekly_lotto: Storage.get("ev_weekly_lotto", true),
        ev_weekly_news: Storage.get("ev_weekly_news", true),
        ev_weekly_company: Storage.get("ev_weekly_company", true),
        
        ev_monthly_sub: Storage.get("ev_monthly_sub", true),
        
        ev_regen_energy: Storage.get("ev_regen_energy", true),
        ev_regen_nerve: Storage.get("ev_regen_nerve", true)
    };

    let snapshot=JSON.parse(JSON.stringify(State));
    const saveState=()=>{
        const copy=JSON.parse(JSON.stringify(State));delete copy.apiKey;
        saveTail=saveTail.then(async()=>{
            const diff=Object.fromEntries(Object.entries(copy).filter(([k,v])=>JSON.stringify(v)!==JSON.stringify(snapshot[k])));
            if(!Object.keys(diff).length)return;
            if(native?.setMany){if(await native.setMany(diff)===false)throw Error();}
            else for(const [k,v] of Object.entries(diff)){
                if(native){if(await native.set(k,v)===false)throw Error();}
                else if(typeof GM_setValue==='function'){if(await GM_setValue(k,v)===false)throw Error();}
                else localStorage.setItem('TornClock_'+k,JSON.stringify(v));
            }
            Object.assign(snapshot,copy);
            for(const k of ['useLocalTime','localOffset'])try{localStorage.setItem('TornClock_'+k,JSON.stringify(copy[k]));}catch{}
            wdReport(true);
        }).catch(()=>{wdReport(false);MyDebug.warn({event:'Clock preferences unavailable'});});
        return saveTail;
    };

    // ==========================================
    // 2. TIME & API EVENT PARSER LOGIC
    // ==========================================
    const getTCTDate = () => new Date();

    const getNextOccurrence = (hour, minute, dayOfWeek = null, dayOfMonth = null) => {
        const now = getTCTDate();
        let target = new Date(now.getTime());
        target.setUTCHours(hour, minute, 0, 0);

        if (dayOfMonth !== null) {
            target.setUTCDate(dayOfMonth);
            if (target <= now) target.setUTCMonth(target.getUTCMonth() + 1);
        } else if (dayOfWeek !== null) {
            let diff = dayOfWeek - target.getUTCDay();
            if (diff < 0 || (diff === 0 && target <= now)) diff += 7;
            target.setUTCDate(target.getUTCDate() + diff);
        } else {
            if (target <= now) target.setUTCDate(target.getUTCDate() + 1);
        }
        return target;
    };

    const getNextInterval = (intervalMinutes) => {
        const now = getTCTDate();
        const minutes = now.getUTCMinutes();
        const nextTargetMin = Math.floor((minutes + intervalMinutes) / intervalMinutes) * intervalMinutes;
        let target = new Date(now.getTime());
        target.setUTCHours(now.getUTCHours(), nextTargetMin, 0, 0);
        return target;
    };

    const updateCooldownsFromAPI = async () => {
        if(syncing||!State.apiKey||!wdActive())return;
        const version=epoch;syncing=true;nextSync=Date.now()+180000;
        try{
            if(!checked){await wdVerify(State.apiKey,['user.cooldowns']);if(epoch!==version)return;checked=true;}
            const data=await wdReadTorn('user/cooldowns',State.apiKey);
            if(epoch!==version)return;
            if(!['drug','booster','medical'].every(k=>Number.isFinite(data.cooldowns?.[k])))throw Error('Invalid cooldowns.');

            const now = Date.now();
            State.apiCooldownsExpiry = {
                drug: data.cooldowns.drug > 0 ? now + (data.cooldowns.drug * 1000) : 0,
                medical: data.cooldowns.medical > 0 ? now + (data.cooldowns.medical * 1000) : 0,
                booster: data.cooldowns.booster > 0 ? now + (data.cooldowns.booster * 1000) : 0
            };
            
            saveState();
            updateClock();
            return true;
        } catch {
            if(epoch===version){checked=false;nextSync=Infinity;MyDebug.warn({event:'Sync paused. Check key and quota.'});}
            return false;
        } finally {syncing=false;wd?.refresh();}
    };

    const Categories = [
        { id: "cooldowns", name: "Personal Cooldowns" },
        { id: "hourly", name: "Hourly Events" },
        { id: "daily", name: "Daily Events" },
        { id: "weekly", name: "Weekly Events" },
        { id: "monthly", name: "Monthly Events" },
        { id: "regen", name: "Regeneration" }
    ];

    const EventDictionary = [
        { id: "ev_cd_drug", cat: "cooldowns", name: "Drug Cooldown", getNext: () => new Date(State.apiCooldownsExpiry.drug) },
        { id: "ev_cd_medical", cat: "cooldowns", name: "Medical Cooldown", getNext: () => new Date(State.apiCooldownsExpiry.medical) },
        { id: "ev_cd_booster", cat: "cooldowns", name: "Booster Cooldown", getNext: () => new Date(State.apiCooldownsExpiry.booster) },
        { id: "ev_hourly_vendors", cat: "hourly", name: "Vendors/Territory/Happy RESET", getNext: () => getNextInterval(15) },
        { id: "ev_daily_reset", cat: "daily", name: "Daily Reset", getNext: () => getNextOccurrence(0, 0) },
        { id: "ev_daily_virus", cat: "daily", name: "Virus Coding", getNext: () => getNextOccurrence(3, 25) },
        { id: "ev_daily_prop", cat: "daily", name: "Property/Stats", getNext: () => getNextOccurrence(3, 30) },
        { id: "ev_daily_addiction", cat: "daily", name: "Addiction Decay", getNext: () => getNextOccurrence(3, 31) },
        { id: "ev_daily_company", cat: "daily", name: "Company Effectiveness", getNext: () => getNextOccurrence(18, 0) },
        { id: "ev_weekly_lotto", cat: "weekly", name: "Lotteries", getNext: () => getNextOccurrence(10, 0, 0) },
        { id: "ev_weekly_news", cat: "weekly", name: "Newspaper Bazaar", getNext: () => getNextOccurrence(14, 0, 0) },
        { id: "ev_weekly_company", cat: "weekly", name: "Company Star", getNext: () => getNextOccurrence(18, 0, 0) },
        { id: "ev_monthly_sub", cat: "monthly", name: "Subscriber Bonuses", getNext: () => getNextOccurrence(5, 15, null, 1) },
        { id: "ev_regen_energy", cat: "regen", name: "Energy (+5)", getNext: () => getNextInterval(10) },
        { id: "ev_regen_nerve", cat: "regen", name: "Nerve (+1)", getNext: () => getNextInterval(5) }
    ];

    const formatTime = (ms) => {
        if (ms <= 0) return `<span style="color: #4CAF50;">Ready</span>`;
        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    };

    // ==========================================
    // 3. DOM INJECTION & UI COMPONENTS
    // ==========================================
    let clockEl = null;
    let clockDataEl = null;
    let hasMoved = false;

    const injectCSS = () => {
        const css = `
            #torn-clock-widget {
                position: fixed;
                z-index: 9999999;
                background: rgba(0, 0, 0, 0.85);
                color: #fff;
                border: 1px solid #444;
                border-radius: 6px;
                padding: 10px;
                font-family: Arial, sans-serif;
                user-select: none;
                box-shadow: 0 4px 10px rgba(0,0,0,0.5);
                max-height: 80vh;
                display: flex;
                flex-direction: column;
                width: 220px;
                box-sizing: border-box;
            }
            #torn-clock-header {
                cursor: grab;
                font-size: 12px;
                font-weight: bold;
                text-align: center;
                border-bottom: 1px solid #555;
                padding-bottom: 5px;
                margin-bottom: 5px;
                background: #222;
                border-radius: 4px 4px 0 0;
                position: relative;
            }
            #torn-clock-header:active { cursor: grabbing; }
            .torn-clock-btn {
                position: absolute;
                top: -2px;
                cursor: pointer;
                font-size: 14px;
                font-weight: bold;
                color: #888;
                padding: 0 5px;
            }
            .torn-clock-btn:hover { color: #fff; }
            #torn-clock-super-collapse-btn { left: 5px; }
            #torn-clock-collapse-btn { right: 5px; }
            
            #torn-clock-data {
                font-size: 14px;
                flex-grow: 1;
                overflow-y: auto;
            }
            .torn-clock-main-time { font-size: 16px; font-weight: bold; text-align: center; color: #fff; }
            .torn-clock-cat-title { font-size: 12px; font-weight: bold; color: #888; margin: 8px 0 4px 0; text-transform: uppercase; text-align: center; }
            .torn-clock-event-row { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 3px; }
            .torn-clock-event-name { color: #ccc; }
            .torn-clock-event-time { color: #4CAF50; font-family: monospace; font-size: 13px; font-weight: bold; }
            .torn-clock-hr { border: 0; border-top: 1px solid #444; margin: 8px 0; }
            
            .torn-clock-settings-panel {
                display: none;
                margin-top: 10px;
                font-size: 11px;
                border-top: 1px solid #555;
                padding-top: 5px;
                max-height: 250px;
                overflow-y: auto;
            }
            .torn-clock-settings-panel label { display: block; margin-bottom: 4px; cursor: pointer; color: #ccc; }
            .torn-clock-settings-cat { font-weight: bold; color: #fff; margin-top: 8px; border-bottom: 1px solid #444; padding-bottom: 2px; }
            .torn-clock-settings-item { margin-left: 10px; }
            .torn-clock-toggle { cursor: pointer; color: #888; font-size: 11px; text-decoration: underline; text-align: center; display: block; margin-top: 8px;}
            
            /* CSS overrides for Super Collapsed Square Mode */
            #torn-clock-widget.super-collapsed {
                width: 44px !important;
                height: 44px !important;
                padding: 0 !important;
                justify-content: center !important;
                align-items: center !important;
                border-radius: 8px !important;
            }
            #torn-clock-widget.super-collapsed #torn-clock-header {
                border-bottom: none !important;
                background: transparent !important;
                margin: 0 !important;
                padding: 0 !important;
                height: 100% !important;
                width: 100% !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
            }
            #torn-clock-widget.super-collapsed #torn-clock-title-text,
            #torn-clock-widget.super-collapsed #torn-clock-collapse-btn,
            #torn-clock-widget.super-collapsed #torn-clock-data,
            #torn-clock-widget.super-collapsed #torn-clock-settings-btn,
            #torn-clock-widget.super-collapsed #torn-clock-settings {
                display: none !important;
            }
            #torn-clock-widget.super-collapsed #torn-clock-super-collapse-btn {
                position: static !important;
                font-size: 20px !important;
                line-height: 1 !important;
                padding: 0 !important;
                top: auto !important;
                left: auto !important;
            }
            
            #torn-clock-widget ::-webkit-scrollbar { width: 4px; }
            #torn-clock-widget ::-webkit-scrollbar-thumb { background: #666; border-radius: 2px; }
        `;
        if (typeof GM_addStyle !== "undefined") {
            GM_addStyle(css);
        } else {
            const style = document.createElement("style");
            style.textContent = css;
            document.head.appendChild(style);
        }
    };

    const applyViewState = () => {
        const superCollapseBtn = document.getElementById("torn-clock-super-collapse-btn");
        const collapseBtn = document.getElementById("torn-clock-collapse-btn");
        const settingsBtn = document.getElementById("torn-clock-settings-btn");
        const settingsPanel = document.getElementById("torn-clock-settings");

        if (State.isSuperCollapsed) {
            clockEl.classList.add("super-collapsed");
            superCollapseBtn.innerHTML = "⏱️";
            superCollapseBtn.title = "Click to Expand";
            settingsBtn.style.display = "none";
            settingsPanel.style.display = "none";
        } else {
            clockEl.classList.remove("super-collapsed");
            superCollapseBtn.innerHTML = "-";
            superCollapseBtn.title = "Minimize Completely";
            collapseBtn.innerHTML = State.isCollapsed ? "+" : "-";
            
            if (State.isCollapsed) {
                settingsBtn.style.display = "none";
                settingsPanel.style.display = "none";
            } else {
                settingsBtn.style.display = "block";
            }
        }
        updateClock();
    };

    const renderClockUI = () => {
        if (document.getElementById("torn-clock-widget")) return;

        MyDebug.log('[UI] Rendering core clock widget DOM elements');

        clockEl = document.createElement("div");
        clockEl.id = "torn-clock-widget";
        clockEl.style.top = `${State.pos.top}px`;
        clockEl.style.left = `${State.pos.left}px`;

        let settingsHtml = `
            <div style="margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid #444;">
                <label style="font-weight:bold; color:#fff; cursor:default;">API Key (Minimal • user.cooldowns)</label>
                <p>Optional personal timers. Only api.torn.com receives your key. Local timer data lasts until cleared. ${wdPrivateStore()?'Save keeps the key in manager storage.':'Session only.'}</p>
                <div style="display:flex; gap:4px; margin-top:4px;">
                    <input type="password" id="tc-apikey-input" maxlength="16" placeholder="16-character Torn key" style="width:100%; background:#333; color:#fff; border:1px solid #555; padding:3px; font-size:11px;" placeholder="16-character key">
                    <button id="tc-apikey-save" style="background:#4CAF50; color:#fff; border:none; border-radius:3px; cursor:pointer; font-size:10px; padding:3px 6px;">Save &amp; sync</button>
                </div>
                <button id="tc-test">Test key</button> <button id="tc-clear">Clear key</button><p role="status" id="tc-result"></p>
            </div>

            <label><input type="checkbox" id="tc-toggle-tct" ${State.useLocalTime ? 'checked' : ''}> Use Local Time</label>
            <label>Offset (hrs): <input type="number" id="tc-offset" value="${State.localOffset}" style="width:40px; background:#333; color:#fff; border:1px solid #555;"></label>
        `;

        Categories.forEach(cat => {
            settingsHtml += `
                <div class="torn-clock-settings-cat">
                    <label><input type="checkbox" data-cat="${cat.id}" ${State[`cat_${cat.id}`] ? 'checked' : ''}> ${cat.name} (All)</label>
                </div>
            `;
            const catEvents = EventDictionary.filter(e => e.cat === cat.id);
            catEvents.forEach(ev => {
                settingsHtml += `
                    <div class="torn-clock-settings-item">
                        <label><input type="checkbox" data-ev="${ev.id}" ${State[ev.id] ? 'checked' : ''}> ${ev.name}</label>
                    </div>
                `;
            });
        });

        settingsHtml += `
            <div style="display: flex; justify-content: center; align-items: center; color: #888; font-size: 10px; margin-top: 15px; border-top: 1px solid #444; padding-top: 10px; gap: 8px;">
                <span>v${SCRIPT_VERSION}</span>
                <span data-wd-diagnostics><button id="tc-open-debug">🪲</button><button id="tc-copy-debug">📋 Copy Logs to Clipboard</button></span>
            </div><div id="tc-support"></div>
        `;

        clockEl.innerHTML = `
            <div id="torn-clock-header">
                <span id="torn-clock-super-collapse-btn" class="torn-clock-btn"></span>
                <span id="torn-clock-title-text" style="pointer-events:none;">Torn Clock <span style="font-size: 9px; color: #666;">(Draggable)</span></span>
                <span id="torn-clock-collapse-btn" class="torn-clock-btn"></span>
            </div>
            <div id="torn-clock-data">Loading...</div>
            <a class="torn-clock-toggle" id="torn-clock-settings-btn">Settings</a>
            <div class="torn-clock-settings-panel" id="torn-clock-settings">
                ${settingsHtml}
            </div>
        `;

        document.body.appendChild(clockEl);
        clockDataEl = document.getElementById("torn-clock-data");

        initDrag();
        initInteractions();
        wdLocal(clockEl.querySelector('#tc-support'));
        wdJoin(()=>deckPanel(document.getElementById('torn-clock-settings')),()=>!State.apiKey?'missing':!checked?'configured':wdPrivateStore()?'ready':'session');
        applyViewState(); // Initial view structure configuration
    };

    // ==========================================
    // 4. DRAG & INTERACTION BINDINGS
    // ==========================================
    const initDrag = () => {
        const header = document.getElementById("torn-clock-header");
        let isDragging = false;
        let startX, startY, initialLeft, initialTop;

        const onMove = (e) => {
            if (!isDragging) return;
            
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            
            // Allow 3px forgiveness before classifying interaction strictly as a drag
            if (Math.abs(clientX - startX) > 3 || Math.abs(clientY - startY) > 3) {
                hasMoved = true;
            }

            if (hasMoved) {
                e.preventDefault(); 
                let newLeft = initialLeft + (clientX - startX);
                let newTop = initialTop + (clientY - startY);
                
                newLeft = Math.max(0, Math.min(newLeft, window.innerWidth - clockEl.offsetWidth));
                newTop = Math.max(0, Math.min(newTop, window.innerHeight - clockEl.offsetHeight));

                clockEl.style.left = `${newLeft}px`;
                clockEl.style.top = `${newTop}px`;
            }
        };

        const onEnd = () => {
            if (isDragging) {
                isDragging = false;
                State.pos = { top: parseInt(clockEl.style.top), left: parseInt(clockEl.style.left) };
                saveState();
                if (hasMoved) {
                    MyDebug.log(`[UI] Widget position updated to Left:${State.pos.left}, Top:${State.pos.top}`);
                }
                document.removeEventListener("mousemove", onMove);
                document.removeEventListener("mouseup", onEnd);
                document.removeEventListener("touchmove", onMove);
                document.removeEventListener("touchend", onEnd);
            }
        };

        const onStart = (e) => {
            // Block drag initiation when interacting with UI buttons explicitly UNLESS super-collapsed square
            if (!State.isSuperCollapsed && e.target.classList.contains("torn-clock-btn")) return;
            
            isDragging = true;
            hasMoved = false; // Reset drag detection flag
            startX = e.touches ? e.touches[0].clientX : e.clientX;
            startY = e.touches ? e.touches[0].clientY : e.clientY;
            initialLeft = parseInt(clockEl.style.left) || 0;
            initialTop = parseInt(clockEl.style.top) || 0;

            document.addEventListener("mousemove", onMove, { passive: false });
            document.addEventListener("mouseup", onEnd);
            document.addEventListener("touchmove", onMove, { passive: false });
            document.addEventListener("touchend", onEnd);
        };

        header.addEventListener("mousedown", onStart);
        header.addEventListener("touchstart", onStart, { passive: true });
    };

    const initInteractions = () => {
        const settingsBtn = document.getElementById("torn-clock-settings-btn");
        const settingsPanel = document.getElementById("torn-clock-settings");
        const collapseBtn = document.getElementById("torn-clock-collapse-btn");
        const superCollapseBtn = document.getElementById("torn-clock-super-collapse-btn");
        
        const find=id=>settingsPanel.querySelector('#'+id);
        find('tc-open-debug').onclick=e=>{if(e.isTrusted)MyDebug.toggleView();};
        find('tc-copy-debug').onclick=function(e){if(e.isTrusted)void MyDebug.copy(this);};
        const input=find('tc-apikey-input'),out=find('tc-result');
        wdProtect(input,'16-character Torn API key');
        out.textContent=State.apiKey?'Key configured.':'No cooldown key.';
        let attempt=0;
        async function submit(e){
            if(!e.isTrusted)return;
            const seq=++attempt,clear=e.currentTarget.id==='tc-clear',test=e.currentTarget.id==='tc-test';
            const key=clear?'':wdField(input).value.trim()||State.apiKey;
            wdField(input).value='';
            out.textContent='Checking…';
            try{
                if(!clear)await wdVerify(key,['user.cooldowns']);
                if(seq!==attempt)return;
                if(test){out.textContent='Access verified. No change.';return;}
                if(wdPrivateStore()&&await GM_setValue('apiKey',key)===false)throw Error('Manager save failed.');
                if(seq!==attempt)return;
                epoch++;checked=!!key;State.apiKey=key;State.apiCooldownsExpiry={drug:0,medical:0,booster:0};
                if(clear){try{localStorage.removeItem('TornClock_apiKey');}catch{}}
                await saveState();wd?.refresh();updateClock();
                out.textContent=clear?'Key cleared.':await updateCooldownsFromAPI()?'Cooldowns updated.':'Sync paused. Check access and retry.';
            }catch{out.textContent='Check key, user.cooldowns permission, connection and manager storage.';}
        }
        for(const id of ['tc-apikey-save','tc-test','tc-clear'])find(id).onclick=submit;

        superCollapseBtn.addEventListener("click", (e) => {
            // Prevent click collision if the user explicitly dragged the widget by grabbing the center icon
            if (hasMoved) {
                e.preventDefault();
                return;
            }
            State.isSuperCollapsed = !State.isSuperCollapsed;
            saveState();
            applyViewState();
            MyDebug.log(`[UI] Super collapse toggled to: ${State.isSuperCollapsed}`);
        });

        collapseBtn.addEventListener("click", () => {
            State.isCollapsed = !State.isCollapsed;
            saveState();
            applyViewState();
            MyDebug.log(`[UI] Category collapse toggled to: ${State.isCollapsed}`);
        });

        settingsBtn.addEventListener("click", () => {
            if(wd?.select())return;
            settingsPanel.style.display = settingsPanel.style.display === "block" ? "none" : "block";
            updateClock();
        });

        document.getElementById("tc-toggle-tct").addEventListener("change", (e) => {
            State.useLocalTime = e.target.checked;
            saveState();
            updateClock();
        });

        document.getElementById("tc-offset").addEventListener("input", (e) => {
            State.localOffset = parseFloat(e.target.value) || 0;
            saveState();
            updateClock();
        });

        clockEl.querySelectorAll('input[data-cat]').forEach(chk => {
            chk.addEventListener("change", (e) => {
                const catId = e.target.getAttribute("data-cat");
                State[`cat_${catId}`] = e.target.checked;
                saveState();
                updateClock();
            });
        });

        clockEl.querySelectorAll('input[data-ev]').forEach(chk => {
            chk.addEventListener("change", (e) => {
                const evId = e.target.getAttribute("data-ev");
                State[evId] = e.target.checked;
                saveState();
                updateClock();
            });
        });
    };

    // ==========================================
    // 5. OBSERVERS & CLOCK TICK
    // ==========================================
    const updateClock = () => {
        if (!clockDataEl) return;
        
        if (State.isSuperCollapsed) {
            clockDataEl.innerHTML = "";
            return;
        }
        
        const now = getTCTDate();
        let displayHour = now.getUTCHours();
        
        if (State.useLocalTime) {
            displayHour = (displayHour + State.localOffset + 24) % 24;
        }

        const clockTimeStr = `${displayHour.toString().padStart(2, '0')}:${now.getUTCMinutes().toString().padStart(2, '0')}:${now.getUTCSeconds().toString().padStart(2, '0')} ${State.useLocalTime ? 'Local' : 'TCT'}`;

        let html = `<div class="torn-clock-main-time" style="${State.isCollapsed ? 'margin-bottom: 0;' : 'margin-bottom: 10px;'}">${clockTimeStr}</div>`;
        
        if (!State.isCollapsed) {
            let activeCategoriesCount = 0;

            Categories.forEach((cat) => {
                if (!State[`cat_${cat.id}`]) return;

                const activeEvents = EventDictionary.filter(ev => ev.cat === cat.id && State[ev.id]);
                
                if (activeEvents.length > 0) {
                    if (activeCategoriesCount > 0) {
                        html += `<hr class="torn-clock-hr">`;
                    }
                    
                    html += `<div class="torn-clock-cat-title">${cat.name}</div>`;
                    
                    activeEvents.forEach(ev => {
                        const nextTime = ev.getNext();
                        const diff = nextTime - now;
                        
                        if (ev.cat === "cooldowns" && diff <= 0 && !State[ev.id]) return; 
                        
                        html += `
                            <div class="torn-clock-event-row">
                                <span class="torn-clock-event-name">${ev.name}</span>
                                <span class="torn-clock-event-time">${formatTime(diff)}</span>
                            </div>
                        `;
                    });
                    
                    activeCategoriesCount++;
                }
            });

            if (activeCategoriesCount === 0) {
                html += `<div style="text-align:center; color: #888; font-size:12px; margin-top:10px;">No events tracked</div>`;
            }
        }

        if(clockDataEl.innerHTML!==html)clockDataEl.innerHTML=html;
    };

    const observer = new MutationObserver(() => {
        if (document.body && !document.getElementById("torn-clock-widget")) {
            MyDebug.log('[DOM] Widget missing during React state mutation. Re-injecting...');
            renderClockUI();
            updateClock();
        }
    });

    // ==========================================
    // 6. INITIALIZATION
    // ==========================================
    const init = () => {
        injectCSS();
        
        if (document.body && !document.getElementById("torn-clock-widget")) {
            renderClockUI();
            updateClock();
        }
        
        observer.observe(document.body,{childList:true});
        setInterval(()=>{
            if(document.hidden)return;
            updateClock();
            if(State.apiKey&&State.cat_cooldowns&&Date.now()>=nextSync&&wdActive())void updateCooldownsFromAPI();
        },1000); // Live clock tick. Element discovery uses only the observer.
        MyDebug.log('[Lifecycle] Initialization complete. Observer bound.');
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }

})(typeof GM_info!=='undefined'&&GM_info?.script?.name?GM_info:{script:{name:'Torn Global Event Clock',version:'1.3.7'}});
