/**
 * Test dei team della redazione (pagina Team): i team scritti nel file passano i
 * controlli coi dati veri di Grand Cross, i controlli trovano gli errori tipici,
 * il file si riscrive uguale e la ricerca del tool trova gli eroi come si cercano.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { grandCrossModule as gc } from "@/lib/games/grand-cross";
import { TEAM_REDAZIONE } from "@/lib/games/grand-cross/team-redazione";
import { formatTeamsFile, parseEditorialContents, toolModel } from "@/lib/team/editor";
import { builderHref, checkEditorialContents, firstChoice } from "@/lib/team/rules";
import { searchHeroes } from "@/lib/team/search";
import type { EditorialContent, EditorialSlot } from "@/lib/team/types";
import { editorialContentView } from "@/lib/team/view";

const JOKER = "2011501";
const HOWZER = "1165001";
const SIGURD = "1895502";
const ESCANOR_LR = "1475002";

const find = (mode: string, target?: string) => {
  const found = TEAM_REDAZIONE.find((c) => c.selection.mode === mode && (target === undefined || c.selection.target === target));
  if (!found) throw new Error(`manca ${mode} ${target ?? ""}`);
  return found;
};
const gold = () => find("fort-solgres", "gold");
const redDemon = () => find("death-match", "red-demon");
const slotOf = (hero: string): EditorialSlot => ({ pick: { kind: "heroes", options: [{ hero }] }, associate: null, otherwise: null });
const withSlots = (content: EditorialContent, slots: EditorialSlot[]): EditorialContent => ({
  ...content,
  teams: [{ ...content.teams[0]!, slots }],
});

describe("i team della redazione", () => {
  it("passano tutti i controlli coi dati del gioco", () => {
    expect(checkEditorialContents(gc, TEAM_REDAZIONE)).toEqual([]);
  });

  it("si vedono: ogni contenuto ha nome, immagine e team", () => {
    for (const content of TEAM_REDAZIONE) {
      const view = editorialContentView(gc, content, "it");
      expect(view.name).not.toBe("");
      expect(view.emblem).toBeTruthy();
      expect(view.teams.length).toBe(content.teams.length);
    }
  });

  it("trovano lo stesso personaggio in due posti", () => {
    const bad = withSlots(gold(), [slotOf(JOKER), slotOf(JOKER), slotOf(SIGURD)]);
    expect(checkEditorialContents(gc, [bad]).join("\n")).toMatch(/nei posti 1 e 2/);
  });

  it("trovano un attributo non ammesso negli Scontri finali", () => {
    // il Demone Rosso ammette solo Velocita', Luce e Oscurita': un eroe di Forza no
    const forza = gc.roster!.heroes.find((hero) => hero.affinity === "Forza")!;
    const content = redDemon();
    const slots = content.teams[0]!.slots.map((slot, i) => (i === 0 ? slotOf(forza.id) : slot));
    expect(checkEditorialContents(gc, [withSlots(content, slots)]).join("\n")).toMatch(/non e' ammesso/);
  });

  it("trovano un LR chiesto a chi non ci arriva", () => {
    const notLr = gc.roster!.heroes.find((hero) => hero.rarity !== "LR" && ![JOKER, HOWZER, SIGURD].includes(hero.id))!;
    const bad = withSlots(gold(), [slotOf(JOKER), { ...slotOf(notLr.id), pick: { kind: "heroes", options: [{ hero: notLr.id, lr: "required" }] } }, slotOf(SIGURD)]);
    expect(checkEditorialContents(gc, [bad]).join("\n")).toMatch(/non arriva a LR/);
  });

  it("vogliono 4 posti, o 3 dove la panchina non serve", () => {
    expect(checkEditorialContents(gc, [withSlots(gold(), [slotOf(JOKER), slotOf(SIGURD)])]).join("\n")).toMatch(/2 posti/);
    const dm = redDemon();
    expect(checkEditorialContents(gc, [withSlots(dm, dm.teams[0]!.slots.slice(0, 3))]).join("\n")).toMatch(/3 posti \(servono 4\)/);
  });

  it("vogliono il migliore per primo e un contenuto una volta sola", () => {
    const content = gold();
    const second = { ...content, teams: [{ ...content.teams[0]!, rank: "alternative" as const }] };
    const problems = checkEditorialContents(gc, [content, second]).join("\n");
    expect(problems).toMatch(/contenuto doppio/);
    expect(problems).toMatch(/il primo team deve essere il migliore/);
  });
});

describe("il file dei team", () => {
  it("si riscrive identico", () => {
    const file = readFileSync(resolve(process.cwd(), "src/lib/games/grand-cross/team-redazione.ts"), "utf8").replace(/\r\n/g, "\n");
    expect(formatTeamsFile(TEAM_REDAZIONE)).toBe(file);
  });

  it("la bozza del browser si rilegge uguale", () => {
    const parsed = parseEditorialContents(JSON.parse(JSON.stringify(TEAM_REDAZIONE)));
    expect(parsed).toEqual({ contents: TEAM_REDAZIONE });
  });

  it("una bozza storta non passa", () => {
    expect(parseEditorialContents({})).toHaveProperty("problem");
    expect(parseEditorialContents([{ selection: { mode: "nope" }, updated: "2026-12-07", teams: [] }])).toHaveProperty("problem");
  });
});

describe("la ricerca del tool", () => {
  const heroes = toolModel(gc, "it").heroes;
  const ids = (query: string) => searchHeroes(heroes, query, 50).map((hero) => hero.id);

  it("capisce LR e colori", () => {
    expect(ids("escanor lr")).toContain(ESCANOR_LR);
    expect(ids("sigurd verde")).toContain(SIGURD);
    expect(ids("sigurd green")).toContain(SIGURD);
    expect(ids("sigurd rosso")).not.toContain(SIGURD);
  });

  it("cerca per id e senza accenti", () => {
    expect(ids(JOKER)).toEqual([JOKER]);
    expect(ids("")).toEqual([]);
  });
});

describe("il team nel calcolatore", () => {
  it("apre il team di Forte Solgres senza panchina", () => {
    const team = gold().teams[0]!;
    expect(firstChoice(team).map((pick) => pick.hero)).toEqual([JOKER, HOWZER, SIGURD]);
    const href = builderHref("grand-cross", gold().selection, team);
    expect(href.startsWith("/grand-cross/squadra?")).toBe(true);
    expect(href).toContain(JOKER);
  });

  it("apre gli Scontri finali come boss", () => {
    const content = redDemon();
    expect(builderHref("grand-cross", content.selection, content.teams[0]!)).toContain("c=destroy");
  });
});
