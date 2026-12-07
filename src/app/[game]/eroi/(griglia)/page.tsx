import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { RosterBrowser } from "@/components/heroes/roster-browser";
import { PageHeader } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { affinityLabel } from "@/lib/games/grand-cross/roster";
import { eroePerIlBrowser } from "@/lib/games/heroes";
import { requireGameModule } from "@/lib/games/registry";
import type { HeroLabel } from "@/lib/games/types";
import { inLingua, testi } from "@/lib/i18n/locale";
import { TestiDelGioco } from "@/lib/i18n/client";
import { getLocale, vociDelGioco } from "@/lib/i18n/server";

/**
 * Eroi.
 *
 * Il roster completo, quello che si sfoglia. E' diverso da Personaggi, che
 * elenca le unita' che il motore sa simulare: quelle hanno moltiplicatori
 * calibrati a mano e per ora sono una manciata. Qui ci sono tutte, perche' per
 * riconoscere un eroe e sapere che attributo ha non serve aver calibrato niente.
 *
 * Le due sezioni convergeranno man mano che il dataset cresce.
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Eroi di ${gioco}`,
    descrizione: (gioco: string) => `Roster completo di ${gioco}, filtrabile per rarità e attributo.`,
    gioco: "gioco",
    questoGioco: "questo gioco",
    eroi: "Eroi",
    introduzione: (eroi: number, contati: number, grado: string) => `${eroi} eroi, ${contati} di grado ${grado}.`,
    card: "Le card sono quelle del gioco, ricostruite dagli asset del client: cornice, sfondo di rarità e bollino dell'attributo.",
    diritti: (editore: string) =>
      `Immagini e nomi appartengono a ${editore} e sono qui a scopo di consultazione.`,
    ordine: "In ordine d'uscita sul server globale, dal più recente. Banner, date ed eventi:",
    uscite: "Uscite",
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} Heroes`,
    descrizione: (gioco: string) => `Full ${gioco} roster, filterable by rarity and attribute.`,
    gioco: "game",
    questoGioco: "this game",
    eroi: "Heroes",
    introduzione: (eroi: number, contati: number, grado: string) => `${eroi} heroes, ${contati} of them ${grado}.`,
    card: "The cards are the game's own, rebuilt from the client assets: frame, rarity background and attribute badge.",
    diritti: (editore: string) =>
      `Images and names belong to ${editore} and are shown here for reference.`,
    ordine: "In global release order, newest first. Banners, dates and events:",
    uscite: "Releases",
  },
  fr: {
    titoloPagina: (gioco: string) => `Héros de ${gioco}`,
    descrizione: (gioco: string) => `Roster complet de ${gioco}, filtrable par rareté et attribut.`,
    gioco: "jeu",
    questoGioco: "ce jeu",
    eroi: "Héros",
    introduzione: (eroi: number, contati: number, grado: string) => `${eroi} héros, dont ${contati} ${grado}.`,
    card: "Les cartes sont celles du jeu, reconstruites à partir des ressources du client : cadre, fond de rareté et pastille d'attribut.",
    diritti: (editore: string) =>
      `Les images et les noms appartiennent à ${editore} et figurent ici à titre de référence.`,
    ordine: "Dans l'ordre de sortie sur le serveur global, du plus récent au plus ancien. Bannières, dates et événements :",
    uscite: "Sorties",
  },
  de: {
    titoloPagina: (gioco: string) => `Helden in ${gioco}`,
    descrizione: (gioco: string) => `Vollständiger Roster von ${gioco}, filterbar nach Seltenheit und Attribut.`,
    gioco: "Spiel",
    questoGioco: "dieses Spiel",
    eroi: "Helden",
    introduzione: (eroi: number, contati: number, grado: string) => `${eroi} Helden, davon ${contati} ${grado}.`,
    card: "Die Karten sind die des Spiels, nachgebaut aus den Client-Assets: Rahmen, Seltenheitshintergrund und Attributabzeichen.",
    diritti: (editore: string) =>
      `Bilder und Namen gehören ${editore} und dienen hier nur zum Nachschlagen.`,
    ordine: "In der Reihenfolge der globalen Veröffentlichung, neueste zuerst. Banner, Daten und Events:",
    uscite: "Veröffentlichungen",
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco}の英雄`,
    descrizione: (gioco: string) => `${gioco}の全英雄一覧。レアリティと属性で絞り込めます。`,
    gioco: "ゲーム",
    questoGioco: "このゲーム",
    eroi: "英雄",
    introduzione: (eroi: number, contati: number, grado: string) => `英雄${eroi}人、うち${grado}は${contati}人。`,
    card: "カードはゲームのものを、クライアントのアセットから再構成しています。フレーム、レアリティ背景、属性バッジです。",
    diritti: (editore: string) =>
      `画像と名称は${editore}に帰属し、参照目的で掲載しています。`,
    ordine: "グローバル版の実装順で、新しい順に並んでいます。ピックアップ、日程、イベントは：",
    uscite: "実装予定",
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 영웅`,
    descrizione: (gioco: string) => `${gioco} 전체 영웅 목록. 등급과 속성으로 필터링할 수 있습니다.`,
    gioco: "게임",
    questoGioco: "이 게임",
    eroi: "영웅",
    introduzione: (eroi: number, contati: number, grado: string) => `영웅 ${eroi}명, 그중 ${grado} ${contati}명.`,
    card: "카드는 게임의 카드를 클라이언트 에셋으로 재구성한 것입니다. 프레임, 등급 배경, 속성 배지가 포함됩니다.",
    diritti: (editore: string) =>
      `이미지와 이름은 ${editore}에 있으며, 참고용으로 게재합니다.`,
    ordine: "글로벌 서버 출시 순서이며, 최신순입니다. 픽업, 날짜, 이벤트:",
    uscite: "출시",
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco} 英雄`,
    descrizione: (gioco: string) => `${gioco} 完整英雄列表，可依稀有度和屬性篩選。`,
    gioco: "遊戲",
    questoGioco: "這款遊戲",
    eroi: "英雄",
    introduzione: (eroi: number, contati: number, grado: string) => `共 ${eroi} 名英雄，其中 ${grado} ${contati} 名。`,
    card: "卡片取自遊戲，由客戶端素材重建：外框、稀有度背景和屬性徽章。",
    diritti: (editore: string) =>
      `圖片與名稱歸 ${editore} 所有，僅供參考。`,
    ordine: "依國際服上市順序排列，最新的在前。卡池、日期與活動：",
    uscite: "上市",
  },
  es: {
    titoloPagina: (gioco: string) => `Héroes de ${gioco}`,
    descrizione: (gioco: string) => `Lista completa de héroes de ${gioco}, filtrable por rareza y atributo.`,
    gioco: "juego",
    questoGioco: "este juego",
    eroi: "Héroes",
    introduzione: (eroi: number, contati: number, grado: string) => `${eroi} héroes, ${contati} de ellos ${grado}.`,
    card: "Las cartas son las del juego, reconstruidas a partir de los recursos del cliente: marco, fondo de rareza e insignia de atributo.",
    diritti: (editore: string) =>
      `Las imágenes y los nombres pertenecen a ${editore} y se muestran aquí como referencia.`,
    ordine: "Por orden de lanzamiento en el servidor global, del más reciente al más antiguo. Banners, fechas y eventos:",
    uscite: "Lanzamientos",
  },
  pt: {
    titoloPagina: (gioco: string) => `Heróis de ${gioco}`,
    descrizione: (gioco: string) => `Lista completa de heróis de ${gioco}, com filtros por raridade e atributo.`,
    gioco: "jogo",
    questoGioco: "este jogo",
    eroi: "Heróis",
    introduzione: (eroi: number, contati: number, grado: string) => `${eroi} heróis, ${contati} deles ${grado}.`,
    card: "As cartas são as do próprio jogo, reconstruídas a partir dos assets do cliente: moldura, fundo de raridade e selo de atributo.",
    diritti: (editore: string) =>
      `Imagens e nomes pertencem a ${editore} e são exibidos aqui para consulta.`,
    ordine: "Em ordem de lançamento no servidor global, do mais recente ao mais antigo. Banners, datas e eventos:",
    uscite: "Lançamentos",
  },
  ru: {
    titoloPagina: (gioco: string) => `Герои ${gioco}`,
    descrizione: (gioco: string) => `Полный список героев ${gioco} с фильтрами по редкости и атрибуту.`,
    gioco: "игры",
    questoGioco: "этой игры",
    eroi: "Герои",
    introduzione: (eroi: number, contati: number, grado: string) =>
      `${eroi} ${eroi % 10 === 1 && eroi % 100 !== 11 ? "герой" : eroi % 10 >= 2 && eroi % 10 <= 4 && (eroi % 100 < 12 || eroi % 100 > 14) ? "героя" : "героев"}, из них ${contati} ${grado}.`,
    card: "Карты взяты из игры и воссозданы по ресурсам клиента: рамка, фон редкости и значок атрибута.",
    diritti: (editore: string) =>
      `Изображения и названия принадлежат ${editore} и приведены здесь для справки.`,
    ordine: "В порядке выхода на глобальном сервере, сначала новые. Баннеры, даты и события:",
    uscite: "Релизы",
  },
  id: {
    titoloPagina: (gioco: string) => `Hero ${gioco}`,
    descrizione: (gioco: string) => `Daftar lengkap hero ${gioco}, bisa difilter berdasarkan kelangkaan dan atribut.`,
    gioco: "game",
    questoGioco: "game ini",
    eroi: "Hero",
    introduzione: (eroi: number, contati: number, grado: string) => `${eroi} hero, ${contati} di antaranya ${grado}.`,
    card: "Kartunya diambil dari game, disusun ulang dari aset client: bingkai, latar kelangkaan, dan lencana atribut.",
    diritti: (editore: string) =>
      `Gambar dan nama adalah milik ${editore} dan ditampilkan di sini sebagai referensi.`,
    ordine: "Diurutkan berdasarkan rilis di server global, terbaru di atas. Banner, tanggal, dan event:",
    uscite: "Rilis",
  },
  th: {
    titoloPagina: (gioco: string) => `ฮีโร่ ${gioco}`,
    descrizione: (gioco: string) => `รายชื่อฮีโร่ทั้งหมดของ ${gioco} กรองตามความหายากและธาตุได้`,
    gioco: "เกม",
    questoGioco: "เกมนี้",
    eroi: "ฮีโร่",
    introduzione: (eroi: number, contati: number, grado: string) => `ฮีโร่ ${eroi} ตัว เป็น ${grado} ${contati} ตัว`,
    card: "การ์ดเป็นของเกมเอง สร้างขึ้นใหม่จากแอสเซ็ตของไคลเอนต์ ได้แก่ กรอบ พื้นหลังตามความหายาก และตราธาตุ",
    diritti: (editore: string) =>
      `ภาพและชื่อเป็นของ ${editore} และแสดงไว้เพื่อการอ้างอิง`,
    ordine: "เรียงตามลำดับการเปิดตัวในเซิร์ฟเวอร์โกลบอล ใหม่สุดก่อน แบนเนอร์ วันที่ และอีเวนต์:",
    uscite: "การเปิดตัว",
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco} 英雄`,
    descrizione: (gioco: string) => `${gioco} 完整英雄列表，可按稀有度和属性筛选。`,
    gioco: "游戏",
    questoGioco: "这款游戏",
    eroi: "英雄",
    introduzione: (eroi: number, contati: number, grado: string) => `共 ${eroi} 名英雄，其中 ${grado} ${contati} 名。`,
    card: "卡片取自游戏，由客户端素材重建：边框、稀有度背景和属性徽章。",
    diritti: (editore: string) =>
      `图片与名称归 ${editore} 所有，仅供参考。`,
    ordine: "按国际服上线顺序排列，最新的在前。卡池、日期与活动：",
    uscite: "上线日程",
  },
});

/**
 * I filtri della griglia (`?rarita=UR`, `?razza=3`...) non passano di qui: li
 * legge e li scrive roster-browser.tsx dall'indirizzo vivo. Letti qui, tornando
 * con Indietro arrivavano quelli del primo arrivo (11/10).
 */
interface Props {
  params: Promise<{ game: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params;
  const entry = findGame(game);
  const t = TESTI[await getLocale()];
  return {
    title: t.titoloPagina(entry?.shortName ?? t.gioco),
    description: t.descrizione(entry?.name ?? t.questoGioco),
  };
}

export default async function HeroesPage({ params }: Props) {
  const { game } = await params;

  const entry = findGame(game);
  if (!entry) notFound();

  const gameModule = requireGameModule(game);
  const { roster, icons, releases, heroContext, skillTags } = gameModule;
  // La voce di menu non compare senza roster, ma l'indirizzo si puo' digitare.
  if (!roster) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];

  // I nomi degli attributi si traducono qui, sul server: il componente client
  // riceve il roster gia' nella lingua giusta e non deve importare i nomi.
  //
  // I nomi e gli epiteti degli eroi NO, e non per dimenticanza: la ricerca deve
  // trovare un eroe in tutte e due le lingue, quindi ogni voce arriva al browser
  // con `name` inglese e `nameIt` italiano. Sostituire qui `name` con l'italiano
  // toglierebbe l'inglese dalla ricerca. Quale dei due mostrare lo sceglie
  // heroName nella griglia: una riga, su dati che la voce ha gia'.
  //
  // Razza e caratteristiche il roster generato non le porta: stanno nel contesto
  // degli eroi, e si aggiungono qui a ogni voce (un numero e una lista corta),
  // coi nomi nella lingua della pagina per i pulsanti. Si offrono solo i codici
  // che almeno un eroe ha e che il gioco sa nominare.
  const localized = {
    ...roster,
    affinities: roster.affinities.map((affinity) => ({
      ...affinity,
      label: affinityLabel(affinity.id, locale),
    })),
    // nome ed epiteto gia' nella lingua di chi legge: la griglia gira nel browser, senza i dizionari
    heroes: roster.heroes.map((hero) => {
      const context = heroContext?.heroes[hero.id];
      const conContesto = context
        ? { ...hero, race: context.race, extraRace: context.extraRace?.code ?? null, factions: context.factions }
        : hero;
      return eroePerIlBrowser(conContesto, locale);
    }),
  };
  const present = (pick: (id: string) => readonly number[]) =>
    [...new Set(roster.heroes.flatMap((hero) => pick(hero.id)))].sort((a, b) => a - b);
  const traits = heroContext
    ? {
        races: present((id) => {
          const race = heroContext.heroes[id]?.race;
          return race != null ? [race] : [];
        }).flatMap((code) => {
          const label = inLingua(heroContext.codes.race[String(code)], locale);
          return label ? [{ code, label, iconKey: String(code) }] : [];
        }),
        factions: present((id) => heroContext.heroes[id]?.factions ?? []).flatMap((code) => {
          const label = inLingua(heroContext.codes.faction[String(code)], locale);
          return label ? [{ code, label }] : [];
        }),
      }
    : undefined;

  // Le voci del filtro «Effetto» come razze e caratteristiche: una lingua sola verso il
  // browser, perche' 312 descrizioni in due lingue peserebbero il doppio per niente.
  // Il gioco da' lo stesso nome italiano a effetti diversi (Shatter e Crush sono tutti e
  // due «Frantumazione»): nel menu sarebbero due righe uguali, con numeri diversi. Li
  // distingue il nome nell'altra lingua, e non si fondono perche' gli eroi sono altri
  const effectNames = new Map<string, number>();
  for (const entry of skillTags?.groups.flatMap((group) => group.entries) ?? []) {
    const name = inLingua(entry.label, locale) ?? "";
    effectNames.set(name, (effectNames.get(name) ?? 0) + 1);
  }
  const effectName = (label: HeroLabel) => {
    const name = inLingua(label, locale) ?? "";
    return (effectNames.get(name) ?? 0) > 1 ? `${name} · ${inLingua(label, locale === "it" ? "en" : "it")}` : name;
  };
  const effects = skillTags?.groups.map((group) => ({
    label: inLingua(group.label, locale) ?? group.id,
    entries: group.entries.map((entry) => ({
      tags: entry.tags,
      label: effectName(entry.label),
      description: inLingua(entry.description, locale) ?? "",
      heroes: entry.heroes,
    })),
  }));

  // Le evoluzioni LR come card a se', in ordine d'uscita (01/12): dove va la card LR,
  // cioe' davanti al primo eroe uscito prima dell'evoluzione (withLrEvolutions). Solo per
  // chi ha la card della versione UR e la data dell'evoluzione nel globale; il roster e'
  // gia' per data globale, dal piu' recente.
  const lrSlots: Record<string, number> = {};
  if (releases) {
    for (const hero of roster.heroes) {
      const lr = releases.heroes[hero.id]?.lrGlobal;
      if (!lr || !gameModule.heroUrVersions?.[hero.id]?.assets.card) continue;
      // uscito gia' con l'evoluzione (Milim, Subaru & Beatrice, Meliodas Nemesi): una card
      // sola, la LR (01/12, l'utente: «non mettere anche il quadratino UR»)
      if (lr <= (releases.heroes[hero.id]?.global ?? "")) continue;
      const slot = roster.heroes.findIndex((other) => (releases.heroes[other.id]?.global ?? "") < lr);
      lrSlots[hero.id] = slot === -1 ? roster.heroes.length : slot;
    }
  }

  const rarest = roster.rarities[0];
  const counted = roster.heroes.filter((hero) => hero.rarity === rarest).length;

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.eroi }]} />
      <PageHeader title={t.eroi}>
        <p>
          {t.introduzione(roster.heroes.length, counted, rarest ?? "")}{" "}
          {/*
            L'ordine di partenza e' quello d'uscita solo se il modulo ha il
            calendario: senza, dirlo "d'uscita" sarebbe falso.
          */}
          {releases ? (
            <>
              {t.ordine}{" "}
              <Link
                href={`/${game}/uscite`}
                className="font-bold text-ink underline decoration-brand decoration-2 underline-offset-4 hover:text-brand-deep"
              >
                {t.uscite}
              </Link>
            </>
          ) : null}
        </p>
      </PageHeader>

      <TestiDelGioco voci={vociDelGioco({ localized, traits, effects, lrSlots }, locale)}>
        <RosterBrowser game={game} roster={localized} icons={icons} traits={traits} effects={effects} lrSlots={lrSlots} />
      </TestiDelGioco>

      <p className="mt-8 border-t border-rule-2 pt-4 text-[13px] text-ink-3">
        {t.card} {t.diritti(entry.publisher)}
      </p>
    </main>
  );
}
