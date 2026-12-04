"use client";

/**
 * La meta' community della prima pagina: filtri rapidi e post.
 *
 * I post sono di esempio (esempi.ts) ma i comandi funzionano: i filtri
 * restringono l'elenco e il voto si accende e si spegne. «Showcase» resta vuoto
 * apposta, per vedere lo stato vuoto con la mascotte, l'unico posto della prova
 * dove la specifica la vuole. Il voto dato e' l'unico verde della pagina: la
 * specifica tiene il matcha per i segnali della community.
 */

import { useState } from "react";
import { ArrowFatUpIcon } from "@phosphor-icons/react/dist/ssr/ArrowFatUp";
import { ChatCircleIcon } from "@phosphor-icons/react/dist/ssr/ChatCircle";
import type { PostEsempio, TipoPost } from "./esempi";
import { Mascotte } from "./marchio";

type Filtro = "tendenza" | TipoPost;

const FILTRI: readonly { id: Filtro; nome: string }[] = [
  { id: "tendenza", nome: "In tendenza" },
  { id: "guida", nome: "Guide" },
  { id: "discussione", nome: "Discussioni" },
  { id: "showcase", nome: "Showcase" },
];

const TIPO: Record<TipoPost, string> = { guida: "Guida", discussione: "Discussione", showcase: "Showcase" };

export interface PostConEroe extends PostEsempio {
  card?: { src: string; nome: string };
}

export function Community({ post, pesoIcone }: { post: readonly PostConEroe[]; pesoIcone: "regular" | "bold" }) {
  const [filtro, setFiltro] = useState<Filtro>("tendenza");
  const [votati, setVotati] = useState<ReadonlySet<string>>(() => new Set(post.filter((p) => p.votato).map((p) => p.id)));

  const visibili = filtro === "tendenza" ? post : post.filter((p) => p.tipo === filtro);

  function vota(id: string) {
    setVotati((prima) => {
      const dopo = new Set(prima);
      if (dopo.has(id)) dopo.delete(id);
      else dopo.add(id);
      return dopo;
    });
  }

  return (
    <>
      <div className="pn-filtri" role="group" aria-label="Filtra i post">
        {FILTRI.map((f) => (
          <button
            key={f.id}
            type="button"
            className="pn-pastiglia"
            aria-pressed={filtro === f.id}
            onClick={() => setFiltro(f.id)}
          >
            {f.nome}
          </button>
        ))}
      </div>

      {visibili.length === 0 ? (
        <div className="pn-vuoto">
          <Mascotte className="pn-vuoto-mascotte" />
          <p className="pn-vuoto-titolo">Ancora nessuno showcase</p>
          <p className="pn-vuoto-testo">Box, squadre e concept degli eroi: il primo che pubblichi apre la sezione.</p>
        </div>
      ) : (
        <ol className="pn-post-lista">
          {visibili.map((p) => {
            const votato = votati.has(p.id);
            // i voti di esempio contano gia' quello dato da chi guarda (`p.votato`)
            const voti = p.voti + (votato && !p.votato ? 1 : 0) - (!votato && p.votato ? 1 : 0);
            return (
              <li key={p.id} className="pn-post">
                <button
                  type="button"
                  className="pn-voto"
                  aria-pressed={votato}
                  aria-label={votato ? `Togli il voto, ${voti} voti` : `Vota, ${voti} voti`}
                  onClick={() => vota(p.id)}
                >
                  <ArrowFatUpIcon weight={votato ? "fill" : pesoIcone} aria-hidden="true" />
                  <span className="pn-num">{voti}</span>
                </button>
                <div className="pn-post-corpo">
                  <p className="pn-post-meta">
                    <span className="pn-etichetta">Grand Cross</span>
                    <span className="pn-etichetta pn-etichetta-tipo">{TIPO[p.tipo]}</span>
                    <span className="pn-post-autore">
                      {p.autore}, {p.quando}
                    </span>
                  </p>
                  {/* niente collegamento: i post di esempio non hanno una pagina */}
                  <h3 className="pn-post-titolo">{p.titolo}</h3>
                  <p className="pn-post-estratto">{p.estratto}</p>
                  <p className="pn-post-piede">
                    <ChatCircleIcon weight={pesoIcone} aria-hidden="true" />
                    <span className="pn-num">{p.commenti}</span> commenti
                  </p>
                </div>
                {p.card ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="pn-post-eroe" src={p.card.src} alt={p.card.nome} width={64} height={64} loading="lazy" />
                ) : null}
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
}
