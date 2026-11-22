/* ==========================================================================
   Outils communs du portage (specs/composants.md) : chaque composant React
   produit le HTML de sa fonction dans design-system/js/composants.js.
   ========================================================================== */
import { useId } from "react";
import { typo } from "@ds/js/formats.js";
import { MATIERE } from "@ds/js/composants.js";

/** Un texte affiché, avec les espaces insécables du français (React l'échappe). */
export const t = (s) => typo(s ?? "");

/** Un attribut présent sans valeur (data-nouveau, data-basique…) : "" quand vrai, absent sinon. */
export const drapeau = (v) => (v ? "" : undefined);

/** Un identifiant unique, utilisable dans url(#…) et les sélecteurs (useId, débarrassé de ses signes). */
export function useIdentifiant(prefixe) {
  return `${prefixe}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

/** Le filtre SVG d'encre : flou et grain, en unités de la boîte de dessin. */
export function FiltreEncre({ id, matiere, graine }) {
  return (
    <filter id={id} x="-40%" y="-40%" width="180%" height="180%" colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation={matiere.flou} result="flou" />
      <feTurbulence type="fractalNoise" baseFrequency={matiere.grain} numOctaves="2" seed={graine} result="bruit" />
      <feDisplacementMap in="flou" in2="bruit" scale={matiere.deplacement} xChannelSelector="R" yChannelSelector="G" />
    </filter>
  );
}

export function Rond({ c, couleur }) {
  return <circle cx={c.cx.toFixed(1)} cy={c.cy.toFixed(1)} r={c.r.toFixed(1)} style={{ fill: `var(--couleur-${couleur})` }} />;
}

export { MATIERE };

/** Un rappel qui ne part pas quand le bouton est désactivé (aria-disabled reste atteignable au clavier). */
export const siActif = (desactive, fn) => (desactive || !fn ? undefined : fn);
