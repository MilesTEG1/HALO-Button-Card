/**
 * ==============================================================================
 * 📌 Nom du fichier : src/halo-button-card.ts
 * 📝 Description   : Point d'entrée principal de la suite HALO Button Card.
 *                    Déclaration et enregistrement des Web Components Lovelace,
 *                    enregistrement dans le catalogue Home Assistant (window.customCards)
 *                    et exportation des composants et moteurs d'aide.
 * 🖥️  Machine cible : Navigateur Web / Home Assistant Lovelace
 * 👤 Auteur       : Pierrick / DÉDALE (Escouade Homelab)
 * 📦 Version      : 1.8.0-beta.3
 * 📅 Date         : 2026-11-17
 * 🤖 LLM utilisé  : Gemini / Claude via Antigravity CLI
 * ==============================================================================
 * 📋 CHANGELOG (antéchronologique)
 *   - ✨ v1.8.0-beta.3 (2026-11-17) : Ajout des icônes MDI dans window.customCards :
 *                                     - Déclaration de la propriété icon pour chaque carte dans le sélecteur Lovelace.
 *                                     - halo-button-card : mdi:gesture-tap-button.
 *                                     - Harmonisation des 10 autres cartes (Light, Cover, Scene, Separator, etc.).
 *   - 🆕 v1.8.0-beta.2 (2026-11-11) : Intégration de custom:halo-marketplace-card :
 *                                     - Gestionnaire Liquid Glass du Marketplace Home Assistant.
 *                                     - Double mode de rafraîchissement : Global et Sélectif multi-dépôts.
 *                                     - Support des dépôts prioritaires épinglés (HALO, HOLM, HA-MCP).
 *                                     - Filtre instantané et surcharges YAML des actions.
 *   - 🎨 v1.8.0-beta.1 (2026-11-05) : Intégration de la roue chromatique interactive :
 *                                     - Roue de sélection Canvas HSL/HSV sur custom:halo-cover-color-card.
 *                                     - Slider de luminosité dynamique et pipette native.
 *                                     - Nuancier officiel HALO (16 teintes) et mise à jour en direct input_text.
 *   - 🌟 v1.7.1-beta.1 (2026-11-03) : custom:halo-fold-card : contour en pointillé paramétrable
 *                                     avec halo néon léger et fond Liquid Glass matérialisant d'un
 *                                     seul tenant l'ensemble des cartes repliées (show_border,
 *                                     border_style, border_width, border_color, show_halo, halo_color,
 *                                     enclosure_padding, border_radius) et contrôles éditeur UI.
 *   - 🌟 v1.7.0-beta.1 (2026-11-03) : Évolution majeure custom:halo-button-card :
 *                                     - Support d'un 3ème statut de couleur 'unavailable' (fallback Ambre Doré).
 *                                     - Style sobre 'subtle_inactive' (alias 'hybrid_style') sans halo envahissant
 *                                       à l'état fermé / inactif avec médaillon neutre et icône colorée.
 *                                     - Mode 'binary_mode', 'is_door', 'is_velux' et dynamisation automatique
 *                                       des icônes d'ouverture et sous-titres d'états (Ouvert / Fermé, etc.).
 *                                     - 3ème onglet de couleur 'color_unavailable' dans l'éditeur de carte UI.
 *   - 🆕 v1.6.0-beta.5 (2026-11-02) : Intégration de custom:halo-counter-card (tuile
 *                                     récapitulative et compteur polyvalent pour volets
 *                                     roulants et ouvertures/fenêtres avec détection des
 *                                     capteurs indisponibles).
 *   - ✨ v1.6.0-beta.2 (2026-11-02) : Amélioration ergonomique de custom:halo-scene-card :
 *                                     retrait par défaut de la pastille compteur, bascule
 *                                     d'extinction au second clic et typographie compacte
 *                                     sans troncature à hauteur constante.
 *   - 🆕 v1.6.0-beta.1 (2026-11-02) : Intégration de custom:halo-fold-card (conteneur
 *                                     accordéon repliable Liquid Glass pour cartes enfants).
 *   - 🌟 v1.5.2 (2026-11-02) : Intégration de custom:halo-markdown-card (callout Liquid Glass
 *                              avec barre latérale néon et dégradé horizontal personnalisables).
 *   - 🌟 v1.5.0 (2026-11-01) : Intégration de custom:halo-scene-card (ambiances multi-cibles
 *                              lumières et volets sans script backend) et enrichissement de
 *                              custom:halo-button-card (linked_entity, linked_attribute, display_format).
 *   - ♻️ v1.4.2 (2026-10-31) : Uniformisation intégrale de la nomenclature HALO,
 *                              renommage de la teinte `Cyan` et synchronisation de version.
 *   - 🌍 v1.4.0 (2026-10-30) : Internationalisation (i18n) en/fr de toute la suite :
 *                              src/localize/, éditeurs ha-form (computeLabel/computeHelper),
 *                              panneaux Liquid Glass et états des cartes traduits.
 *   - ✨ v1.3.0 (2026-10-30) : Personnalisation visuelle avancée :
 *                              - Réglage de l'épaisseur de bordure (0 à 3 px, pas 0.25) sur
 *                                halo-button-card, halo-cover-card et halo-light-card.
 *                              - Sélecteur de couleur Mix A+B (Halo Swatch médaillon interactif
 *                                + Nuancier rapide HALO 16 teintes) dans l'éditeur de carte.
 *   - ✨ v1.3.1 (2026-10-30) : Généralisation du sélecteur Mix A+B (avec onglets d'états
 *                              et curseur unique de bordure) à halo-cover-card et halo-light-card.
 *   - ✨ v1.3.0 (2026-10-30) : Sélecteur de couleur Mix A+B sur halo-button-card et réglage
 *                              interactif de l'épaisseur de bordure (0 à 3 px) sur toute la suite.
 *   - 🩹 v1.2.1 (2026-10-30) : Correctif halo-button-card : contour net (border 1.5px solid)
 *                              et halo lumineux permanent (box-shadow) assorti au bouton.
 *   - 💡 v1.2.0 (2026-10-30) : Suite majeure Liquid Glass & Composants modulaires :
 *                              - custom:halo-button-card (tuile universelle polyvalente).
 *                              - custom:halo-separator-card modulaire (mode adaptateur simple
 *                                ou accordéon repliable, grille 1/2/3 colonnes responsive,
 *                                légendes dynamiques, mention "OU" stylisée et badge court auto-calibré).
 *                              - custom:halo-cover-color-card (palette 2x2 états volets).
 *                              - custom:halo-palette-card (nuancier officiel 16 teintes HALO).
 *                              - Remédiation Spook & zéro entités fantômes.
 *   - 💡 v1.1.0 (2026-10-30) : Intégration de custom:halo-light-card, éditeur visuel UI,
 *                              calibrage 64px et bundle lisible/non-minifié.
 *   - 🆕 v1.0.0 (2026-10-29) : Création initiale avec halo-cover-card et halo-separator-card.
 * ==============================================================================
 */

import { HaloButtonCard } from './components/halo-button-card';
import { HaloButtonCardEditor } from './editors/halo-button-card-editor';
import { HaloSceneCard } from './components/halo-scene-card';
import { HaloSceneCardEditor } from './editors/halo-scene-card-editor';
import { HaloCoverCard } from './components/halo-cover-card';
import { HaloCoverCardEditor } from './editors/halo-cover-card-editor';
import { HaloLightCard } from './components/halo-light-card';
import { HaloLightCardEditor } from './editors/halo-light-card-editor';
import { HaloSeparatorCard } from './components/halo-separator-card';
import { HaloSeparatorCardEditor } from './editors/halo-separator-card-editor';
import { HaloCoverColorCard } from './components/halo-cover-color-card';
import { HaloCoverColorCardEditor } from './editors/halo-cover-color-card-editor';
import { HaloPaletteCard } from './components/halo-palette-card';
import { HaloPaletteCardEditor } from './editors/halo-palette-card-editor';
import { HaloMarkdownCard } from './components/halo-markdown-card';
import { HaloMarkdownCardEditor } from './editors/halo-markdown-card-editor';
import { HaloFoldCard } from './components/halo-fold-card';
import { HaloFoldCardEditor } from './editors/halo-fold-card-editor';
import { HaloCounterCard } from './components/halo-counter-card';
import { HaloCounterCardEditor } from './editors/halo-counter-card-editor';
import { HaloMarketplaceCard } from './components/halo-marketplace-card';
import { HaloMarketplaceCardEditor } from './editors/halo-marketplace-card-editor';
import { HaloNumberCard } from './components/halo-number-card';
import { HaloNumberCardEditor } from './editors/halo-number-card-editor';

import { voletHelperInstance } from './core/volet-helper';
import * as lightHelper from './core/light-helper';
import * as themeHelper from './core/theme-helper';
import * as actionHandler from './core/action-handler';

const VERSION = '1.9.0-beta.1';

console.info(
  `%c  HALO-BUTTON-CARD  %c v${VERSION} `,
  'color: #0b0f19; background: #26c6da; font-weight: 700; border-radius: 4px 0 0 4px; padding: 2px 4px;',
  'color: #ffffff; background: #1e293b; font-weight: 700; border-radius: 0 4px 4px 0; padding: 2px 4px;'
);

// Register custom cards in Home Assistant card picker
declare global {
  interface Window {
    customCards?: Array<{
      type: string;
      name: string;
      description: string;
      preview?: boolean;
      icon?: string;
    }>;
  }
}

window.customCards = window.customCards || [];

window.customCards.push({
  type: 'halo-button-card',
  name: 'HALO Button Card',
  description: 'Polyvalent Liquid Glass button with specular glow, horizontal/vertical layouts, external entity linking and sub-buttons.',
  preview: true,
  icon: 'mdi:gesture-tap-button'
});

window.customCards.push({
  type: 'halo-scene-card',
  name: 'HALO Scene Card',
  description: 'Turnkey Liquid Glass scene & ambiance tile for direct multi-target light and cover control without HA scripts.',
  preview: true,
  icon: 'mdi:palette-outline'
});

window.customCards.push({
  type: 'halo-light-card',
  name: 'HALO Light Card',
  description: 'Turnkey unified lighting tile with HALO glass styling, dynamic halo, brightness and kelvin sub-buttons.',
  preview: true,
  icon: 'mdi:lightbulb-outline'
});

window.customCards.push({
  type: 'halo-cover-card',
  name: 'HALO Cover Card',
  description: 'Turnkey roller shutter card with Liquid Glass styling and dynamic glowing halo.',
  preview: true,
  icon: 'mdi:window-shutter'
});

window.customCards.push({
  type: 'halo-separator-card',
  name: 'HALO Separator Card',
  description: 'Sleek section divider with neon gradient line, collapsible toggle button and built-in legend drawer.',
  preview: true,
  icon: 'mdi:view-headline'
});

window.customCards.push({
  type: 'halo-cover-color-card',
  name: 'HALO Cover Color Card',
  description: 'Interactive 2x2 grid for configuring shutter state colors with glowing dots, HEX codes and state icons.',
  preview: true,
  icon: 'mdi:window-shutter-cog'
});

window.customCards.push({
  type: 'halo-palette-card',
  name: 'HALO Palette Card',
  description: 'Official 16-color HALO theme palette picker with glowing halos and active check badges.',
  preview: true,
  icon: 'mdi:palette-swatch-outline'
});

window.customCards.push({
  type: 'halo-markdown-card',
  name: 'HALO Markdown Card',
  description: 'Turnkey Liquid Glass markdown callout with customizable neon accent bar and horizontal gradient.',
  preview: true,
  icon: 'mdi:language-markdown'
});

window.customCards.push({
  type: 'halo-fold-card',
  name: 'HALO Fold Card',
  description: 'Turnkey collapsible Liquid Glass container card with neon gradient header, badge counter and child cards drawer.',
  preview: true,
  icon: 'mdi:arrow-collapse-vertical'
});

window.customCards.push({
  type: 'halo-counter-card',
  name: 'HALO Counter Card',
  description: 'Turnkey Liquid Glass summary & counter card for roller shutters (4 states + movement) and window/door openings (open & fault pills).',
  preview: true,
  icon: 'mdi:counter'
});

window.customCards.push({
  type: 'halo-marketplace-card',
  name: 'HALO Marketplace Card',
  description: 'Turnkey Liquid Glass marketplace manager with global and selective repository refresh.',
  preview: true,
  icon: 'mdi:storefront-outline'
});

// Register Web Component custom elements
if (!customElements.get('halo-button-card')) {
  customElements.define('halo-button-card', HaloButtonCard);
}
if (!customElements.get('halo-button-card-editor')) {
  customElements.define('halo-button-card-editor', HaloButtonCardEditor);
}

if (!customElements.get('halo-scene-card')) {
  customElements.define('halo-scene-card', HaloSceneCard);
}
if (!customElements.get('halo-scene-card-editor')) {
  customElements.define('halo-scene-card-editor', HaloSceneCardEditor);
}

if (!customElements.get('halo-light-card')) {
  customElements.define('halo-light-card', HaloLightCard);
}
if (!customElements.get('halo-light-card-editor')) {
  customElements.define('halo-light-card-editor', HaloLightCardEditor);
}

if (!customElements.get('halo-cover-card')) {
  customElements.define('halo-cover-card', HaloCoverCard);
}
if (!customElements.get('halo-cover-card-editor')) {
  customElements.define('halo-cover-card-editor', HaloCoverCardEditor);
}

if (!customElements.get('halo-separator-card')) {
  customElements.define('halo-separator-card', HaloSeparatorCard);
}
if (!customElements.get('halo-separator-card-editor')) {
  customElements.define('halo-separator-card-editor', HaloSeparatorCardEditor);
}

if (!customElements.get('halo-cover-color-card')) {
  customElements.define('halo-cover-color-card', HaloCoverColorCard);
}
if (!customElements.get('halo-cover-color-card-editor')) {
  customElements.define('halo-cover-color-card-editor', HaloCoverColorCardEditor);
}

if (!customElements.get('halo-palette-card')) {
  customElements.define('halo-palette-card', HaloPaletteCard);
}
if (!customElements.get('halo-palette-card-editor')) {
  customElements.define('halo-palette-card-editor', HaloPaletteCardEditor);
}

if (!customElements.get('halo-markdown-card')) {
  customElements.define('halo-markdown-card', HaloMarkdownCard);
}
if (!customElements.get('halo-markdown-card-editor')) {
  customElements.define('halo-markdown-card-editor', HaloMarkdownCardEditor);
}

if (!customElements.get('halo-fold-card')) {
  customElements.define('halo-fold-card', HaloFoldCard);
}
if (!customElements.get('halo-fold-card-editor')) {
  customElements.define('halo-fold-card-editor', HaloFoldCardEditor);
}

if (!customElements.get('halo-counter-card')) {
  customElements.define('halo-counter-card', HaloCounterCard);
}
if (!customElements.get('halo-counter-card-editor')) {
  customElements.define('halo-counter-card-editor', HaloCounterCardEditor);
}

if (!customElements.get('halo-marketplace-card')) {
  customElements.define('halo-marketplace-card', HaloMarketplaceCard);
}
if (!customElements.get('halo-marketplace-card-editor')) {
  customElements.define('halo-marketplace-card-editor', HaloMarketplaceCardEditor);
}

window.customCards.push({
  type: 'halo-number-card',
  name: 'HALO Number Card',
  description: 'Liquid Glass numeric stepper card (- / +) with configurable step (default 1) and guided input_number creation.',
  preview: true,
  icon: 'mdi:tune-variant'
});

if (!customElements.get('halo-number-card')) {
  customElements.define('halo-number-card', HaloNumberCard);
}
if (!customElements.get('halo-number-card-editor')) {
  customElements.define('halo-number-card-editor', HaloNumberCardEditor);
}

// Export for external consumers
export {
  HaloButtonCard,
  HaloButtonCardEditor,
  HaloSceneCard,
  HaloSceneCardEditor,
  HaloLightCard,
  HaloLightCardEditor,
  HaloCoverCard,
  HaloCoverCardEditor,
  HaloSeparatorCard,
  HaloSeparatorCardEditor,
  HaloCoverColorCard,
  HaloCoverColorCardEditor,
  HaloPaletteCard,
  HaloPaletteCardEditor,
  HaloMarkdownCard,
  HaloMarkdownCardEditor,
  HaloFoldCard,
  HaloFoldCardEditor,
  HaloCounterCard,
  HaloCounterCardEditor,
  HaloMarketplaceCard,
  HaloMarketplaceCardEditor,
  HaloNumberCard,
  HaloNumberCardEditor,
  voletHelperInstance,
  lightHelper,
  themeHelper,
  actionHandler
};
