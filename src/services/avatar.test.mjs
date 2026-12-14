import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_AVATAR, AVATAR_KEYS, AVATAR_OPTIONS, resolveAvatar, validAvatar, randomAvatar } from "./avatar.js";
import { profileFields, readDraft, draftKey, changedFields, validateIdentity } from "./profileDraft.js";
test("every allowed option can be combined into a valid versioned avatar", () => {
  for (const key of AVATAR_KEYS) for (const option of AVATAR_OPTIONS[key]) assert.ok(validAvatar({ ...DEFAULT_AVATAR, [key]: option.id }));
});
test("old portraits resolve to stable distinct illustrations without modifying input", () => {
  assert.notDeepEqual(resolveAvatar(null,"scholar"), resolveAvatar(null,"ranger"));
  const source={version:1,hair:"<script>"}; assert.equal(resolveAvatar(source).hair,DEFAULT_AVATAR.hair); assert.equal(source.hair,"<script>");
  assert.ok(validAvatar(resolveAvatar(null,"unknown")));assert.ok(!validAvatar({...DEFAULT_AVATAR,money:999}));
});
test("random appearance always respects the contract including boundary values", () => {
  for(const n of [0,.5,.9999,1])assert.ok(validAvatar(randomAvatar(()=>n)));
});
test("appearance-only changes are submitted separately from protected identity and gameplay", () => {
  const p={id:"a",revision:2,name:"Aliénor",surname:"Du Val",portrait:"scholar"};const fields=profileFields(p);
  assert.deepEqual(changedFields(p,fields),{});fields.avatar={...fields.avatar,ears:"pointed"};fields.money=999;
  assert.deepEqual(Object.keys(changedFields(p,fields)),["avatar"]);assert.equal(changedFields(p,fields).avatar.ears,"pointed");
});
test("structured avatar drafts survive reload only for the same revision", () => {
  const p={id:"a",revision:2,portrait:"wanderer"};const avatar={...DEFAULT_AVATAR,hair:"braid"};
  const storage={getItem:k=>k===draftKey("a")?JSON.stringify({revision:2,fields:{avatar,money:999}}):null};
  assert.deepEqual(readDraft(storage,"a",p).avatar,avatar);assert.equal("money" in readDraft(storage,"a",p),false);
  assert.equal(readDraft(storage,"a",{...p,revision:3}).avatar.hair,DEFAULT_AVATAR.hair);
});
test("new editor validates avatar options instead of retired portrait choices",()=>{
  const fields={name:"Aliénor",surname:"Du Val",portrait:"scholar",avatar:resolveAvatar(null,"scholar")};const settings={required_fields:["name","surname"],portraits:["guard"]};
  assert.deepEqual(validateIdentity(fields,settings),{});assert.ok(validateIdentity({...fields,avatar:{...fields.avatar,hair:"remote-url"}},settings).avatar);
});

test("first-generation avatars and unsaved drafts acquire only neutral optional features", () => {
  const keys=["version","face","ears","skin","eyes","hair","hairColor","beard","outfit","cloth","accessory","mark","background"];
  const old=Object.fromEntries(keys.map(k=>[k,DEFAULT_AVATAR[k]]));old.hair="braid";
  assert.ok(validAvatar(old));const upgraded=resolveAvatar(old);assert.equal(upgraded.hair,"braid");assert.equal(upgraded.headwear,"none");assert.equal(upgraded.scene,"plain");
  const profile={id:"legacy",revision:8,portrait:"wanderer",avatar:old};const storage={getItem:()=>JSON.stringify({revision:8,fields:{avatar:{...old,cloth:"burgundy"}}})};
  assert.equal(readDraft(storage,"legacy",profile).avatar.cloth,"burgundy");assert.deepEqual(changedFields(profile,profileFields(profile)),{});
});
test("optional additions still reject unknown values and foreign fields",()=>{
  assert.ok(!validAvatar({...DEFAULT_AVATAR,headwear:"<svg>"}));assert.ok(!validAvatar({...DEFAULT_AVATAR,scene:"https://example.com"}));
  assert.ok(!validAvatar({...DEFAULT_AVATAR,extra:"forbidden"}));
});
