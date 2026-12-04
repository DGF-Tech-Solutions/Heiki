import Link from "next/link";
import { AttributeIcon, sayPlain, type EndgameScope } from "@/components/endgame/endgame-parts";
import { chipClass, cx } from "@/components/ui";
import { endgameImageSrc } from "@/lib/games/endgame";
import type { TrainingBoss, TrainingGrottoIndex } from "@/lib/games/endgame-types";
import { gameIconSrc } from "@/lib/games/heroes";
import { rem } from "@/lib/rem";

/**
 * I pezzi della Caverna di addestramento che stanno su tutte e due le pagine.
 *
 * 29/11 sera, richiesta dell'utente: «la pagina è troppo carica e complessa, la voglio
 * il più diretta e navigabile possibile, dev'essere un punto di riferimento» (come
 * l'indice della wiki fandom). Per questo il boss e il livello si scelgono da un posto
 * solo: nell'indice la tabella dei nove boss coi quattro livelli accanto, nella pagina
 * di un boss la fila degli altri boss in cima, al posto della griglia in fondo.
 */

/** Il cut-in del boss: quadrato, intero (`contain`), sul fondo delle card. */
export function BossFace({ boss, scope, size }: { boss: TrainingBoss; scope: EndgameScope; size: number }) {
  if (!boss.cutIn) return <span aria-hidden className="block shrink-0 bg-paper-2" style={{ width: rem(size), height: rem(size) }} />;
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={endgameImageSrc(scope.game, `caverna/${boss.key}-cutin.png`)}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      className="block shrink-0 bg-paper-2 object-contain"
      style={{ width: rem(size), height: rem(size) }}
    />
  );
}

/**
 * Un livello come stelle: tante quante il livello, la stella gialla del Risveglio del
 * gioco (atlas_common `star_icon`). Scelta dell'utente del 29/11 sera: «al posto dei
 * numeri per scegliere i livelli, usa le stelle come in gioco». Senza l'immagine (chi
 * clona il repo senza gli asset) restano le stelle di testo. Il nome del livello per chi
 * non vede lo mette chi le usa.
 */
export function LevelStars({ level, scope, size = 14 }: { level: number; scope: EndgameScope; size?: number }) {
  const image = scope.icons?.risveglio?.includes("stella") ? gameIconSrc(scope.game, "risveglio", "stella") : null;
  return (
    <span aria-hidden className="inline-flex items-center">
      {Array.from({ length: level }, (_, index) =>
        image ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            key={index}
            src={image}
            alt=""
            width={56}
            height={57}
            className="block shrink-0 object-contain"
            // le stelle si toccano appena, come nella fila dei risvegli del gioco
            style={{ width: rem(size), height: rem(size), marginLeft: index === 0 ? 0 : rem(-1) }}
          />
        ) : (
          <span key={index} className="text-gold">
            ★
          </span>
        ),
      )}
    </span>
  );
}

/**
 * I pulsanti dei livelli nella pagina di un boss: le stelle al posto di «Liv. 1».
 * Collegamenti e non schede, come le difficolta' delle altre pagine Endgame
 * (`DifficultyLinks`): il server rende solo il livello scelto.
 */
export function LevelTabs({
  legend,
  levels,
  current,
  href,
  levelName,
  scope,
}: {
  legend: string;
  levels: readonly number[];
  /** la posizione del livello scelto in `levels` */
  current: number;
  href: (level: number) => string;
  /** «Livello 3»: il nome del pulsante per chi non vede le stelle */
  levelName: (level: number) => string;
  scope: EndgameScope;
}) {
  return (
    <nav aria-label={legend}>
      <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
        {levels.map((level, index) => (
          <li key={level}>
            <Link
              href={href(level)}
              scroll={false}
              aria-current={index === current ? "true" : undefined}
              aria-label={levelName(level)}
              className={chipClass(index === current, true, "min-w-11 justify-center px-2.5 max-sm:h-11")}
            >
              <LevelStars level={level} scope={scope} size={16} />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export const bossHref = (scope: EndgameScope, boss: TrainingBoss, level?: number) =>
  `/${scope.game}/caverna-addestramento/${boss.key}${level ? `?livello=${level}` : ""}`;

/** Le grotte coi loro boss, nell'ordine del client; la Grotta delle illusioni non ha boss. */
export function grottoesWithBosses(data: TrainingGrottoIndex) {
  const byKey = new Map(data.bosses.map((boss) => [boss.key, boss]));
  return data.grottoes
    .filter((grotto) => !grotto.special)
    .map((grotto) => ({
      grotto,
      bosses: grotto.bosses.flatMap((key) => {
        const boss = byKey.get(key);
        return boss ? [boss] : [];
      }),
    }));
}

/**
 * La tabella dell'indice: per ogni grotta i suoi tre boss, e accanto a ogni boss i
 * quattro livelli. Un clic porta al livello giusto: chi apre la pagina sa gia' quale
 * boss ha davanti e a che livello (nel gioco le Ambre dicono tutte e due le cose).
 */
export function BossPicker({
  data,
  scope,
  levelLabel,
}: {
  data: TrainingGrottoIndex;
  scope: EndgameScope;
  /** «Gara, livello 3»: il nome dei pulsanti per chi non vede il boss accanto */
  levelLabel: (boss: string, level: number) => string;
}) {
  return (
    <div className="grid gap-x-8 gap-y-10 lg:grid-cols-3">
      {grottoesWithBosses(data).map(({ grotto, bosses }) => (
        <section key={grotto.key} id={`grotta-${grotto.key}`} className="min-w-0 scroll-mt-[120px]">
          <h2 className="m-0 mb-2 flex items-center gap-2 font-display text-[17px] font-extrabold uppercase leading-tight tracking-[0.02em] [font-variation-settings:'wdth'_85]">
            <AttributeIcon code={grotto.attribute} scope={scope} size={20} />
            {sayPlain(grotto.name, scope)}
          </h2>
          <ul className="m-0 list-none border-t border-rule p-0">
            {bosses.map((boss) => {
              const name = sayPlain(boss.name, scope);
              return (
                // sul telefono le stelle vanno sotto il nome, se accanto non ci stanno
                <li key={boss.key} className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-rule py-2">
                  <Link
                    href={bossHref(scope, boss)}
                    className="group flex min-w-40 flex-1 items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  >
                    <BossFace boss={boss} scope={scope} size={56} />
                    <span className="min-w-0 text-[15px] font-semibold leading-tight text-ink group-hover:underline group-hover:underline-offset-4">
                      {name}
                    </span>
                  </Link>
                  <ul className="m-0 ml-auto flex shrink-0 list-none gap-1 p-0">
                    {boss.levels.map((level) => (
                      <li key={level.id}>
                        <Link
                          href={bossHref(scope, boss, level.level)}
                          aria-label={levelLabel(name, level.level)}
                          className={chipClass(false, true, "min-w-9 justify-center px-2 max-sm:h-11 max-sm:min-w-11")}
                        >
                          <LevelStars level={level.level} scope={scope} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/**
 * La fila dei boss in cima alla pagina di un boss: passare a un altro boss senza tornare
 * all'indice. Sul telefono scorre di lato invece di andare a capo, cosi' non spinge il
 * contenuto della pagina sotto lo schermo.
 */
export function BossSwitcher({
  data,
  scope,
  current,
  level,
  label,
}: {
  data: TrainingGrottoIndex;
  scope: EndgameScope;
  current: string;
  /** il livello scelto: passando a un altro boss si resta allo stesso livello */
  level: number;
  label: string;
}) {
  return (
    <nav aria-label={label} className="-mx-1 overflow-x-auto px-1 pb-1">
      <ul className="m-0 flex w-max list-none gap-x-5 gap-y-2 p-0 lg:w-auto lg:flex-wrap">
        {grottoesWithBosses(data).map(({ grotto, bosses }) => (
          <li key={grotto.key} className="flex items-center gap-1.5">
            <span className="flex shrink-0 items-center" title={sayPlain(grotto.name, scope)}>
              <AttributeIcon code={grotto.attribute} scope={scope} size={18} />
            </span>
            <ul className="m-0 flex list-none gap-1 p-0">
              {bosses.map((boss) => {
                const active = boss.key === current;
                return (
                  <li key={boss.key}>
                    <Link
                      href={bossHref(scope, boss, level)}
                      aria-current={active ? "page" : undefined}
                      className={cx(
                        "flex min-h-11 items-center gap-2 py-1 pr-3 pl-1 text-[13px] font-semibold whitespace-nowrap transition-colors",
                        // la scelta dello stile del 04/12: fondo piu' chiaro e bordo chiaro, non il blocco bianco
                        active ? "bg-piastra-forte text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_42%,transparent)]" : "text-ink-2 hover:bg-piastra hover:text-ink",
                      )}
                    >
                      <BossFace boss={boss} scope={scope} size={32} />
                      {sayPlain(boss.name, scope)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Un testo d'aiuto del gioco in paragrafi: il client li separa con «\n\n» (scritto
 * proprio cosi', due caratteri), e dentro un paragrafo va a capo con «\n».
 */
export function gameParagraphs(text: string): string[][] {
  return text
    .split(/(?:\\n|\n){2,}/)
    .map((paragraph) =>
      paragraph
        .split(/\\n|\n/)
        .map((line) => line.trim())
        .filter(Boolean),
    )
    .filter((lines) => lines.length > 0);
}
