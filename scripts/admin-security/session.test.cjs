/* eslint-disable @typescript-eslint/no-require-imports */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");

test("admin session signing, expiration and logout with simulated cookies", async () => {
  const previousSecret = process.env.SUPABASE_SECRET_KEY;
  process.env.SUPABASE_SECRET_KEY = "simulated-session-key";
  const originalLoad = Module._load;
  const originalTs = require.extensions[".ts"];
  let cookie, options;
  const jar = { set: (_name, value, opts) => { cookie = value; options = opts; }, get: () => cookie ? { value: cookie } : undefined, delete: () => { cookie = undefined; } };
  require.extensions[".ts"] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText, filename);
  Module._load = function(request) { if (request === "server-only") return {}; if (request === "next/headers") return { cookies: async () => jar }; return originalLoad.apply(this, arguments); };
  try {
    const auth = require("../../app/lib/admin-auth.ts");
    await auth.createAdminSession("sample", "admin");
    assert.deepEqual(await auth.getAdminSession(), { userId: "sample", role: "admin" });
    assert.equal(options.httpOnly, true); assert.equal(options.sameSite, "lax"); assert.equal(options.maxAge, 28800);
    const signed = cookie; cookie = signed.slice(0, -1) + (signed.endsWith("a") ? "b" : "a");
    assert.equal(await auth.getAdminSession(), null);
    cookie = signed;
    const now = Date.now; Date.now = () => now() + 9 * 60 * 60 * 1000;
    try { assert.equal(await auth.getAdminSession(), null); } finally { Date.now = now; }
    await auth.clearAdminSession(); assert.equal(await auth.isAdminSession(), false);
  } finally {
    Module._load = originalLoad; require.extensions[".ts"] = originalTs;
    if (previousSecret === undefined) delete process.env.SUPABASE_SECRET_KEY; else process.env.SUPABASE_SECRET_KEY = previousSecret;
  }
});
