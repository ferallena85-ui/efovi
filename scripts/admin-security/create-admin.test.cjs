/* eslint-disable @typescript-eslint/no-require-imports */
const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const { validateUsername, validatePassword, projectRef, getSupabaseConfig, createNewAdmin } = require("./create-admin.cjs");

function fakeDatabase({ admins = [], profiles = [], adminError = null, profileError = null, insertError = null } = {}) {
  const writes = [];
  return { writes, from(table) { return {
    select() { return { ilike() { return { limit: async () => table === "admin_users" ? { data: admins, error: adminError } : { data: profiles, error: profileError } }; } }; },
    async insert(row) { writes.push({ table, row }); return { error: insertError }; },
  }; } };
}

test("validates usernames, reserved name, passwords and destination", () => {
  assert.equal(validateUsername("  Test-Admin  "), "test-admin");
  for (const name of ["admin", "ADMIN", "x", "with_under", "name%", "name@example.com"]) assert.throws(() => validateUsername(name));
  assert.throws(() => validatePassword("short"));
  assert.throws(() => validatePassword("é".repeat(37)));
  assert.doesNotThrow(() => validatePassword("example-only-passphrase"));
  assert.equal(projectRef("https://test-ref.supabase.co"), "test-ref");
  for (const url of ["http://test.supabase.co", "https://test.supabase.co.evil.example", "https://test.supabase.co/path", "https://user:pass@test.supabase.co"]) assert.throws(() => projectRef(url));
});

test("reports missing or masked configuration without printing values", () => {
  assert.throws(() => getSupabaseConfig({}), error => error.message.includes("NEXT_PUBLIC_SUPABASE_URL") && error.message.includes("SUPABASE_SECRET_KEY"));
  assert.throws(() => getSupabaseConfig({ NEXT_PUBLIC_SUPABASE_URL: "https://test.supabase.co", SUPABASE_SECRET_KEY: "[SENSITIVE]" }), /SUPABASE_SECRET_KEY \(contiene el marcador/);
  const env = { NEXT_PUBLIC_SUPABASE_URL: "https://test.supabase.co", SUPABASE_SECRET_KEY: "example-not-a-real-secret" };
  assert.deepEqual(getSupabaseConfig(env), { supabaseUrl: env.NEXT_PUBLIC_SUPABASE_URL, secret: env.SUPABASE_SECRET_KEY });
});

test("creates one active account with bcrypt; does not store plaintext", async () => {
  const db = fakeDatabase();
  const fakePassword = "example-only-passphrase";
  assert.equal(await createNewAdmin(db, "Test-Admin", fakePassword), "test-admin");
  assert.equal(db.writes.length, 1);
  const { table, row } = db.writes[0];
  assert.equal(table, "admin_users");
  assert.equal(row.username, "test-admin");
  assert.equal(row.active, true);
  assert.notEqual(row.password_hash, fakePassword);
  assert.match(row.password_hash, /^\$2[aby]\$12\$/);
  assert.equal(await bcrypt.compare(fakePassword, row.password_hash), true);
});

test("does not write if a username already exists, including inactive records or profiles", async () => {
  for (const config of [{admins:[{username:"taken"}]},{profiles:[{id:"simulated"}]}]) {
    const db=fakeDatabase(config);
    await assert.rejects(createNewAdmin(db,"taken","example-only-passphrase"));
    assert.equal(db.writes.length,0);
  }
});

test("fails closed on read errors and handles unique constraint races", async () => {
  for (const config of [{adminError:{message:"simulated"}},{profileError:{message:"simulated"}}]) {
    const db=fakeDatabase(config);
    await assert.rejects(createNewAdmin(db,"test-admin","example-only-passphrase"));
    assert.equal(db.writes.length,0);
  }
  const duplicate=fakeDatabase({insertError:{code:"23505"}});
  await assert.rejects(createNewAdmin(duplicate,"test-admin","example-only-passphrase"),/ya existe/);
  assert.equal(duplicate.writes.length,1);
});
