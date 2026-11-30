/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const { resolveAdminLogin } = require("./candidate.cjs");

async function main() {
  let calls = 0;
  const services = {
    signIn: async () => null,
    getRole: async () => null,
    findAdmin: async () => { calls++; return { active: true, passwordHash: "simulated-hash" }; },
    compare: async (password, hash) => password === "simulated-valid" && hash === "simulated-hash",
  };
  assert.deepEqual(await resolveAdminLogin("admin", "simulated-valid", services), { userId: "local-admin", role: "admin" });
  assert.equal(calls, 1); // También el usuario reservado consulta la tabla.
  assert.equal(await resolveAdminLogin("admin", "wrong", services), null);
  assert.equal(await resolveAdminLogin("admin", "simulated-valid", { ...services, findAdmin: async () => ({ active: false, passwordHash: "simulated-hash" }) }), null);
  assert.equal(await resolveAdminLogin("unknown", "wrong", { ...services, findAdmin: async () => null }), null);
  assert.deepEqual(await resolveAdminLogin("auth-user", "simulated-valid", { ...services, signIn: async () => ({ user: { id: "fake-id" } }), getRole: async () => "superadmin" }), { userId: "fake-id", role: "superadmin" });
  assert.equal(await resolveAdminLogin("student", "simulated-valid", { ...services, signIn: async () => ({ user: { id: "fake-id" } }), getRole: async () => "student" }), null);
  await assert.rejects(() => resolveAdminLogin("admin", "simulated-valid", { ...services, findAdmin: async () => { throw new Error("offline"); } }));
  console.log("Prototipo aislado: 7 escenarios simulados correctos.");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
