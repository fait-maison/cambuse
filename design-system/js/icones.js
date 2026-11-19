/* ==========================================================================
   Icônes au trait : grille de 24 × 24, zone utile de 20 (marges de 2),
   trait de 1,75 (jeton --trait-icone), extrémités et jonctions arrondies.
   L'épaisseur reste la même à chaque taille (vector-effect, voir icone.css).
   Les icônes sont décoratives : le libellé est porté par le bouton.
   ========================================================================== */

export const ICONES = {
  /* Navigation */
  "au-menu": '<rect x="3" y="6.5" width="8" height="11" rx=".5"/><rect x="13" y="5" width="8" height="11" rx=".5" transform="rotate(4 17 10.5)"/>',
  courses: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><path d="M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01"/>',
  recettes: '<path d="M3.5 10h17v9.5h-17z"/><path d="M6.5 10V5h8l2 5"/>',
  foyer: '<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',

  /* Actions */
  plus: '<path d="M12 5v14M5 12h14"/>',
  coche: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  tampon: '<path d="M4.5 15.5h15v4h-15z"/><path d="M10 15.5V12h4v3.5"/><circle cx="12" cy="7.5" r="3"/>',
  crayon: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  corbeille: '<path d="M4.5 7h15M10 7V4.5h4V7M6.5 7l1 13h9l1-13"/><path d="M10 11v5M14 11v5"/>',
  retour: '<path d="M15 5l-7 7 7 7"/>',
  fermer: '<path d="M6 6l12 12M18 6L6 18"/>',
  poignee: '<circle class="icone-point" cx="9" cy="6" r="1.4"/><circle class="icone-point" cx="15" cy="6" r="1.4"/><circle class="icone-point" cx="9" cy="12" r="1.4"/><circle class="icone-point" cx="15" cy="12" r="1.4"/><circle class="icone-point" cx="9" cy="18" r="1.4"/><circle class="icone-point" cx="15" cy="18" r="1.4"/>',
  recherche: '<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>',
  monter: '<path d="M6 15l6-6 6 6"/>',
  descendre: '<path d="M6 9l6 6 6-6"/>',
  sortie: '<path d="M14 4.5h5.5v15H14"/><path d="M10 8l-4 4 4 4M6 12h10"/>',

  /* États : toujours avec un texte */
  erreur: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5"/><circle class="icone-point" cx="12" cy="16.5" r="1.1"/>',
  avertissement: '<path d="M12 4 21 19.5H3z"/><path d="M12 10v4"/><circle class="icone-point" cx="12" cy="16.8" r="1.1"/>',
  confirmation: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9.5"/>',
};

/** Une icône : <svg class="icone"> ; taille : "petite" (18), "champ" (20) ou rien (22). */
export function icone(nom, { taille } = {}) {
  const trace = ICONES[nom];
  if (!trace) throw new Error(`Icône inconnue : ${nom}`);
  return `<svg class="icone" data-icone="${nom}"${taille ? ` data-taille="${taille}"` : ""} viewBox="0 0 24 24" aria-hidden="true" focusable="false">${trace}</svg>`;
}

/** La liste fixée par les wireframes, dans l'ordre du catalogue. */
export const LISTE_ICONES = Object.keys(ICONES);
