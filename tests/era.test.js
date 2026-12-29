import test from "node:test";
import assert from "node:assert/strict";
import { eraFromDate, eraFromHints, eraForCard } from "../src/services/era.js";

test("eraFromDate: Vintage up to the end of e-Series, Mid-Era to XY, Modern from Sun & Moon", () => {
  assert.equal(eraFromDate("1996-10-20"), "Vintage");   // Base Set (JP)
  assert.equal(eraFromDate("2002-12-27"), "Vintage");   // late e-Series
  assert.equal(eraFromDate("2003-03-14"), "Mid-Era");   // ADV starts
  assert.equal(eraFromDate("2010-02-26"), "Mid-Era");   // HeartGold SoulSilver
  assert.equal(eraFromDate("2016-10-28"), "Mid-Era");   // last XY-era Japanese set
  assert.equal(eraFromDate("2016-12-02"), "Modern");    // Sun & Moon
  assert.equal(eraFromDate("2025-07-18"), "Modern");
  assert.equal(eraFromDate(""), "");
  assert.equal(eraFromDate("not a date"), "");
});
test("eraFromHints: promo numbers and well-known old set names", () => {
  assert.equal(eraFromHints({ card_code: "270/SM-P" }), "Modern");
  assert.equal(eraFromHints({ card_code: "104/DP-P" }), "Mid-Era");
  assert.equal(eraFromHints({ card_code: "234/BW-P" }), "Mid-Era");
  assert.equal(eraFromHints({ series: "Wotc Promo" }), "Vintage");
  assert.equal(eraFromHints({ series: "Old Back" }), "Vintage");
  assert.equal(eraFromHints({ series: "Glory Of Team Rocket" }), "");
  assert.equal(eraFromHints({ series: "Unknown thing" }), "");
});
test("eraForCard: the set's release date wins, hints are the fallback", () => {
  const groups = [{ groupId: 1, name: "Neo Destiny", publishedOn: "2002-02-28T00:00:00" }, { groupId: 2, name: "SV10: Glory of Team Rocket", publishedOn: "2025-04-18T00:00:00" }];
  assert.equal(eraForCard({ series: "Neo Destiny" }, groups), "Vintage");
  assert.equal(eraForCard({ series: "Glory Of Team Rocket" }, groups), "Modern");
  assert.equal(eraForCard({ series: "", card_code: "001/SM-P" }, groups), "Modern");
  assert.equal(eraForCard({ series: "Mystery" }, groups), "");
});

test("eraForCard: the bugs seen on the real stock", () => {
  const g = [
    { name: "SM1+: Sun & Moon", publishedOn: "2017-01-27T00:00:00" },
    { name: "SM-P: Sun & Moon Promos", publishedOn: "2016-11-01T00:00:00" },
    { name: "SV01: Scarlet & Violet Base Set", publishedOn: "2023-03-31T00:00:00" },
    { name: "Base Set", publishedOn: "1999-01-09T00:00:00" },
    { name: "EX Team Rocket Returns", publishedOn: "2004-11-01T00:00:00" },
    { name: "Team Rocket", publishedOn: "2000-04-24T00:00:00" },
    { name: "Skyridge", publishedOn: "2003-05-12T00:00:00" },
    { name: "Gym Challenge", publishedOn: "2026-12-28T00:00:00" },
    { name: "McDonald's Promos 2011", publishedOn: "2011-06-01T00:00:00" },
    { name: "McDonald's Promos 2025", publishedOn: "2025-01-21T00:00:00" }
  ];
  assert.equal(eraForCard({ series: "Sun & Moon" }, g), "Modern");
  assert.equal(eraForCard({ series: "Sun & Moon Promo" }, g), "Modern");
  assert.equal(eraForCard({ series: "Scarlet & Violet Base Set" }, g), "Modern");
  assert.equal(eraForCard({ series: "Ex Team Rocket Returns" }, g), "Mid-Era");
  assert.equal(eraForCard({ series: "Team Rocket" }, g), "Vintage");
  assert.equal(eraForCard({ series: "Skyridge" }, g), "Vintage");
  assert.equal(eraForCard({ series: "Gym Challenge" }, g), "Vintage");
  assert.equal(eraForCard({ series: "Mcdonald'S Promo (2025)" }, g), "Modern");
  assert.equal(eraForCard({ series: "Mcdonald'S Promo (2002)" }, g), "Vintage");
  assert.equal(eraForCard({ series: "Adv Expansion Pack" }, []), "Mid-Era");
  // fuzzy matches that disagree are not guessed
  assert.equal(eraForCard({ series: "Moon Pack" }, [{ name: "Old Moon Pack", publishedOn: "1999-01-01" }, { name: "New Moon Pack", publishedOn: "2024-01-01" }]), "");
});

test("eraForCard: a promo's number suffix beats a fuzzy set-name match", () => {
  const g = [{ name: "P Promotional cards", publishedOn: "2001-07-01T00:00:00" }];
  assert.equal(eraForCard({ series: "L-P Promotional Cards", card_code: "046/L-P" }, g), "Mid-Era");
  assert.equal(eraForCard({ series: "P Promotional Cards", card_code: "042/P" }, g), "Vintage");
});

test("eraFromHints: older Mid-Era sets the catalogue does not list by that name", () => {
  for (const s of ["Reviving Legends", "Shockwave! Tyranitar Ex Deck", "Ex Ruby & Sapphire", "Black & White", "Black & White Promo", "Metagross Starter Deck", "Best Of Game"]) assert.equal(eraFromHints({ series: s }), "Mid-Era", s);
});
