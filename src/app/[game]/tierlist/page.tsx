import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { TierListMaker } from "@/components/tier-list/tier-list-maker";
import { PageHeader } from "@/components/ui";
import { currentViewer } from "@/lib/community/actions";
import { findGame } from "@/lib/games/catalog";
import { affinityLabel } from "@/lib/games/grand-cross/roster";
import { heroCardSrc, heroEpithet, heroName } from "@/lib/games/heroes";
import { requireGameModule } from "@/lib/games/registry";
import { getTierListById, getUserTierLists } from "@/lib/tier-list/server";
import type { TierHeroItem } from "@/lib/tier-list/types";
import { parseTierListId } from "@/lib/tier-list/validation";
import { testi } from "@/lib/i18n/locale";
import { TestiDelGioco } from "@/lib/i18n/client";
import { getLocale, vociDelGioco } from "@/lib/i18n/server";
import { SITE_NAME } from "@/lib/site";

/*
 * I testi (24/10): prima parlavano da pubblicita' («Crea, personalizza e
 * scarica... condividi l'immagine con la community», «in alta risoluzione per
 * condividerla ovunque»). Ora dicono cosa fa la pagina e come si usa, e il nome
 * e' quello della voce di menu: «Tier list».
 */
const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Tier list · ${gioco}`,
    descrizione: (gioco: string) =>
      `Metti in ordine gli eroi di ${gioco}, dal più forte al più debole, e scarica il risultato come immagine.`,
    titoloLista: (titolo: string, autore: string, gioco: string) =>
      `${titolo} · Tier list di ${autore} · ${gioco}`,
    descrizioneLista: (titolo: string, autore: string) =>
      `La tier list «${titolo}» di ${autore} su ${SITE_NAME}.`,
    titolo: "Tier list",
    introduzione:
      "Trascina un eroe in una riga, o toccalo e scegli dove metterlo. Nome, colore e ordine delle righe si cambiano dal menu di ciascuna.",
  },
  en: {
    titoloPagina: (gioco: string) => `Tier list · ${gioco}`,
    descrizione: (gioco: string) =>
      `Rank the ${gioco} heroes from strongest to weakest and download the result as an image.`,
    titoloLista: (titolo: string, autore: string, gioco: string) =>
      `${titolo} · ${autore}'s tier list · ${gioco}`,
    descrizioneLista: (titolo: string, autore: string) =>
      `“${titolo}”, a tier list by ${autore} on ${SITE_NAME}.`,
    titolo: "Tier list",
    introduzione:
      "Drag a hero into a row, or tap it and pick where it goes. Each row's menu changes its name, color and position.",
  },
  fr: {
    titoloPagina: (gioco: string) => `Tier list · ${gioco}`,
    descrizione: (gioco: string) =>
      `Classe les héros de ${gioco} du plus fort au plus faible et télécharge le résultat en image.`,
    titoloLista: (titolo: string, autore: string, gioco: string) =>
      `${titolo} · Tier list de ${autore} · ${gioco}`,
    descrizioneLista: (titolo: string, autore: string) =>
      `La tier list « ${titolo} » de ${autore} sur ${SITE_NAME}.`,
    titolo: "Tier list",
    introduzione:
      "Fais glisser un héros dans une ligne, ou touche-le et choisis où le placer. Le menu de chaque ligne permet de changer son nom, sa couleur et sa position.",
  },
  de: {
    titoloPagina: (gioco: string) => `Tier-Liste · ${gioco}`,
    descrizione: (gioco: string) =>
      `Ordne die Helden von ${gioco} vom stärksten bis zum schwächsten und lade das Ergebnis als Bild herunter.`,
    titoloLista: (titolo: string, autore: string, gioco: string) =>
      `${titolo} · Tier-Liste von ${autore} · ${gioco}`,
    descrizioneLista: (titolo: string, autore: string) =>
      `„${titolo}“, eine Tier-Liste von ${autore} auf ${SITE_NAME}.`,
    titolo: "Tier-Liste",
    introduzione:
      "Ziehe einen Helden in eine Reihe, oder tippe ihn an und wähle, wohin er kommt. Über das Menü jeder Reihe änderst du Name, Farbe und Position.",
  },
  ja: {
    titoloPagina: (gioco: string) => `ティアリスト · ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}の英雄を強い順に並べて、結果を画像としてダウンロードできます。`,
    titoloLista: (titolo: string, autore: string, gioco: string) =>
      `${titolo} · ${autore}のティアリスト · ${gioco}`,
    descrizioneLista: (titolo: string, autore: string) =>
      `${SITE_NAME}の${autore}によるティアリスト「${titolo}」。`,
    titolo: "ティアリスト",
    introduzione:
      "英雄を行にドラッグするか、タップして置く場所を選んでください。各行のメニューから、名前、色、順番を変更できます。",
  },
  ko: {
    titoloPagina: (gioco: string) => `티어 리스트 · ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}의 영웅을 강한 순서대로 정렬하고 결과를 이미지로 다운로드하세요.`,
    titoloLista: (titolo: string, autore: string, gioco: string) =>
      `${titolo} · ${autore}의 티어 리스트 · ${gioco}`,
    descrizioneLista: (titolo: string, autore: string) =>
      `${SITE_NAME}에 올라온 ${autore}의 티어 리스트 '${titolo}'.`,
    titolo: "티어 리스트",
    introduzione:
      "영웅을 행으로 드래그하거나, 탭한 뒤 놓을 위치를 선택하세요. 각 행의 메뉴에서 이름, 색상, 순서를 바꿀 수 있습니다.",
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `強度排行 · ${gioco}`,
    descrizione: (gioco: string) =>
      `將${gioco}的英雄由強到弱排序，並將結果下載為圖片。`,
    titoloLista: (titolo: string, autore: string, gioco: string) =>
      `${titolo} · ${autore}的強度排行 · ${gioco}`,
    descrizioneLista: (titolo: string, autore: string) =>
      `${autore}在${SITE_NAME}上的強度排行「${titolo}」。`,
    titolo: "強度排行",
    introduzione:
      "將英雄拖曳到某一列，或點一下再選擇要放的位置。每一列的選單可以更改名稱、顏色與順序。",
  },
  es: {
    titoloPagina: (gioco: string) => `Tier list · ${gioco}`,
    descrizione: (gioco: string) =>
      `Ordena los héroes de ${gioco} del más fuerte al más débil y descarga el resultado como imagen.`,
    titoloLista: (titolo: string, autore: string, gioco: string) =>
      `${titolo} · Tier list de ${autore} · ${gioco}`,
    descrizioneLista: (titolo: string, autore: string) =>
      `«${titolo}», una tier list de ${autore} en ${SITE_NAME}.`,
    titolo: "Tier list",
    introduzione:
      "Arrastra un héroe a una fila, o tócalo y elige dónde ponerlo. El menú de cada fila cambia su nombre, su color y su posición.",
  },
  pt: {
    titoloPagina: (gioco: string) => `Tier list · ${gioco}`,
    descrizione: (gioco: string) =>
      `Ordene os heróis de ${gioco} do mais forte ao mais fraco e baixe o resultado como imagem.`,
    titoloLista: (titolo: string, autore: string, gioco: string) =>
      `${titolo} · Tier list de ${autore} · ${gioco}`,
    descrizioneLista: (titolo: string, autore: string) =>
      `“${titolo}”, uma tier list de ${autore} no ${SITE_NAME}.`,
    titolo: "Tier list",
    introduzione:
      "Arraste um herói para uma linha, ou toque nele e escolha onde colocá-lo. O menu de cada linha muda o nome, a cor e a posição dela.",
  },
  ru: {
    titoloPagina: (gioco: string) => `Тир-лист · ${gioco}`,
    descrizione: (gioco: string) =>
      `Расставь героев ${gioco} от сильнейшего к слабейшему и скачай результат как изображение.`,
    titoloLista: (titolo: string, autore: string, gioco: string) =>
      `${titolo} · Тир-лист ${autore} · ${gioco}`,
    descrizioneLista: (titolo: string, autore: string) =>
      `«${titolo}», тир-лист от ${autore} на ${SITE_NAME}.`,
    titolo: "Тир-лист",
    introduzione:
      "Перетащи героя в строку или коснись его и выбери, куда поставить. В меню каждой строки можно изменить её название, цвет и позицию.",
  },
  id: {
    titoloPagina: (gioco: string) => `Tier list · ${gioco}`,
    descrizione: (gioco: string) =>
      `Urutkan hero ${gioco} dari yang terkuat sampai terlemah, lalu unduh hasilnya sebagai gambar.`,
    titoloLista: (titolo: string, autore: string, gioco: string) =>
      `${titolo} · Tier list ${autore} · ${gioco}`,
    descrizioneLista: (titolo: string, autore: string) =>
      `“${titolo}”, tier list buatan ${autore} di ${SITE_NAME}.`,
    titolo: "Tier list",
    introduzione:
      "Seret hero ke sebuah baris, atau ketuk lalu pilih tempatnya. Menu di tiap baris bisa mengubah nama, warna, dan posisinya.",
  },
  th: {
    titoloPagina: (gioco: string) => `เทียร์ลิสต์ · ${gioco}`,
    descrizione: (gioco: string) =>
      `จัดอันดับฮีโร่ของ ${gioco} จากแกร่งที่สุดไปอ่อนที่สุด แล้วดาวน์โหลดผลลัพธ์เป็นรูปภาพ`,
    titoloLista: (titolo: string, autore: string, gioco: string) =>
      `${titolo} · เทียร์ลิสต์ของ ${autore} · ${gioco}`,
    descrizioneLista: (titolo: string, autore: string) =>
      `เทียร์ลิสต์ ${titolo} โดย ${autore} บน ${SITE_NAME}`,
    titolo: "เทียร์ลิสต์",
    introduzione:
      "ลากฮีโร่ไปวางในแถว หรือแตะแล้วเลือกตำแหน่งที่จะวาง เมนูของแต่ละแถวใช้เปลี่ยนชื่อ สี และตำแหน่งของแถวได้",
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `强度榜 · ${gioco}`,
    descrizione: (gioco: string) =>
      `将${gioco}的英雄从强到弱排序，并把结果下载为图片。`,
    titoloLista: (titolo: string, autore: string, gioco: string) =>
      `${titolo} · ${autore}的强度榜 · ${gioco}`,
    descrizioneLista: (titolo: string, autore: string) =>
      `${autore}在${SITE_NAME}上的强度榜「${titolo}」。`,
    titolo: "强度榜",
    introduzione:
      "把英雄拖到某一行，或点一下再选择放在哪里。每一行的菜单可以更改名称、颜色和位置。",
  },
});

interface Props {
  params: Promise<{ game: string }>;
  // `?id=a&id=b` arriva come elenco: parseTierListId lo tratta come un id non valido
  searchParams?: Promise<{ id?: string | string[] }>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { game } = await params;
  const search = await searchParams;
  const entry = findGame(game);
  const t = TESTI[await getLocale()];

  // Senza chi guarda: i metadati di una lista privata restano quelli generici
  const id = parseTierListId(search?.id);
  const tierList = id ? await getTierListById(id) : null;
  if (tierList) {
    const authorName = tierList.author?.displayName ?? tierList.author?.username ?? "Community";
    return {
      title: t.titoloLista(tierList.title, authorName, entry?.shortName ?? "Grand Cross"),
      description: tierList.description || t.descrizioneLista(tierList.title, authorName),
    };
  }

  return {
    title: t.titoloPagina(entry?.shortName ?? "Grand Cross"),
    description: t.descrizione(entry?.name ?? "Grand Cross"),
  };
}

export default async function TierListPage({ params, searchParams }: Props) {
  const { game } = await params;
  const search = await searchParams;
  const entry = findGame(game);
  if (!entry) notFound();

  const gameModule = requireGameModule(game);
  const roster = gameModule.roster;
  if (!roster) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];
  const viewer = await currentViewer();

  // Carica eventuale tier list condivisa tramite URL (?id=...). Un id non valido
  // vale come una lista che non c'e', e una lista di un altro gioco anche: i suoi
  // eroi non sarebbero nel roster di questa pagina.
  const id = parseTierListId(search?.id);
  const found = id ? await getTierListById(id, viewer?.id) : null;
  const initialTierList = found?.game === game ? found : null;

  // Carica le tier list salvate dell'utente per questo gioco
  const userSavedLists = viewer ? await getUserTierLists(viewer.id, game) : [];

  // Prepara l'elenco completo degli eroi serializzabile
  const heroes: TierHeroItem[] = roster.heroes.map((hero) => ({
    id: hero.id,
    name: heroName(hero, locale),
    epithet: heroEpithet(hero, locale),
    rarity: hero.rarity,
    affinity: hero.affinity,
    cardSrc: heroCardSrc(game, hero.id),
  }));

  // Estrai le rarità presenti (ordinate per importanza convenzionale)
  const allRarities = Array.from(new Set(heroes.map((h) => h.rarity)));
  const rarityOrder = ["LR", "UR", "SSR", "SR", "R"];
  allRarities.sort((a, b) => {
    const ia = rarityOrder.indexOf(a);
    const ib = rarityOrder.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    return a.localeCompare(b);
  });

  // Gli attributi: il filtro confronta l'id (quello che hanno gli eroi), il nome
  // e' nella lingua di chi legge. Fino al 24/10 passava l'etichetta italiana come
  // valore, e Velocità, Oscurità e Luce/Oscurità non trovavano nessun eroe.
  const affinities = (roster.affinities ?? []).map((aff) => ({
    id: aff.id,
    name: affinityLabel(aff.id, locale),
  }));

  return (
    <main className="pt-6 pb-20">
      {/* Gioco e pagina: «Strumenti» portava a /squadra, che non e' il gruppo (24/10) */}
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.titolo }]} />

      <PageHeader title={t.titolo} className="mb-6">
        {/* righe sotto i 75 caratteri: con la misura della testata ne facevano 87 */}
        <p className="max-w-[50ch]">{t.introduzione}</p>
      </PageHeader>

      <TestiDelGioco voci={vociDelGioco({ heroes, allRarities, affinities }, locale)}>
        <TierListMaker
          game={game}
          gameName={entry.shortName}
          locale={locale}
          heroes={heroes}
          rarities={allRarities}
          affinities={affinities}
          viewer={viewer ? { id: viewer.id, username: viewer.username, displayName: viewer.displayName } : null}
          initialTierList={initialTierList}
          initialSavedLists={userSavedLists}
        />
      </TestiDelGioco>
    </main>
  );
}
