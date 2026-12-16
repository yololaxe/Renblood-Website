import test from "node:test";
import assert from "node:assert/strict";
import { codeDigits, expiredChallenge, staffDestination, sessionAccess } from "./adminMfa.js";
import { trustedDiceSocket } from "../pages/dice/dice-model.mjs";

const admin = {rank:"Admin", admin_mfa:"required"};
test("required waits for a verified session before showing admin tools", () => {
  assert.equal(sessionAccess(admin).pending, true);
  for (const factor of [undefined, null, "", "phone"]) {
    assert.equal(sessionAccess(admin, factor).canAdmin, false);
    assert.equal(sessionAccess(admin, factor).locked, true);
  }
  assert.equal(sessionAccess(admin, "totp").canAdmin, true);
  assert.equal(sessionAccess(admin, "totp").locked, false);
});
test("ordinary users and moderators never gain admin controls with a factor", () => {
  for (const rank of ["Moderateur", "Citoyen", null]) {
    const access = sessionAccess({...admin, rank}, "totp");
    assert.equal(access.canAdmin || access.locked || access.pending, false);
  }
});
test("optional, off and older servers leave admin navigation available", () => {
  for(const admin_mfa of ["off", "optional", undefined]) {
    assert.equal(sessionAccess({...admin, admin_mfa}).canAdmin, true);
  }
});
test("only staff links can be restored after sign-in", () => {
  for(const path of ["/admin/atelier?d=1#test", "/support/economie", "/player-jobs/9", "/players-admin", "/admin-dashboard"]) {
    assert.equal(staffDestination(path), path);
  }
  for(const path of [null, {}, "https://example.org", "//example.org", "/admin/../auth", "/admin\\evil", "/admin/%2e%2e/auth", "/auth", "/account/security"]) {
    assert.equal(staffDestination(path), null);
  }
});
test("pasted codes keep leading zeros and an invalid code can be retried", () => {
  assert.equal(codeDigits(" 001 020 "), "001020");
  assert.equal(codeDigits("00-1234"), "001234");
  assert.equal(expiredChallenge("auth/invalid-verification-code"), false);
  assert.equal(expiredChallenge("auth/code-expired"), true);
  assert.equal(expiredChallenge("auth/invalid-multi-factor-session"), true);
});
test("roll credentials stay on the API host over TLS or on local loopback", () => {
  const api="https://api.example";
  assert.ok(trustedDiceSocket("wss://api.example/ws/dice/",api));
  assert.ok(trustedDiceSocket("ws://127.0.0.1:8000/ws/dice/","http://127.0.0.1:8000"));
  for (const url of ["wss://other.example/ws/dice/", "ws://api.example", "wss://api.example:440", null]) {
    assert.equal(trustedDiceSocket(url,api), false);
  }
});

test("mandatory account MFA applies before rank assignment and to existing players", () => {
  for (const rank of [undefined, "Admin", "Citoyen", "Moderateur"]) {
    const profile = {rank, account_mfa: "required", admin_mfa: "off"};
    assert.equal(sessionAccess(profile).pending, true);
    for (const factor of [null, "", "phone"]) assert.equal(sessionAccess(profile, factor).locked, true);
    const verified = sessionAccess(profile, "totp");
    assert.equal(verified.locked, false);
    assert.equal(verified.canAdmin, rank === "Admin");
  }
});
