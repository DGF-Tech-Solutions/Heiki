import type { NextConfig } from "next";
import { staticSecurityHeaders } from "./src/lib/security/headers";

/**
 * `next dev` e `next build` scrivono entrambi in .next: se girano insieme, la
 * build sovrascrive gli asset del dev server e il browser inizia a ricevere 404
 * su CSS e chunk - la pagina resta senza grafica pur rispondendo 200.
 *
 * NEXT_DIST_DIR permette di dirottare una build di verifica su un'altra
 * cartella mentre il dev server e' acceso:
 *
 *     NEXT_DIST_DIR=.next-check npx next build
 *
 * Senza la variabile il comportamento resta quello standard, quindi il deploy
 * non cambia.
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  // «X-Powered-By: Next.js» dice a chi cerca un bersaglio cosa provare
  poweredByHeader: false,
  // Richiesto dall'immagine Docker: produce .next/standalone, un server
  // autosufficiente senza node_modules. In sviluppo non cambia nulla.
  output: "standalone",
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // I testi del gioco nelle altre lingue (06/12) li legge il server da file, con
  // un percorso che contiene la lingua: il tracciamento di standalone non lo
  // segue da solo, e senza questa riga online i dati resterebbero in inglese.
  outputFileTracingIncludes: { "/**": ["./src/lib/games/grand-cross/lingue/*.json"] },
  experimental: {
    // Il motore di calcolo gira lato client: niente di esso deve finire nel bundle server.
    optimizePackageImports: ["@/lib/engine"],
    // La schermata della verifica della classe viaggia in un'azione del server:
    // il limite di serie (1 MB) e' poco per una schermata del telefono anche
    // ridotta. Il server ne accetta al massimo 3 MB (SCREENSHOT_MAX_BYTES).
    serverActions: { bodySizeLimit: "4mb" },
  },
  /*
   * Le immagini del gioco cambiano solo con un'importazione. Fino all'11/10
   * uscivano con `max-age=0`: ogni pagina richiedeva di nuovo al server le sue
   * 40-75 immagini, e il servizio delle immagini ricodificava illustrazioni e
   * cut-in dopo 60 secondi. Ora un giorno di cache nel browser (e una settimana
   * in cui puo' usare la copia mentre la rinnova), e una settimana per le copie
   * ridimensionate. Dopo un'importazione che cambia delle immagini si svuota
   * .next/cache/images (o si riparte con un'immagine Docker nuova).
   *
   * Dal 06/12 le copie ridimensionate escono in AVIF a chi lo accetta (tutti i
   * browser di oggi), in WebP agli altri: a parita' di aspetto pesa circa il 20%
   * in meno, e la pagina delle uscite da sola carica 700 immagini. La prima
   * codifica AVIF costa di piu' al server, ma resta in cache per la settimana.
   */
  images: { formats: ["image/avif", "image/webp"], minimumCacheTTL: 604800 },
  async headers() {
    return [
      // Le intestazioni di sicurezza su ogni risposta; la CSP, che cambia a
      // ogni richiesta, la scrive il middleware (src/lib/security/headers.ts)
      { source: "/:path*", headers: staticSecurityHeaders(process.env.NODE_ENV === "production") },
      {
        source: "/eroi/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default nextConfig;
