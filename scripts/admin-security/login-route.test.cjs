/* eslint-disable @typescript-eslint/no-require-imports */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");
const bcrypt = require("bcryptjs");

require.extensions[".ts"] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText, filename);
const originalLoad = Module._load;
let authUser = null, role = null, row = null, dbError = null, lookupNames = [], sessions = [];
Module._load = function(request, parent) {
  if (parent?.filename.replaceAll("\\", "/").endsWith("/app/api/admin/login/route.ts")) {
    if (request.endsWith("/identity-login")) return { signInWithIdentity: async () => ({ data: { user: authUser } }), getAdminRole: async () => role };
    if (request.endsWith("/admin-auth")) return { createAdminSession: async (...args) => { sessions.push(args); } };
    if (request.endsWith("/supabase-cms")) return { adminCms: () => ({ from: () => ({ select: () => ({ eq: (_key, name) => { lookupNames.push(name); return { maybeSingle: async () => ({data:row,error:dbError}) }; } }) }) }) };
  }
  return originalLoad.apply(this, arguments);
};
const { POST } = require("../../app/api/admin/login/route.ts");
Module._load = originalLoad;
const send = (username, password) => POST(new Request("http://localhost/api/admin/login", { method:"POST", headers:{"content-type":"application/json"}, body:JSON.stringify({username,password}) }));
function reset() { authUser = null; role = null; row = null; dbError = null; lookupNames = []; sessions = []; }

test("real login route with simulated services", async () => {
  const password = "simulated-password-only";
  const hash = await bcrypt.hash(password, 4);
  reset(); row = {active:true,password_hash:hash};
  assert.equal((await send("admin", password)).status, 200);
  assert.deepEqual(lookupNames, ["admin"]); assert.deepEqual(sessions, [["local-admin","admin"]]);
  reset(); row = {active:true,password_hash:hash}; assert.equal((await send("alternate", "invalid")).status, 401); assert.equal(sessions.length,0);
  reset(); row = {active:false,password_hash:hash}; assert.equal((await send("alternate", password)).status, 401); assert.equal(sessions.length,0);
  reset(); assert.equal((await send("missing", password)).status, 401);
  reset(); dbError={message:"simulated"}; assert.equal((await send("admin", password)).status,503); assert.equal(sessions.length,0);
  reset(); authUser={id:"test-user"}; role="superadmin"; assert.equal((await send("user",password)).status,200); assert.deepEqual(sessions,[["test-user","superadmin"]]); assert.equal(lookupNames.length,0);
  reset(); authUser={id:"test-user"}; role=null; row={active:true,password_hash:hash}; assert.equal((await send("student",password)).status,401); assert.equal(lookupNames.length,0); assert.equal(sessions.length,0);
  reset(); assert.equal((await send("",password)).status,401);
});

test("historical baseline does not seed a reusable administrative hash", () => {
  const migration=fs.readFileSync("supabase/migrations/202609140001_courses_cms.sql","utf8");
  assert.doesNotMatch(migration,/\$2[aby]\$\d\d\$[./A-Za-z0-9]{53}/);
  assert.doesNotMatch(migration,/insert\s+into\s+public\.admin_users/i);
});
