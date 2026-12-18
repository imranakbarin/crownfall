import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { EventEmitter } from "node:events";
import vm from "node:vm";
import test from "node:test";
import { initialRoom, changeRoom, projectRoom } from "./core.js";

const code = "ABC012346789DEFF";
const source = readFileSync(new URL("./app.js", import.meta.url), "utf8")
  .replace(/^import .*;\n/gm, "");

function loadGuest() {
  const els = new Map();
  const timers = new Set();
  const store = new Map();
  let peer;
  function el(id) {
    if (!els.has(id)) els.set(id, { value: "", replaceChildren() {}, append() {} });
    return els.get(id);
  }
  class Peer extends EventEmitter {
    constructor(id) {
      super();
      assert.match(id, /^crownfall-frontier-guest-[0-9a-f]{32}$/);
      peer = this;
    }
    connect(id) {
      assert.equal(id, "crownfall-frontier-v2-" + code.toLowerCase());
      this.link = new EventEmitter();
      this.link.open = false;
      this.link.send = m => { this.hello = m; };
      return this.link;
    }
    destroy() { this.destroyed = true; }
  }
  vm.runInNewContext(source, {
    initialRoom, changeRoom, projectRoom, mountBoard() {}, renderBoard() {},
    document: { getElementById: el, createElement: () => ({ append() {} }) },
    window: { Peer, addEventListener() {} },
    location: { search: "?room=" + code }, URLSearchParams, crypto,
    sessionStorage: { setItem: (k,v) => store.set(k,v), getItem: k => store.get(k) },
    setTimeout: fn => (timers.add(fn),fn), clearTimeout: fn => timers.delete(fn),
  }, { filename: "app.js" });
  el("name").value = "Guest";
  el("join").onclick();
  return { peer, el, timers, timeout() { for (const fn of [...timers]) fn(); } };
}

test("guest timeout identifies signaling, game connection and host confirmation", () => {
  for (const [phase, message] of [
    [0, /could not reach the room directory/i],
    [1, /game connection did not open/i],
    [2, /host did not confirm/i],
  ]) {
    const t = loadGuest();
    if (phase >= 1) t.peer.emit("open");
    if (phase >= 2) { t.peer.link.open = true; t.peer.link.emit("open"); }
    t.timeout();
    assert.match(t.el("error").textContent, message);
    assert.equal(t.el("status").textContent, "Connection timed out.");
    assert.equal(t.el("join").disabled, false);
    assert.equal(t.peer.destroyed, true);
  }
});

test("guest sends hello and accepts only a valid seat confirmation", () => {
  for (const valid of [true, false]) {
    const t = loadGuest();
    t.peer.emit("open");
    t.peer.link.open = true;
    t.peer.link.emit("open");
    assert.equal(t.peer.hello.type, "hello");
    assert.equal(t.peer.hello.name, "Guest");
    assert.match(t.peer.hello.token, /^[0-9a-f]{32}$/);
    const state = changeRoom(initialRoom(code, "Host"), {
      type: "join", id: "guest-test", name: "Guest",
    }).state;
    t.peer.link.emit("data", { type: "welcome", id: valid ? "guest-test" : "missing", room: projectRoom(state) });
    assert.equal(t.timers.size, 0);
    if (valid) {
      assert.match(t.el("status").textContent, /^Connected to room /);
      assert.equal(t.el("lobby").hidden, false);
    } else {
      assert.match(t.el("error").textContent, /invalid room state/i);
      assert.equal(t.el("join").disabled, false);
    }
  }
});
