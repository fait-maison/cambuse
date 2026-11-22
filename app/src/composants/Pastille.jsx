/* Les encres : pastille d'une recette, halo de la fiche ouverte, taches à fond perdu
   (design-system/js/composants.js). Tirages calculés par design-system/js/pastille.js. */
import { tiragePastille, encresHalo, hacher, tirage } from "@ds/js/pastille.js";
import { FiltreEncre, Rond, MATIERE, useIdentifiant } from "./outils.jsx";

/** La tache d'encre d'une recette, tirée de ses seuls ingrédients. */
export function Pastille({ ingredients = [], taille = "rangee" }) {
  const p = tiragePastille(ingredients);
  const id = useIdentifiant("pastille");
  return (
    <svg className="pastille" data-taille={taille} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs><FiltreEncre id={id} matiere={MATIERE.pastille} graine={p.grain} /></defs>
      <g filter={`url(#${id})`}>
        <Rond c={p.grand} couleur={`pastille-${p.encreGrand}`} />
        <Rond c={p.petit} couleur={`pastille-${p.encrePetit}`} />
      </g>
    </svg>
  );
}

/** Un groupe de taches qui déborde d'un bord de l'écran : trois encres d'ambiance. */
export function Ambiance({ encres, lieu = "haut", graine = lieu }) {
  const g = tirage(hacher(`ambiance|${graine}`));
  const id = useIdentifiant("tache");
  const m = MATIERE.tache, B = m.boite;
  const ronds = encres.map((e, i) => ({ e, c: { cx: B * (0.3 + g() * 0.4), cy: B * (0.3 + g() * 0.4), r: B * (0.18 + g() * 0.08) * (i === 0 ? 1.3 : 1) } }));
  return (
    <div className="ambiance" data-lieu={lieu} aria-hidden="true">
      <svg viewBox={`0 0 ${B} ${B}`} focusable="false">
        <defs><FiltreEncre id={id} matiere={m} graine={1 + (hacher(graine) % 997)} /></defs>
        <g className="ambiance-encres" filter={`url(#${id})`}>{ronds.map(({ e, c }, i) => <Rond key={i} c={c} couleur={`ambiance-${e}`} />)}</g>
      </svg>
    </div>
  );
}

/** Le halo d'une fiche ouverte : les encres de sa pastille, plus une encre chaude. */
export function Halo({ ingredients }) {
  const encres = encresHalo(ingredients);
  const g = tirage(hacher(`halo|${encres.join()}`));
  const id = useIdentifiant("halo");
  const m = MATIERE.halo, B = m.boite;
  const ronds = encres.map((e) => ({ e, c: { cx: B * (0.25 + g() * 0.5), cy: B * (0.3 + g() * 0.4), r: B * (0.2 + g() * 0.08) } }));
  return (
    <div className="halo" aria-hidden="true">
      <svg viewBox={`0 0 ${B} ${B}`} preserveAspectRatio="none" focusable="false">
        <defs><FiltreEncre id={id} matiere={m} graine={3} /></defs>
        <g className="halo-encres" filter={`url(#${id})`}>{ronds.map(({ e, c }, i) => <Rond key={i} c={c} couleur={`ambiance-${e}`} />)}</g>
      </svg>
    </div>
  );
}
