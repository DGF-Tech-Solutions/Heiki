# Estrae i contorni di Unbounded (peso 800) per il marchio di Panori (02/12/2026).
# Uscita: un modulo TypeScript coi tracciati SVG in unita' del carattere, y verso il basso,
# linea di base a y = 0, e le misure che servono a comporre la scritta.
#
# Il marchio nell'intestazione disegna «panori» con questi contorni invece di caricare il
# carattere: e' identico, e il sito non scarica un file in piu' solo per il marchio.
# Unbounded e' sotto SIL Open Font License: si puo' usare e modificare in un marchio.
#
# Uso (fontTools non e' una dipendenza del progetto: va in un ambiente a parte):
#   python -m venv .venv-marchio
#   .venv-marchio/Scripts/python -m pip install fonttools brotli
#   .venv-marchio/Scripts/python scripts/marchio/estrai_glifi.py <Unbounded.woff2 o .ttf> src/components/marchio/glifi-unbounded.generated.ts
# Il file del carattere: quello che next/font scarica in .next/static/media/ (sottoinsieme
# latino) o il variabile di Google Fonts.
import json
import sys
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen, RecordingPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

sorgente = Path(sys.argv[1])
uscita = Path(sys.argv[2])

font = TTFont(sorgente)
assi = {a.axisTag: (a.minValue, a.defaultValue, a.maxValue) for a in font["fvar"].axes} if "fvar" in font else {}
print("assi:", assi)
if "fvar" in font:
    font = instancer.instantiateVariableFont(font, {"wght": 800})

upm = font["head"].unitsPerEm
os2 = font["OS/2"]
cmap = font.getBestCmap()
glyphset = font.getGlyphSet()
hmtx = font["hmtx"]


def nome(carattere: str) -> str:
    return cmap[ord(carattere)]


def tracciato(nome_glifo: str, contorni=None) -> str:
    """Il tracciato SVG del glifo, ribaltato (y verso il basso). `contorni` sceglie quali contorni tenere."""
    # i glifi composti (la «i» e' asta + puntino come componenti) vanno scomposti prima
    reg = DecomposingRecordingPen(glyphset)
    glyphset[nome_glifo].draw(reg)
    if contorni is not None:
        # spezza la registrazione per contorno (ogni closePath/endPath chiude un contorno)
        pezzi, attuale = [], []
        for op, args in reg.value:
            attuale.append((op, args))
            if op in ("closePath", "endPath"):
                pezzi.append(attuale)
                attuale = []
        reg.value = [x for i, p in enumerate(pezzi) if i in contorni for x in p]
    svg = SVGPathPen(glyphset)
    reg.replay(TransformPen(svg, (1, 0, 0, -1, 0, 0)))
    return svg.getCommands()


def contorni_della_i():
    """I contorni della «i»: quale e' l'asta e quale il puntino (quello piu' in alto)."""
    reg = DecomposingRecordingPen(glyphset)
    glyphset[nome("i")].draw(reg)
    pezzi, attuale = [], []
    for op, args in reg.value:
        attuale.append((op, args))
        if op in ("closePath", "endPath"):
            pezzi.append(attuale)
            attuale = []
    scatole = []
    for p in pezzi:
        b = BoundsPen(glyphset)
        rp = RecordingPen()
        rp.value = p
        rp.replay(b)
        scatole.append(b.bounds)
    puntino = max(range(len(scatole)), key=lambda i: scatole[i][3])
    return puntino, scatole


def scatola(nome_glifo: str):
    b = BoundsPen(glyphset)
    glyphset[nome_glifo].draw(b)
    return b.bounds


glifi = {}
for c in "panori":
    n = nome(c)
    xmin, ymin, xmax, ymax = scatola(n)
    glifi[c] = {
        "d": tracciato(n),
        "avanzo": hmtx[n][0],
        "scatola": [xmin, -ymax, xmax, -ymin],
    }

puntino, scatole = contorni_della_i()
asta = [i for i in range(len(scatole)) if i != puntino]
px0, py0, px1, py1 = scatole[puntino]
glifi["i_asta"] = {"d": tracciato(nome("i"), asta), "avanzo": hmtx[nome("i")][0]}
glifi["i_puntino"] = {
    "d": tracciato(nome("i"), [puntino]),
    "centro": [(px0 + px1) / 2, -(py0 + py1) / 2],
    "misura": [px1 - px0, py1 - py0],
}

misure = {
    "upm": upm,
    "altezzaX": os2.sxHeight,
    "maiuscole": os2.sCapHeight,
    "ascendente": font["hhea"].ascent,
    "discendente": font["hhea"].descent,
}

righe = [
    "/**",
    " * I contorni di Unbounded 800 per il marchio di Panori: GENERATO da",
    " * `scripts/marchio/estrai_glifi.py` (fontTools) dal file di Unbounded che next/font",
    " * scarica (licenza SIL Open Font License: si puo' usare e modificare in un marchio).",
    " * Unita' del carattere (1000 = 1 em), y verso il basso, linea di base a y = 0.",
    " * Non si modifica a mano: si rigenera.",
    " */",
    "",
    f"export const MISURE = {json.dumps(misure)} as const;",
    "",
    f"export const GLIFI = {json.dumps(glifi, indent=2)} as const;",
    "",
]
uscita.write_text("\n".join(righe), encoding="utf-8", newline="\n")
print("misure:", misure)
for k, v in glifi.items():
    print(k, {x: y for x, y in v.items() if x != "d"})
