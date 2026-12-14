import {test} from "node:test";
import assert from "node:assert/strict";
import {profileEntry,PROFILE_SETTINGS_PATH} from "./profileNavigation.js";
test("existing players open their game sheet from Mon profil",()=>{
  assert.deepEqual(profileEntry({player_ready:true,profile:{status:"ACTIVE"}}),{path:"/character",label:"Mon profil",description:"Ma fiche de jeu, mon personnage et ma progression"});
  assert.equal(PROFILE_SETTINGS_PATH,"/account/profile");
});
test("unfinished registration and pending accounts keep reachable destinations",()=>{
  assert.equal(profileEntry({profile:{status:"DRAFT"}}).path,"/welcome");
  assert.equal(profileEntry({needs_onboarding:true}).label,"Mon inscription");
  assert.equal(profileEntry({player_ready:false,profile:{status:"PENDING"}}).path,"/account/profile");
  assert.equal(profileEntry(null).path,"/account/profile");
});
