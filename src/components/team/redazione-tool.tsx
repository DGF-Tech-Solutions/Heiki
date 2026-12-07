"use client";

/**
 * Il tool per scrivere i team della redazione (07/12, chiesto dall'utente: «un
 * tool per implementare velocemente i team, fatti da noi, quindi separato dalla
 * creazione dell'utente»).
 *
 * Si sceglie il contenuto, si mettono gli eroi posto per posto cercandoli come si
 * parla («escanor lr», «merlin rossa»), con le alternative, l'associato, il
 * costume, la reliquia e il «se no». A destra l'anteprima e' la pagina vera: la
 * disegnano i suoi componenti, coi dati rifatti dal server a ogni modifica, e
 * sopra ci sono i problemi (gli stessi controlli dei test). «Salva» riscrive
 * src/lib/games/<gioco>/team-redazione.ts; col server di sviluppo la pagina Team
 * si aggiorna da sola, e il file si pubblica col sito.
 *
 * Solo in sviluppo, e lo usa la redazione: i testi sono in italiano e in inglese.
 */

import { useEffect, useMemo, useRef, useState, useTransition, type KeyboardEvent, type ReactNode } from "react";
import { anteprimaTeam, salvaTeam, type PreviewResult } from "@/app/[game]/team/redazione/actions";
import { EsitoAzione } from "@/components/momenti/esito";
import { ContentHead } from "@/components/team/content-head";
import { EditorialTeamCard } from "@/components/team/editorial-team";
import { buttonClass, chipClass, cx, Input, Select } from "@/components/ui";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";
import type { ToolHero, ToolModel } from "@/lib/team/editor";
import { searchHeroes } from "@/lib/team/search";
import type {
  EditorialContent,
  EditorialHero,
  EditorialPick,
  EditorialSlot,
  EditorialStat,
  EditorialTeam,
} from "@/lib/team/types";

const TESTI = testi({
  it: {
    contenuti: "Contenuti",
    aggiungiContenuto: "Aggiungi un contenuto",
    contenuto: "Contenuto",
    revisione: "Revisione",
    oggi: "Oggi",
    su: "Sposta su",
    giu: "Sposta giù",
    togli: "Togli",
    team: (n: number) => `Team ${n}`,
    rango: "Rango",
    migliore: "Il migliore",
    alternativa: "Alternativa",
    associati: "Associati",
    associatiElenco: "Scritti nei posti",
    associatiLiberi: "A piacere",
    associatiNo: "Senza associati",
    credito: "Proposto da (username)",
    posti: "Posti",
    tre: "3, senza panchina",
    quattro: "4",
    aggiungiTeam: "Aggiungi un team",
    copiaDa: "Copia un team da…",
    posto: (n: number) => `Posto ${n}`,
    panchina: "panchina",
    eroi: "Eroi",
    aScelta: "A scelta",
    qualsiasi: "Qualsiasi eroe",
    cerca: "Cerca: «escanor lr», «merlin rossa», «sigurd verde»…",
    nessuno: "Nessun eroe trovato",
    alternativeNota: "Il primo è quello proposto, gli altri valgono uguale.",
    lr: "LR",
    lrNo: "LR: non detto",
    lrServe: "LR richiesto",
    lrNonServe: "LR non necessario",
    costume: "Costume",
    senzaCostume: "Nessun costume",
    reliquia: "Reliquia",
    senzaReliquia: "Nessuna reliquia",
    serve: "serve",
    nonServe: "aiuta, non serve",
    associato: "Associato",
    consigliaAssociato: "Consiglia un associato",
    oChi: "Se no, chi dà più…",
    niente: "niente",
    stat: { hp: "PS", atk: "Attacco", def: "Difesa" } as Record<EditorialStat, string>,
    seNo: "Senza costume o reliquia, al suo posto",
    seNoNiente: "Niente",
    problemi: (n: number) => (n === 1 ? "1 problema" : `${n} problemi`),
    tuttoBene: "Nessun problema: si può salvare.",
    aggiorna: "Aggiorno l'anteprima…",
    anteprima: "Anteprima",
    salva: "Salva nel file",
    salvato: "Salvato",
    nonSalvato: "Non salvato:",
    modifiche: "Modifiche non salvate",
    vuoto: "Nessun contenuto: aggiungine uno.",
  },
  en: {
    contenuti: "Content",
    aggiungiContenuto: "Add content",
    contenuto: "Content",
    revisione: "Reviewed",
    oggi: "Today",
    su: "Move up",
    giu: "Move down",
    togli: "Remove",
    team: (n: number) => `Team ${n}`,
    rango: "Rank",
    migliore: "Best",
    alternativa: "Alternative",
    associati: "Associates",
    associatiElenco: "Listed in the slots",
    associatiLiberi: "Any",
    associatiNo: "No associates",
    credito: "Suggested by (username)",
    posti: "Slots",
    tre: "3, no bench",
    quattro: "4",
    aggiungiTeam: "Add a team",
    copiaDa: "Copy a team from…",
    posto: (n: number) => `Slot ${n}`,
    panchina: "bench",
    eroi: "Heroes",
    aScelta: "Your choice",
    qualsiasi: "Any hero",
    cerca: "Search: “escanor lr”, “merlin red”, “sigurd green”…",
    nessuno: "No hero found",
    alternativeNota: "The first one is the suggestion, the others work just as well.",
    lr: "LR",
    lrNo: "LR: not stated",
    lrServe: "LR required",
    lrNonServe: "LR not required",
    costume: "Costume",
    senzaCostume: "No costume",
    reliquia: "Relic",
    senzaReliquia: "No relic",
    serve: "required",
    nonServe: "helps, not required",
    associato: "Associate",
    consigliaAssociato: "Suggest an associate",
    oChi: "Otherwise, whoever gives the most…",
    niente: "nothing",
    stat: { hp: "HP", atk: "Attack", def: "Defense" } as Record<EditorialStat, string>,
    seNo: "Without costume or relic, instead",
    seNoNiente: "Nothing",
    problemi: (n: number) => (n === 1 ? "1 problem" : `${n} problems`),
    tuttoBene: "No problems: ready to save.",
    aggiorna: "Updating the preview…",
    anteprima: "Preview",
    salva: "Save to file",
    salvato: "Saved",
    nonSalvato: "Not saved:",
    modifiche: "Unsaved changes",
    vuoto: "No content yet: add one.",
  },
});

type T = (typeof TESTI)["it"];

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const emptySlot = (): EditorialSlot => ({ pick: { kind: "heroes", options: [] }, associate: null, otherwise: null });
const emptyTeam = (rank: EditorialTeam["rank"]): EditorialTeam => ({
  rank,
  associates: "listed",
  slots: [emptySlot(), emptySlot(), emptySlot(), emptySlot()],
});
const move = <X,>(list: readonly X[], from: number, to: number): X[] => {
  if (to < 0 || to >= list.length) return [...list];
  const out = [...list];
  const [item] = out.splice(from, 1);
  out.splice(to, 0, item!);
  return out;
};
const keyOf = (content: EditorialContent) =>
  [content.selection.mode, content.selection.target ?? "", content.selection.level ?? "", content.selection.transcendent ? "t" : ""].join(":");

/* ---------------------------------------------------------- comandi piccoli -- */

function IconButton({ label, onClick, children, disabled }: { label: string; onClick: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid h-8 min-w-8 place-items-center rounded-[6px] px-1.5 text-[13px] text-ink-2 hover:bg-piastra hover:text-ink disabled:opacity-30 pointer-coarse:h-11 pointer-coarse:min-w-11"
    >
      {children}
    </button>
  );
}

function Moves({ t, index, length, onMove, onRemove }: { t: T; index: number; length: number; onMove: (to: number) => void; onRemove: () => void }) {
  return (
    <span className="flex items-center gap-0.5">
      <IconButton label={t.su} onClick={() => onMove(index - 1)} disabled={index === 0}>
        ↑
      </IconButton>
      <IconButton label={t.giu} onClick={() => onMove(index + 1)} disabled={index === length - 1}>
        ↓
      </IconButton>
      <IconButton label={t.togli} onClick={onRemove}>
        ✕
      </IconButton>
    </span>
  );
}

/* --------------------------------------------------------------- la ricerca -- */

function HeroSearch({ heroes, t, onPick, label }: { heroes: readonly ToolHero[]; t: T; onPick: (hero: ToolHero) => void; label: string }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const results = useMemo(() => searchHeroes(heroes, query), [heroes, query]);
  const pick = (hero: ToolHero | undefined) => {
    if (!hero) return;
    onPick(hero);
    setQuery("");
    setActive(0);
  };
  const onKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      pick(results[active]);
    } else if (event.key === "Escape") {
      setQuery("");
    }
  };
  return (
    <div className="relative mt-1.5">
      <Input
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
        }}
        onKeyDown={onKey}
        placeholder={t.cerca}
        aria-label={label}
        className="h-9! text-[13px]!"
      />
      {query.trim() ? (
        <ul
          role="listbox"
          className="absolute inset-x-0 top-full z-20 m-0 mt-1 max-h-80 list-none overflow-auto rounded-[8px] border border-[var(--color-bordo-sopra,#3a3a3a)] bg-paper-3 p-1"
        >
          {results.length === 0 ? <li className="px-2 py-2 text-[13px] text-ink-3">{t.nessuno}</li> : null}
          {results.map((hero, i) => (
            <li key={hero.id} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => pick(hero)}
                onMouseEnter={() => setActive(i)}
                className={cx(
                  "flex w-full items-center gap-2 rounded-[6px] px-1.5 py-1 text-left text-[13px]",
                  i === active ? "bg-piastra-forte text-ink" : "text-ink-2",
                )}
              >
                <HeroThumb hero={hero} />
                <span className="min-w-0">
                  <span className="block truncate font-medium text-ink">{hero.name}</span>
                  <span className="block truncate text-[12px] text-ink-3">
                    {hero.epithet} · {hero.affinity} · {hero.rarity}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function HeroThumb({ hero }: { hero: ToolHero | undefined }) {
  return (
    <span className="relative block h-8 w-8 shrink-0">
      {hero ? (
        // eslint-disable-next-line @next/next/no-img-element -- card del roster, piccola
        <img src={hero.card} alt="" width={32} height={32} className="block h-8 w-8 rounded-[4px] bg-paper-3" />
      ) : (
        <span className="block h-8 w-8 rounded-[4px] bg-piastra-fondo" />
      )}
      <span aria-hidden className="absolute inset-x-0 -bottom-0.5 h-[2px]" style={{ background: hero?.color ?? "transparent" }} />
    </span>
  );
}

/* ------------------------------------------------------------ gli eroi -- */

function HeroRow({
  entry,
  hero,
  t,
  index,
  length,
  onChange,
  onMove,
  onRemove,
  withItems,
}: {
  entry: EditorialHero;
  hero: ToolHero | undefined;
  t: T;
  index: number;
  length: number;
  onChange: (entry: EditorialHero) => void;
  onMove: (to: number) => void;
  onRemove: () => void;
  /** costume e reliquia: non per gli associati, che non combattono */
  withItems: boolean;
}) {
  const set = (patch: Partial<EditorialHero>) => {
    const next: Record<string, unknown> = { ...entry, ...patch };
    for (const key of Object.keys(next)) if (next[key] === undefined) delete next[key];
    onChange(next as unknown as EditorialHero);
  };
  return (
    <li className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[8px] bg-piastra-fondo p-1.5">
      <HeroThumb hero={hero} />
      <span className="min-w-0 flex-1 basis-32">
        <span className="block truncate text-[13px] font-medium text-ink">{hero?.name ?? entry.hero}</span>
        <span className="block truncate text-[12px] text-ink-3">{hero?.epithet}</span>
      </span>
      {hero?.rarity === "LR" ? (
        <Select
          aria-label={t.lr}
          value={entry.lr ?? ""}
          onChange={(event) => set({ lr: (event.target.value || undefined) as EditorialHero["lr"] })}
          className="h-8! w-auto! px-2! text-[12.5px]!"
        >
          <option value="">{t.lrNo}</option>
          <option value="required">{t.lrServe}</option>
          <option value="optional">{t.lrNonServe}</option>
        </Select>
      ) : null}
      {withItems && hero && hero.costumeSets.length > 0 ? (
        <Select
          aria-label={t.costume}
          value={entry.costumeSet ?? ""}
          onChange={(event) => set({ costumeSet: event.target.value || undefined })}
          className="h-8! w-auto! max-w-56 px-2! text-[12.5px]!"
        >
          <option value="">{t.senzaCostume}</option>
          {hero.costumeSets.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </Select>
      ) : null}
      {withItems && hero && hero.relics.length > 0 ? (
        <>
          <Select
            aria-label={t.reliquia}
            value={entry.relic?.id ?? ""}
            onChange={(event) =>
              set({ relic: event.target.value ? { id: event.target.value, required: entry.relic?.required ?? true } : undefined })
            }
            className="h-8! w-auto! max-w-56 px-2! text-[12.5px]!"
          >
            <option value="">{t.senzaReliquia}</option>
            {hero.relics.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </Select>
          {entry.relic ? (
            <Select
              aria-label={t.reliquia}
              value={entry.relic.required ? "1" : "0"}
              onChange={(event) => set({ relic: { id: entry.relic!.id, required: event.target.value === "1" } })}
              className="h-8! w-auto! px-2! text-[12.5px]!"
            >
              <option value="1">{t.serve}</option>
              <option value="0">{t.nonServe}</option>
            </Select>
          ) : null}
        </>
      ) : null}
      <Moves t={t} index={index} length={length} onMove={onMove} onRemove={onRemove} />
    </li>
  );
}

function HeroList({
  list,
  heroes,
  byId,
  t,
  onChange,
  withItems,
  searchLabel,
}: {
  list: readonly EditorialHero[];
  heroes: readonly ToolHero[];
  byId: ReadonlyMap<string, ToolHero>;
  t: T;
  onChange: (list: EditorialHero[]) => void;
  withItems: boolean;
  searchLabel: string;
}) {
  return (
    <div>
      {list.length > 0 ? (
        <ol className="m-0 grid list-none gap-1 p-0">
          {list.map((entry, i) => (
            <HeroRow
              key={`${entry.hero}-${i}`}
              entry={entry}
              hero={byId.get(entry.hero)}
              t={t}
              index={i}
              length={list.length}
              withItems={withItems}
              onChange={(next) => onChange(list.map((item, j) => (j === i ? next : item)))}
              onMove={(to) => onChange(move(list, i, to))}
              onRemove={() => onChange(list.filter((_, j) => j !== i))}
            />
          ))}
        </ol>
      ) : null}
      {list.length > 1 ? <p className="m-0 mt-1 text-[12px] text-ink-3">{t.alternativeNota}</p> : null}
      <HeroSearch
        heroes={heroes}
        t={t}
        label={searchLabel}
        onPick={(hero) =>
          onChange([...list, { hero: hero.id, ...(hero.rarity === "LR" && list.length === 0 ? { lr: "required" as const } : {}) }])
        }
      />
    </div>
  );
}

/* --------------------------------------------------------------- i posti -- */

function PickEditor({
  pick,
  onChange,
  heroes,
  byId,
  races,
  t,
  searchLabel,
}: {
  pick: EditorialPick;
  onChange: (pick: EditorialPick) => void;
  heroes: readonly ToolHero[];
  byId: ReadonlyMap<string, ToolHero>;
  races: ToolModel["races"];
  t: T;
  searchLabel: string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex gap-1.5" role="radiogroup">
        {(["heroes", "any"] as const).map((kind) => (
          <button
            key={kind}
            type="button"
            role="radio"
            aria-checked={pick.kind === kind}
            onClick={() => onChange(kind === "heroes" ? { kind, options: [] } : { kind, race: null })}
            className={chipClass(pick.kind === kind, false, "h-8 text-[13px]")}
          >
            {kind === "heroes" ? t.eroi : t.aScelta}
          </button>
        ))}
      </div>
      {pick.kind === "heroes" ? (
        <HeroList
          list={pick.options}
          heroes={heroes}
          byId={byId}
          t={t}
          withItems
          searchLabel={searchLabel}
          onChange={(options) => onChange({ kind: "heroes", options })}
        />
      ) : (
        <Select
          aria-label={t.aScelta}
          value={pick.race === null ? "" : String(pick.race)}
          onChange={(event) => onChange({ kind: "any", race: event.target.value ? Number(event.target.value) : null })}
          className="h-9! w-auto! text-[13px]!"
        >
          <option value="">{t.qualsiasi}</option>
          {races.map((race) => (
            <option key={race.code} value={race.code}>
              {race.name}
            </option>
          ))}
        </Select>
      )}
    </div>
  );
}

function SlotEditor({
  slot,
  index,
  bench,
  listed,
  onChange,
  heroes,
  byId,
  races,
  t,
}: {
  slot: EditorialSlot;
  index: number;
  bench: boolean;
  listed: boolean;
  onChange: (slot: EditorialSlot) => void;
  heroes: readonly ToolHero[];
  byId: ReadonlyMap<string, ToolHero>;
  races: ToolModel["races"];
  t: T;
}) {
  const title = `${t.posto(index + 1)}${bench ? ` (${t.panchina})` : ""}`;
  return (
    <fieldset className="m-0 min-w-0 rounded-[8px] border border-rule p-3">
      <legend className="px-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-3">{title}</legend>
      <PickEditor
        pick={slot.pick}
        onChange={(pick) => onChange({ ...slot, pick })}
        heroes={heroes}
        byId={byId}
        races={races}
        t={t}
        searchLabel={title}
      />

      <div className="mt-3 border-t border-rule-2 pt-2">
        <span className="block text-[12px] text-ink-3">{t.seNo}</span>
        <div className="mt-1 flex gap-1.5">
          {(["none", "heroes", "any"] as const).map((kind) => {
            const current = slot.otherwise === null ? "none" : slot.otherwise.kind;
            return (
              <button
                key={kind}
                type="button"
                aria-pressed={current === kind}
                onClick={() =>
                  onChange({
                    ...slot,
                    otherwise: kind === "none" ? null : kind === "heroes" ? { kind, options: [] } : { kind, race: null },
                  })
                }
                className={chipClass(current === kind, false, "h-8 text-[13px]")}
              >
                {kind === "none" ? t.seNoNiente : kind === "heroes" ? t.eroi : t.aScelta}
              </button>
            );
          })}
        </div>
        {slot.otherwise ? (
          <div className="mt-1.5">
            {slot.otherwise.kind === "heroes" ? (
              <HeroList
                list={slot.otherwise.options}
                heroes={heroes}
                byId={byId}
                t={t}
                withItems={false}
                searchLabel={`${title}: ${t.seNo}`}
                onChange={(options) => onChange({ ...slot, otherwise: { kind: "heroes", options } })}
              />
            ) : (
              <Select
                aria-label={t.aScelta}
                value={slot.otherwise.race === null ? "" : String(slot.otherwise.race)}
                onChange={(event) =>
                  onChange({ ...slot, otherwise: { kind: "any", race: event.target.value ? Number(event.target.value) : null } })
                }
                className="h-9! w-auto! text-[13px]!"
              >
                <option value="">{t.qualsiasi}</option>
                {races.map((race) => (
                  <option key={race.code} value={race.code}>
                    {race.name}
                  </option>
                ))}
              </Select>
            )}
          </div>
        ) : null}
      </div>

      {listed ? (
        <div className="mt-3 border-t border-rule-2 pt-2">
          <label className="flex min-h-8 items-center gap-2 text-[13px] text-ink-2">
            <input
              type="checkbox"
              checked={slot.associate !== null}
              onChange={(event) => onChange({ ...slot, associate: event.target.checked ? { options: [], orBest: null } : null })}
            />
            {t.consigliaAssociato}
          </label>
          {slot.associate ? (
            <div className="mt-1">
              <HeroList
                list={slot.associate.options}
                heroes={heroes}
                byId={byId}
                t={t}
                withItems={false}
                searchLabel={`${title}: ${t.associato}`}
                onChange={(options) => onChange({ ...slot, associate: { options, orBest: slot.associate!.orBest } })}
              />
              <label className="mt-1.5 flex flex-wrap items-center gap-2 text-[13px] text-ink-2">
                {t.oChi}
                <Select
                  value={slot.associate.orBest ?? ""}
                  onChange={(event) =>
                    onChange({
                      ...slot,
                      associate: { options: slot.associate!.options, orBest: (event.target.value || null) as EditorialStat | null },
                    })
                  }
                  className="h-8! w-auto! px-2! text-[12.5px]!"
                >
                  <option value="">{t.niente}</option>
                  {(["hp", "atk", "def"] as const).map((stat) => (
                    <option key={stat} value={stat}>
                      {t.stat[stat]}
                    </option>
                  ))}
                </Select>
              </label>
            </div>
          ) : null}
        </div>
      ) : null}
    </fieldset>
  );
}

/* ------------------------------------------------------------------ il tool -- */

export function RedazioneTool({ model }: { model: ToolModel }) {
  const locale = useLocale();
  const t = TESTI[locale === "it" ? "it" : "en"];
  const [contents, setContents] = useState<EditorialContent[]>(() => [...model.contents]);
  const [current, setCurrent] = useState(0);
  const [preview, setPreview] = useState<PreviewResult | null>(null);
  const [previewing, startPreview] = useTransition();
  const [saving, startSave] = useTransition();
  const [saved, setSaved] = useState(false);
  const [saveProblems, setSaveProblems] = useState<readonly string[]>([]);
  const [dirty, setDirty] = useState(false);
  const firstRun = useRef(true);

  const byId = useMemo(() => new Map(model.heroes.map((hero) => [hero.id, hero])), [model.heroes]);
  const selectionByKey = useMemo(() => new Map(model.selections.map((item) => [item.key, item])), [model.selections]);
  const groups = useMemo(() => {
    const out: { name: string; items: ToolModel["selections"][number][] }[] = [];
    for (const item of model.selections) {
      const group = out.find((entry) => entry.name === item.group);
      if (group) group.items.push(item);
      else out.push({ name: item.group, items: [item] });
    }
    return out;
  }, [model.selections]);

  // l'anteprima si rifa' sul server poco dopo l'ultima modifica
  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        startPreview(async () => {
          setPreview(await anteprimaTeam(model.game, contents));
        });
      },
      firstRun.current ? 0 : 350,
    );
    firstRun.current = false;
    return () => window.clearTimeout(timer);
  }, [contents, model.game]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const change = (next: EditorialContent[]) => {
    setContents(next);
    setDirty(true);
    setSaved(false);
    setSaveProblems([]);
  };
  const content = contents[current];
  const updateContent = (fn: (content: EditorialContent) => EditorialContent) =>
    change(contents.map((item, i) => (i === current ? fn(item) : item)));
  const updateTeam = (ti: number, fn: (team: EditorialTeam) => EditorialTeam) =>
    updateContent((item) => ({ ...item, teams: item.teams.map((team, j) => (j === ti ? fn(team) : team)) }));

  const used = new Set(contents.map(keyOf));
  const free = model.selections.filter((item) => !used.has(item.key));
  const view = preview?.views[current];
  const problems = preview?.problems ?? [];

  const save = () =>
    startSave(async () => {
      const result = await salvaTeam(model.game, contents);
      if (result.ok) {
        setDirty(false);
        setSaved(true);
        window.setTimeout(() => setSaved(false), 1700);
      } else {
        setSaveProblems(result.problems);
      }
    });

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="min-w-0">
        {/* i contenuti: uno si modifica alla volta */}
        <nav aria-label={t.contenuti} className="mb-4 flex flex-wrap gap-1.5">
          {contents.map((item, i) => (
            <button
              key={keyOf(item)}
              type="button"
              aria-current={i === current ? "true" : undefined}
              onClick={() => setCurrent(i)}
              className={chipClass(i === current, false, "h-9 text-[13px]")}
            >
              {selectionByKey.get(keyOf(item))?.label ?? keyOf(item)}
            </button>
          ))}
          {free.length > 0 ? (
            <Select
              aria-label={t.aggiungiContenuto}
              value=""
              onChange={(event) => {
                const found = selectionByKey.get(event.target.value);
                if (!found) return;
                change([...contents, { selection: found.selection, updated: today(), teams: [emptyTeam("best")] }]);
                setCurrent(contents.length);
              }}
              className="h-9! w-auto! text-[13px]!"
            >
              <option value="">{t.aggiungiContenuto}</option>
              {groups.map((group) => (
                <optgroup key={group.name} label={group.name}>
                  {group.items
                    .filter((item) => !used.has(item.key))
                    .map((item) => (
                      <option key={item.key} value={item.key}>
                        {item.label}
                      </option>
                    ))}
                </optgroup>
              ))}
            </Select>
          ) : null}
        </nav>

        {!content ? (
          <p className="text-ink-2">{t.vuoto}</p>
        ) : (
          <div className="p5-corner border border-rule bg-paper-2 p-4">
            <div className="mb-4 flex flex-wrap items-end gap-3">
              <label className="grid gap-1 text-[12px] text-ink-3">
                {t.contenuto}
                <Select
                  value={keyOf(content)}
                  onChange={(event) => {
                    const found = selectionByKey.get(event.target.value);
                    if (found) updateContent((item) => ({ ...item, selection: found.selection }));
                  }}
                  className="h-9! w-auto! text-[13px]!"
                >
                  {groups.map((group) => (
                    <optgroup key={group.name} label={group.name}>
                      {group.items
                        .filter((item) => item.key === keyOf(content) || !used.has(item.key))
                        .map((item) => (
                          <option key={item.key} value={item.key}>
                            {item.label}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </Select>
              </label>
              <label className="grid gap-1 text-[12px] text-ink-3">
                {t.revisione}
                <span className="flex gap-1.5">
                  <Input
                    type="date"
                    value={content.updated}
                    onChange={(event) => updateContent((item) => ({ ...item, updated: event.target.value }))}
                    className="h-9! w-auto! text-[13px]!"
                  />
                  <button type="button" className={buttonClass("ghost", "sm")} onClick={() => updateContent((item) => ({ ...item, updated: today() }))}>
                    {t.oggi}
                  </button>
                </span>
              </label>
              <span className="ml-auto">
                <Moves
                  t={t}
                  index={current}
                  length={contents.length}
                  onMove={(to) => {
                    change(move(contents, current, to));
                    setCurrent(Math.max(0, Math.min(to, contents.length - 1)));
                  }}
                  onRemove={() => {
                    change(contents.filter((_, i) => i !== current));
                    setCurrent(Math.max(0, current - 1));
                  }}
                />
              </span>
            </div>

            <div className="grid gap-5">
              {content.teams.map((team, ti) => (
                <section key={ti} className="border-t border-rule pt-3">
                  <div className="mb-3 flex flex-wrap items-end gap-3">
                    <h3 className="m-0 mr-2 text-[15px] font-semibold text-ink">{t.team(ti + 1)}</h3>
                    <label className="grid gap-1 text-[12px] text-ink-3">
                      {t.rango}
                      <Select
                        value={team.rank}
                        onChange={(event) => updateTeam(ti, (item) => ({ ...item, rank: event.target.value as EditorialTeam["rank"] }))}
                        className="h-8! w-auto! px-2! text-[12.5px]!"
                      >
                        <option value="best">{t.migliore}</option>
                        <option value="alternative">{t.alternativa}</option>
                      </Select>
                    </label>
                    <label className="grid gap-1 text-[12px] text-ink-3">
                      {t.associati}
                      <Select
                        value={team.associates}
                        onChange={(event) =>
                          updateTeam(ti, (item) => {
                            const associates = event.target.value as EditorialTeam["associates"];
                            // fuori da «scritti nei posti» gli associati dei posti non hanno senso
                            const slots = associates === "listed" ? item.slots : item.slots.map((slot) => ({ ...slot, associate: null }));
                            return { ...item, associates, slots };
                          })
                        }
                        className="h-8! w-auto! px-2! text-[12.5px]!"
                      >
                        <option value="listed">{t.associatiElenco}</option>
                        <option value="free">{t.associatiLiberi}</option>
                        <option value="none">{t.associatiNo}</option>
                      </Select>
                    </label>
                    <label className="grid gap-1 text-[12px] text-ink-3">
                      {t.posti}
                      <Select
                        value={String(team.slots.length)}
                        onChange={(event) =>
                          updateTeam(ti, (item) => ({
                            ...item,
                            slots: event.target.value === "3" ? item.slots.slice(0, 3) : [...item.slots.slice(0, 3), item.slots[3] ?? emptySlot()],
                          }))
                        }
                        className="h-8! w-auto! px-2! text-[12.5px]!"
                      >
                        <option value="4">{t.quattro}</option>
                        <option value="3">{t.tre}</option>
                      </Select>
                    </label>
                    <label className="grid gap-1 text-[12px] text-ink-3">
                      {t.credito}
                      <Input
                        value={team.credit ?? ""}
                        onChange={(event) =>
                          updateTeam(ti, (item) => {
                            const { credit: _old, ...rest } = item;
                            return event.target.value ? { ...rest, credit: event.target.value } : rest;
                          })
                        }
                        className="h-8! w-40! px-2! text-[12.5px]!"
                      />
                    </label>
                    <span className="ml-auto">
                      <Moves
                        t={t}
                        index={ti}
                        length={content.teams.length}
                        onMove={(to) => updateContent((item) => ({ ...item, teams: move(item.teams, ti, to) }))}
                        onRemove={() => updateContent((item) => ({ ...item, teams: item.teams.filter((_, j) => j !== ti) }))}
                      />
                    </span>
                  </div>
                  <div className="grid gap-3 lg:grid-cols-2">
                    {team.slots.map((slot, si) => (
                      <SlotEditor
                        key={si}
                        slot={slot}
                        index={si}
                        bench={si === 3 && content.selection.mode !== "creature-nest"}
                        listed={team.associates === "listed"}
                        heroes={model.heroes}
                        byId={byId}
                        races={model.races}
                        t={t}
                        onChange={(next) => updateTeam(ti, (item) => ({ ...item, slots: item.slots.map((s, j) => (j === si ? next : s)) }))}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-rule pt-3">
              <button
                type="button"
                className={buttonClass("outline", "sm")}
                onClick={() => updateContent((item) => ({ ...item, teams: [...item.teams, emptyTeam(item.teams.length === 0 ? "best" : "alternative")] }))}
              >
                {t.aggiungiTeam}
              </button>
              <Select
                aria-label={t.copiaDa}
                value=""
                onChange={(event) => {
                  const [ci, ti] = event.target.value.split(":").map(Number);
                  const team = contents[ci!]?.teams[ti!];
                  if (team) updateContent((item) => ({ ...item, teams: [...item.teams, { ...team, rank: item.teams.length === 0 ? "best" : team.rank }] }));
                }}
                className="h-8! w-auto! px-2! text-[12.5px]!"
              >
                <option value="">{t.copiaDa}</option>
                {contents.map((item, ci) =>
                  item.teams.map((_, ti) => (
                    <option key={`${ci}:${ti}`} value={`${ci}:${ti}`}>
                      {selectionByKey.get(keyOf(item))?.label ?? keyOf(item)} · {t.team(ti + 1)}
                    </option>
                  )),
                )}
              </Select>
            </div>
          </div>
        )}
      </div>

      {/* l'anteprima: i componenti della pagina vera */}
      <aside aria-label={t.anteprima} className="min-w-0 xl:sticky xl:top-[88px]">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={save}
            disabled={saving || problems.length > 0 || !dirty}
            className={buttonClass("primary", "md", "disabled:opacity-50")}
          >
            <EsitoAzione fatto={saved} icona={<span aria-hidden>↓</span>} testo={t.salva} testoFatto={t.salvato} />
          </button>
          {dirty ? <span className="text-[13px] text-ink-3">{t.modifiche}</span> : null}
          {previewing ? <span className="text-[13px] text-ink-3">{t.aggiorna}</span> : null}
        </div>
        {saveProblems.length > 0 ? (
          <div role="alert" className="mb-3 text-[13px] text-hot">
            {t.nonSalvato}
            <ul className="m-0 mt-1 pl-5">
              {saveProblems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          </div>
        ) : null}
        <div role="status" className="mb-4 text-[13px]">
          {problems.length === 0 ? (
            <span className="text-ink-2">{t.tuttoBene}</span>
          ) : (
            <details open className="text-hot">
              <summary className="cursor-pointer font-medium">{t.problemi(problems.length)}</summary>
              <ul className="m-0 mt-1 max-h-48 overflow-auto pl-5">
                {problems.map((problem) => (
                  <li key={problem}>{problem}</li>
                ))}
              </ul>
            </details>
          )}
        </div>
        {view ? (
          <div className="p5-corner border border-rule bg-paper-2 p-4">
            <ContentHead view={view} />
            <div className="grid gap-6">
              {view.teams.map((team, i) => (
                <div key={i} className={cx(i > 0 && "border-t border-rule pt-5")}>
                  <EditorialTeamCard team={team} locale={locale} />
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
