import { Sagoma, SagomaBlocco, SagomaGrigliaEroi, SagomaRiga, SagomaTestata } from "@/components/sagoma";
import { cx } from "@/components/ui";
import { getLocale } from "@/lib/i18n/server";

/**
 * La griglia Eroi mentre arriva (04/12): testata, barra della ricerca, filtri e le prime
 * file di card, con le misure di page.tsx e roster-browser.tsx. Le classi della griglia
 * sono le stesse (`griglia-eroi`), quindi le colonne sono quelle che arriveranno.
 */

/**
 * Le file dei filtri sul computer, come in roster-browser.tsx: l'etichetta in colonna e i
 * pulsanti, con larghezze vicine a quelle delle parole. Rarita' ed Esce come stanno sulla
 * stessa riga; le caratteristiche sono lunghe, e a schermo stretto vanno a capo come le vere.
 */
const FILTRI: readonly (readonly { etichetta: string; pulsanti: readonly string[] }[])[] = [
  [
    { etichetta: "w-[52px]", pulsanti: ["w-[66px]", "w-[66px]"] },
    { etichetta: "w-[76px]", pulsanti: ["w-[66px]", "w-[74px]", "w-[66px]", "w-[58px]"] },
  ],
  [{ etichetta: "w-[70px]", pulsanti: ["w-[88px]", "w-[66px]", "w-[110px]", "w-[82px]", "w-[110px]", "w-[150px]"] }],
  [{ etichetta: "w-[50px]", pulsanti: ["w-[102px]", "w-[102px]", "w-[95px]", "w-[82px]", "w-[75px]", "w-[135px]"] }],
  [
    {
      etichetta: "w-[98px]",
      pulsanti: ["w-[174px]", "w-[122px]", "w-[129px]", "w-[90px]", "w-[164px]", "w-[166px]", "w-[46px]", "w-[279px]", "w-[94px]", "w-[84px]"],
    },
  ],
];

export default async function HeroesLoading() {
  const locale = await getLocale();

  return (
    <Sagoma locale={locale}>
      {/* «Eroi» e la riga sotto: due righe sul computer, tre sul telefono */}
      <SagomaTestata titolo="w-[112px]" righe={["w-full", "w-[58%] max-sm:w-full", "w-[36%] sm:hidden"]} />

      {/* la barra: ricerca, «Filtri» (solo telefono), conteggio, effetto (solo computer) e ordine */}
      <div className="sagoma-barra flex flex-wrap items-center gap-x-2.5 gap-y-3">
        <SagomaBlocco forma="campo" className="sagoma-alto h-10 w-full lg:min-w-[200px] lg:max-w-[440px] lg:flex-1" />
        <SagomaBlocco forma="comando" className="h-10 w-[92px] shrink-0 lg:hidden" />
        <SagomaRiga className="ml-auto w-[64px] text-[14px]" />
        <div className="flex shrink-0 items-center gap-2 max-lg:hidden lg:ml-3">
          <SagomaRiga className="w-[46px] text-[13px]" />
          <SagomaBlocco forma="campo" className="h-10 lg:w-[200px] xl:w-[260px]" />
        </div>
        <div className="flex shrink-0 items-center gap-2 lg:ml-3">
          <SagomaRiga className="w-[44px] text-[13px]" />
          {/* a 390 «Filtri», conteggio e ordine stanno su una riga: 338 px su 342 */}
          <SagomaBlocco forma="campo" className="sagoma-alto h-10 w-[110px]" />
        </div>
      </div>

      {/* sul telefono i filtri stanno chiusi dietro «Filtri»: la sagoma fa lo stesso */}
      <div className="sagoma-filtri grid gap-2 max-lg:hidden">
        {FILTRI.map((riga, indice) => (
          <div key={indice} className="flex items-start gap-3.5">
            {riga.map((gruppo, posto) => (
              <div key={posto} className={cx("flex items-start gap-3.5", posto === riga.length - 1 && "min-w-0 flex-1")}>
                {/* la colonna delle etichette e' larga quanto «Caratteristica» */}
                <div className={cx("shrink-0", posto === 0 && "w-[100px]")}>
                  <SagomaRiga className={cx("sagoma-filtri-etichetta", gruppo.etichetta)} />
                </div>
                <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
                  {gruppo.pulsanti.map((larghezza, numero) => (
                    <SagomaBlocco key={numero} forma="comando" className={cx("h-[34px] shrink-0", larghezza)} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <SagomaGrigliaEroi quante={36} className="mt-5" />
    </Sagoma>
  );
}
