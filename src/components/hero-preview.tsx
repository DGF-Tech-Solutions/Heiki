"use client";

/**
 * L'anteprima di un eroe al passaggio del mouse (04/12).
 *
 * Fra gli elementi presi da Collect UI (Tooltip / Popover) l'utente ha scelto questo:
 * ovunque ci sia la card di un eroe, fermarsi sopra apre una piccola scheda con chi e',
 * che rarita', che attributo e quando e' uscito, senza aprire la pagina.
 *
 *   - un solo componente per tutto il gioco: ascolta il documento e riconosce le card
 *     dal link (/<gioco>/eroi/<id>) con un'immagine dentro, cosi' griglie, righe e
 *     liste non vanno toccate una per una; dove l'eroe e' un pulsante e non un link
 *     (tier list, Squadra) lo dice l'attributo `data-anteprima-eroe`
 *   - solo con un mouse vero (hover e puntatore fine): sul telefono il tocco apre la
 *     scheda come prima
 *   - si apre dopo una breve sosta e si chiude uscendo, scorrendo o premendo: chi
 *     attraversa la griglia col mouse non vede lampeggiare niente
 *   - e' un'aggiunta per chi guarda: per il lettore di schermo e' nascosta, perche' le
 *     stesse cose le dice la pagina dell'eroe a cui porta il link
 *   - i dati arrivano una volta (/api/anteprima-eroi) alla prima sosta
 *
 * Dove un'anteprima direbbe solo quello che c'e' gia' scritto accanto, il contenitore
 * porta `data-senza-anteprima`.
 */

import { useEffect, useRef, useState } from "react";
import type { PreviewIndex } from "@/lib/hero-preview-index";
import { gameIconSrc, heroCardSrc } from "@/lib/games/heroes";
import { useLocale } from "@/lib/i18n/client";
import { aggiungiTestiDelGioco, intlLocale, testi, testoDelGioco, type Locale } from "@/lib/i18n/locale";

const TESTI = testi({
  it: { uscita: "Uscita", festival: "Festival", arriva: (r: string) => `arriva a ${r}`, lr: "LR dal" },
  en: { uscita: "Released", festival: "Festival", arriva: (r: string) => `reaches ${r}`, lr: "LR since" },
  fr: { uscita: "Sorti le", festival: "Festival", arriva: (r: string) => `atteint ${r}`, lr: "LR depuis le" },
  de: { uscita: "Erschienen am", festival: "Festival", arriva: (r: string) => `erreicht ${r}`, lr: "LR seit dem" },
  ja: { uscita: "実装日", festival: "フェス", arriva: (r: string) => `最大${r}`, lr: "LR実装日" },
  ko: { uscita: "출시", festival: "페스티벌", arriva: (r: string) => `최대 ${r}`, lr: "LR 출시" },
  "zh-TW": { uscita: "上市", festival: "祭典", arriva: (r: string) => `可升至 ${r}`, lr: "LR 上市" },
  es: { uscita: "Lanzado el", festival: "Festival", arriva: (r: string) => `llega a ${r}`, lr: "LR desde el" },
  pt: { uscita: "Lançado em", festival: "Festival", arriva: (r: string) => `chega a ${r}`, lr: "LR desde" },
  ru: { uscita: "Релиз:", festival: "Фестиваль", arriva: (r: string) => `до ${r}`, lr: "LR с" },
  id: { uscita: "Rilis", festival: "Festival", arriva: (r: string) => `hingga ${r}`, lr: "LR sejak" },
  th: { uscita: "เปิดตัว", festival: "เฟสติวัล", arriva: (r: string) => `อัปได้ถึง ${r}`, lr: "LR ตั้งแต่" },
  "zh-CN": { uscita: "上线", festival: "祭典", arriva: (r: string) => `可升至 ${r}`, lr: "LR 上线" },
});

const SOSTA_MS = 280;
const LARGHEZZA = 300;
const MARGINE = 12;

// `versione`: l'impronta dei dati (hero-preview-index.ts). Nell'indirizzo, cosi' una
// risposta tenuta in cache dal browser non sopravvive a un cambio dei dati. Nelle lingue
// oltre a italiano e inglese anche la lingua (07/12): la risposta porta le sue voci del
// dizionario, che si registrano prima che l'anteprima si disegni
const cache = new Map<string, Promise<PreviewIndex>>();
function loadIndex(game: string, versione: string | null, locale: Locale): Promise<PreviewIndex> {
  const extra = locale !== "it" && locale !== "en";
  const chiave = `${game}:${versione ?? ""}${extra ? `:${locale}` : ""}`;
  let promise = cache.get(chiave);
  if (!promise) {
    const v = versione ? `&v=${encodeURIComponent(versione)}` : "";
    const lingua = extra ? `&lingua=${encodeURIComponent(locale)}` : "";
    promise = fetch(`/api/anteprima-eroi?gioco=${encodeURIComponent(game)}${v}${lingua}`).then(async (r) => {
      if (!r.ok) throw new Error(String(r.status));
      const index = (await r.json()) as PreviewIndex;
      if (index.voci) aggiungiTestiDelGioco(index.voci.locale, index.voci.voci);
      return index;
    });
    promise.catch(() => cache.delete(chiave));
    cache.set(chiave, promise);
  }
  return promise;
}

interface Aperta {
  id: string;
  x: number;
  y: number;
  /** da che parte della card si apre: la freccia di entrata segue */
  lato: "destra" | "sinistra";
}

export function HeroPreview({ game, versione }: { game: string; versione: string | null }) {
  const locale = useLocale();
  const t = TESTI[locale];
  const [index, setIndex] = useState<PreviewIndex | null>(null);
  const [aperta, setAperta] = useState<Aperta | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const percorso = new RegExp(`^/${game}/eroi/([^/?#]+)$`);
    let timer: number | undefined;
    let sopra: Element | null = null;

    const chiudi = () => {
      window.clearTimeout(timer);
      sopra = null;
      setAperta(null);
    };

    const onOver = (event: PointerEvent) => {
      const link = (event.target as Element | null)?.closest?.("[data-anteprima-eroe], a[href]") ?? null;
      if (link === sopra) return;
      window.clearTimeout(timer);
      if (!link || event.buttons !== 0) {
        if (sopra) chiudi();
        return;
      }
      const id =
        link.getAttribute("data-anteprima-eroe") ??
        (link instanceof HTMLAnchorElement && link.querySelector("img") ? percorso.exec(new URL(link.href, location.href).pathname)?.[1] : undefined);
      if (!id || link.closest("dialog, [data-senza-anteprima]")) {
        if (sopra) chiudi();
        return;
      }
      sopra = link;
      loadIndex(game, versione, locale).then(setIndex, () => {});
      timer = window.setTimeout(() => {
        if (sopra !== link) return;
        const r = link.getBoundingClientRect();
        const destra = r.right + MARGINE + LARGHEZZA <= window.innerWidth - MARGINE;
        const x = destra ? r.right + MARGINE : Math.max(MARGINE, r.left - MARGINE - LARGHEZZA);
        setAperta({ id, x, y: r.top, lato: destra ? "destra" : "sinistra" });
      }, SOSTA_MS);
    };

    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerdown", chiudi, true);
    window.addEventListener("scroll", chiudi, { passive: true, capture: true });
    window.addEventListener("blur", chiudi);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerdown", chiudi, true);
      window.removeEventListener("scroll", chiudi, true);
      window.removeEventListener("blur", chiudi);
    };
  }, [game, versione, locale]);

  // dentro lo schermo anche in verticale: misurata dopo il disegno
  useEffect(() => {
    const el = box.current;
    if (!aperta || !el) return;
    const alta = el.offsetHeight;
    const y = Math.min(Math.max(MARGINE, aperta.y), window.innerHeight - MARGINE - alta);
    el.style.top = `${y}px`;
  }, [aperta, index]);

  const hero = aperta && index ? index.heroes.find((h) => h[0] === aperta.id) : undefined;
  if (!aperta || !hero || !index) return null;

  const [id, nameIt, epithetIt, nameEn, epithetEn, obtainedAs, rarity, affinityId, global, festival, lrGlobal, raceCode] = hero;
  // l'italiano in italiano, nelle altre lingue il client (dalle voci arrivate con l'indice), se no l'inglese
  const nella = (italiano: string, inglese: string) => (locale === "it" ? italiano : (testoDelGioco(inglese, locale) ?? inglese));
  const affinity = index.affinities[affinityId];
  const race = raceCode ? index.races[raceCode] : undefined;
  const rarityIcon = (r: string) =>
    index.rarityIcons.includes(r) ? (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img src={gameIconSrc(game, "rarita", r)} alt={r} width={30} height={20} className="h-5 w-auto" />
    ) : (
      <span className="text-[12px] font-semibold">{r}</span>
    );
  const giorno = new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const data = global ? giorno.format(new Date(`${global}T00:00:00Z`)) : null;
  // l'LR uscito lo stesso giorno dell'eroe non aggiunge niente alla riga sopra
  const dataLr = lrGlobal && lrGlobal !== global ? giorno.format(new Date(`${lrGlobal}T00:00:00Z`)) : null;

  return (
    <div
      ref={box}
      aria-hidden
      className="anteprima-eroe"
      data-lato={aperta.lato}
      style={{ left: aperta.x, top: aperta.y, width: LARGHEZZA }}
    >
      <div className="anteprima-testa">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={heroCardSrc(game, id, 2)} alt="" width={64} height={64} className="anteprima-ritratto" />
        <div className="min-w-0">
          <p className="anteprima-nome">{nella(nameIt, nameEn)}</p>
          <p className="anteprima-epiteto">{nella(epithetIt, epithetEn)}</p>
        </div>
      </div>
      <div className="anteprima-dati">
        {affinity ? (
          <span className="anteprima-dato">
            {affinity[2] ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={gameIconSrc(game, "attributo", affinity[2])} alt="" width={20} height={20} className="h-5 w-5" />
            ) : (
              <span className="h-3 w-3 rounded-[3px]" style={{ background: affinity[3] }} />
            )}
            {nella(affinity[0], affinity[1])}
          </span>
        ) : null}
        {race && raceCode ? (
          <span className="anteprima-dato">
            {race[2] ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={gameIconSrc(game, "razza", raceCode)} alt="" width={20} height={20} className="h-5 w-5" />
            ) : null}
            {nella(race[0], race[1])}
          </span>
        ) : null}
        <span className="anteprima-dato">
          {rarityIcon(obtainedAs)}
          {obtainedAs !== rarity ? <span className="text-ink-3">{t.arriva(rarity)}</span> : null}
        </span>
      </div>
      {data ? (
        <p className="anteprima-uscita">
          {t.uscita} {data}
          {festival ? ` · ${t.festival}` : ""}
        </p>
      ) : null}
      {dataLr ? (
        <p className="anteprima-uscita anteprima-uscita--lr">
          {t.lr} {dataLr}
        </p>
      ) : null}
    </div>
  );
}
