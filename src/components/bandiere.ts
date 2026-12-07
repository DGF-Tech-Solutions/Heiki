import type { Locale } from "@/lib/i18n/locale";

/**
 * Le bandiere del menu delle lingue (language-switch.tsx), una per lingua, come
 * immagini in linea: si vedono insieme al menu, senza richieste in piu'. Le
 * bandiere a emoji non vanno bene perche' Windows non le disegna (mostra le due
 * lettere del paese).
 *
 * La bandiera e' quella del paese della variante che il gioco usa, contata nei
 * testi del client il 07/12/2026: l'inglese e' americano (color, armor, honor;
 * nessuna grafia britannica), il portoghese brasiliano (você, equipe, tela), lo
 * spagnolo di Spagna (vosotros, habéis). Il cinese tradizionale ha Taiwan, il
 * semplificato la Cina.
 *
 * I disegni sono quelli di country-flag-icons 1.6.20, formato 3x2, scelti
 * perche' semplificati per le misure piccole: le 13 pesano 6 KB in tutto, contro
 * gli 81 KB della sola Spagna in flag-icons. Sono copiati cosi' come sono, solo
 * con le virgolette doppie diventate semplici. La licenza del pacchetto:
 *
 * (The MIT License)
 *
 * Copyright (c) 2020 @catamphetamine
 *
 * Permission is hereby granted, free of charge, to any person obtaining
 * a copy of this software and associated documentation files (the
 * 'Software'), to deal in the Software without restriction, including
 * without limitation the rights to use, copy, modify, merge, publish,
 * distribute, sublicense, and/or sell copies of the Software, and to
 * permit persons to whom the Software is furnished to do so, subject to
 * the following conditions:
 *
 * The above copyright notice and this permission notice shall be
 * included in all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
 * EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
 * MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
 * IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
 * CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
 * TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
 * SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
export const BANDIERE: Record<Locale, string> = {
  it: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 513 342'%3E%3Cpath fill='%23F4F5F0' d='M342 0H0v341.3h512V0z'/%3E%3Cpath fill='%23008C45' d='M0 0h171v342H0z'/%3E%3Cpath fill='%23CD212A' d='M342 0h171v342H342z'/%3E%3C/svg%3E",
  en: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 513 342'%3E%3Cpath fill='%23FFF' d='M0 0h513v342H0z'/%3E%3Cg fill='%23D80027'%3E%3Cpath d='M0 0h513v26.3H0zM0 52.6h513v26.3H0zM0 105.2h513v26.3H0zM0 157.8h513v26.3H0zM0 210.5h513v26.3H0zM0 263.1h513v26.3H0zM0 315.7h513V342H0z'/%3E%3C/g%3E%3Cpath fill='%232E52B2' d='M0 0h256.5v184.1H0z'/%3E%3Cg fill='%23FFF'%3E%3Cpath d='m47.8 138.9-4-12.8-4.4 12.8H26.2l10.7 7.7-4 12.8 10.9-7.9 10.6 7.9-4.1-12.8 10.9-7.7zM104.1 138.9l-4.1-12.8-4.2 12.8H82.6l10.7 7.7-4 12.8 10.7-7.9 10.8 7.9-4-12.8 10.7-7.7zM160.6 138.9l-4.3-12.8-4 12.8h-13.5l11 7.7-4.2 12.8 10.7-7.9 11 7.9-4.2-12.8 10.7-7.7zM216.8 138.9l-4-12.8-4.2 12.8h-13.3l10.8 7.7-4 12.8 10.7-7.9 10.8 7.9-4.3-12.8 11-7.7zM100 75.3l-4.2 12.8H82.6L93.3 96l-4 12.6 10.7-7.8 10.8 7.8-4-12.6 10.7-7.9h-13.4zM43.8 75.3l-4.4 12.8H26.2L36.9 96l-4 12.6 10.9-7.8 10.6 7.8L50.3 96l10.9-7.9H47.8zM156.3 75.3l-4 12.8h-13.5l11 7.9-4.2 12.6 10.7-7.8 11 7.8-4.2-12.6 10.7-7.9h-13.2zM212.8 75.3l-4.2 12.8h-13.3l10.8 7.9-4 12.6 10.7-7.8 10.8 7.8-4.3-12.6 11-7.9h-13.5zM43.8 24.7l-4.4 12.6H26.2l10.7 7.9-4 12.7L43.8 50l10.6 7.9-4.1-12.7 10.9-7.9H47.8zM100 24.7l-4.2 12.6H82.6l10.7 7.9-4 12.7L100 50l10.8 7.9-4-12.7 10.7-7.9h-13.4zM156.3 24.7l-4 12.6h-13.5l11 7.9-4.2 12.7 10.7-7.9 11 7.9-4.2-12.7 10.7-7.9h-13.2zM212.8 24.7l-4.2 12.6h-13.3l10.8 7.9-4 12.7 10.7-7.9 10.8 7.9-4.3-12.7 11-7.9h-13.5z'/%3E%3C/g%3E%3C/svg%3E",
  fr: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 513 342'%3E%3Cpath fill='%23FFF' d='M0 0h513v342H0z'/%3E%3Cpath fill='%2300318A' d='M0 0h171v342H0z'/%3E%3Cpath fill='%23D80027' d='M342 0h171v342H342z'/%3E%3C/svg%3E",
  de: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 513 342'%3E%3Cpath fill='%23D80027' d='M0 0h513v342H0z'/%3E%3Cpath d='M0 0h513v114H0z'/%3E%3Cpath fill='%23FFDA44' d='M0 228h513v114H0z'/%3E%3C/svg%3E",
  es: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 22.5 15'%3E%3Cpath fill='%23FFF' d='M0 0h22.5v15H0V0z'/%3E%3Cpath fill='%23D03433' d='M0 0h22.5v4H0V0zm0 11h22.5v4H0v-4z'/%3E%3Cpath fill='%23FBCA46' d='M0 4h22.5v7H0V4z'/%3E%3Cpath fill='%23FFF' d='M7.8 7h1v.5h-1V7z'/%3E%3Cpath fill='%23A41517' d='M7.2 8.5c0 .3.3.5.6.5s.6-.2.6-.5L8.5 7H7.1l.1 1.5zM6.6 7c0-.3.2-.5.4-.5h1.5c.3 0 .5.2.5.4V7l-.1 1.5c-.1.6-.5 1-1.1 1-.6 0-1-.4-1.1-1L6.6 7z'/%3E%3Cpath fill='%23A41517' d='M6.8 7.5h2V8h-.5l-.5 1-.5-1h-.5v-.5zM5.3 6h1v3.5h-1V6zm4 0h1v3.5h-1V6zm-2.5-.5c0-.3.2-.5.5-.5h1c.3 0 .5.2.5.5v.2c0 .2-.1.3-.3.3H7c-.1 0-.2-.1-.2-.2v-.3z'/%3E%3C/svg%3E",
  pt: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 513 342'%3E%3Cpath fill='%23009b3a' d='M0 0h513v342H0z'/%3E%3Cpath fill='%23fedf00' d='m256.5 19.3 204.9 151.4L256.5 322 50.6 170.7z'/%3E%3Ccircle fill='%23FFF' cx='256.5' cy='171' r='80.4'/%3E%3Cpath fill='%23002776' d='M215.9 165.7c-13.9 0-27.4 2.1-40.1 6 .6 43.9 36.3 79.3 80.3 79.3 27.2 0 51.3-13.6 65.8-34.3-24.9-31-63.2-51-106-51zM334.9 186c.9-5 1.5-10.1 1.5-15.4 0-44.4-36-80.4-80.4-80.4-33.1 0-61.5 20.1-73.9 48.6 10.9-2.2 22.1-3.4 33.6-3.4 46.8.1 89 19.5 119.2 50.6z'/%3E%3C/svg%3E",
  ru: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 513 342'%3E%3Cpath fill='%23FFF' d='M0 0h513v114H0z'/%3E%3Cpath fill='%230039a6' d='M0 114h513v114H0z'/%3E%3Cpath fill='%23d52b1e' d='M0 228h513v114H0z'/%3E%3C/svg%3E",
  id: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 513 342'%3E%3Cpath fill='%23FFF' d='M0 0h513v342H0z'/%3E%3Cpath fill='%23E00' d='M0 0h513v171H0z'/%3E%3C/svg%3E",
  th: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 85.333 512 341.333'%3E%3Cpath fill='%23FFF' d='M0 85.334h512V426.66H0z'/%3E%3Cpath fill='%230052B4' d='M0 194.056h512v123.882H0z'/%3E%3Cg fill='%23D80027'%3E%3Cpath d='M0 85.334h512v54.522H0zM0 372.143h512v54.522H0z'/%3E%3C/g%3E%3C/svg%3E",
  ja: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 513 342'%3E%3Cpath fill='%23FFF' d='M0 0h512v342H0z'/%3E%3Ccircle fill='%23D80027' cx='256.5' cy='171' r='96'/%3E%3C/svg%3E",
  ko: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 513 342'%3E%3Cpath fill='%23FFF' d='M0 0h513v342H0z'/%3E%3Cg stroke='%23000' stroke-width='14.25'%3E%3Cpath d='M84.6 107.8 132 36.6m-29.7 83 47.4-71.1m-29.6 83 47.4-71.1M345.4 281.7l47.4-71.1m-29.6 82.9 47.4-71.1m-29.6 83 47.4-71.1M132 305.4l-47.4-71.1m65.2 59.2-47.4-71.1m65.2 59.3-47.4-71.1M392.8 131.5l-47.4-71.1m65.2 59.2-47.4-71.1m65.2 59.3L381 36.6'/%3E%3C/g%3E%3Cg stroke='%23FFF' stroke-width='12.5'%3E%3Cpath d='m357.3 238.2 59.3 39.5M117.2 263.9 135 252m222.3-148.2L378 90m17.8-11.9 17.8-11.9'/%3E%3C/g%3E%3Ccircle fill='%23CA163A' cx='256.5' cy='171' r='85.5'/%3E%3Cpath fill='%230E4896' d='M185.3 123.6c-13.1 19.6-7.8 46.2 11.9 59.3s46.2 7.8 59.3-11.9 39.6-24.9 59.3-11.9c19.6 13.1 24.9 39.6 11.9 59.3-26.2 39.3-79.3 49.9-118.6 23.7s-49.9-79.3-23.8-118.5z'/%3E%3C/svg%3E",
  "zh-TW": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 85.333 512 341.333'%3E%3Cpath fill='%23D80027' d='M0 85.337h512v341.326H0z'/%3E%3Cpath fill='%230052B4' d='M0 85.337h256V256H0z'/%3E%3Cpath fill='%23FFF' d='M186.435 170.669 162.558 181.9l12.714 23.125-25.927-4.961-3.286 26.192L128 206.993l-18.06 19.263-3.285-26.192-25.927 4.96 12.714-23.125-23.877-11.23 23.877-11.231-12.714-23.125 25.927 4.96 3.286-26.192L128 134.344l18.06-19.263 3.285 26.192 25.928-4.96-12.715 23.125z'/%3E%3Ccircle fill='%230052B4' cx='128' cy='170.674' r='29.006'/%3E%3Cpath fill='%23FFF' d='M128 190.06c-10.692 0-19.391-8.7-19.391-19.391 0-10.692 8.7-19.391 19.391-19.391 10.692 0 19.391 8.7 19.391 19.391 0 10.691-8.699 19.391-19.391 19.391z'/%3E%3C/svg%3E",
  "zh-CN": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 513 342'%3E%3Cpath fill='%23D80027' d='M0 0h513v342H0z'/%3E%3Cg fill='%23FFDA44'%3E%3Cpath d='m226.8 239.2-9.7-15.6-17.9 4.4 11.9-14.1-9.7-15.6 17.1 6.9 11.8-14.1-1.3 18.4 17.1 6.9-17.9 4.4zM290.6 82l-10.1 15.4 11.6 14.3-17.7-4.8-10.1 15.5-1-18.4-17.7-4.8 17.2-6.6-1-18.4 11.6 14.3zM236.2 25.4l-2 18.3 16.8 7.6-18 3.8-2 18.3-9.2-16-17.9 3.8 12.3-13.7-9.2-15.9 16.8 7.5zM292.8 161.8l-14.9 10.9 5.8 17.5-14.9-10.8-14.9 11 5.6-17.6-14.9-10.7 18.4-.1 5.6-17.6 5.8 17.5zM115 46.3l17.3 53.5h56.2l-45.4 32.9 17.3 53.5-45.4-33-45.5 33 17.4-53.5-45.5-32.9h56.3z'/%3E%3C/g%3E%3C/svg%3E",
};
