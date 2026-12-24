/**
 * ==============================================================================
 * 📌 Nom du fichier : src/editors/halo-number-card-editor.ts
 * 📝 Description   : Éditeur visuel UI pour custom:halo-number-card.
 *                    Permet de sélectionner l'entité numérique (`input_number` /
 *                    `number`), régler le pas de variation (`step`, défaut `1`),
 *                    les bornes (`min`, `max`, `unit_of_measurement`), créer
 *                    directement l'entrée numérique si elle n'existe pas encore,
 *                    et personnaliser la couleur et l'épaisseur de bordure HALO.
 * 🖥️  Machine cible : Navigateur Web / Home Assistant Lovelace
 * 👤 Auteur       : Pierrick / IDA (Escouade Homelab)
 * 📦 Version      : 1.9.0-beta.1
 * 📅 Date         : 2026-12-24
 * 🤖 LLM utilisé  : Gemini / Antigravity
 * ==============================================================================
 * 📋 CHANGELOG (antéchronologique)
 *   - 🆕 v1.9.0-beta.1 (2026-12-24) : Création initiale de l'éditeur visuel pour
 *                                     custom:halo-number-card.
 * ==============================================================================
 */

import { HomeAssistant, HaloNumberCardConfig } from '../types';
import { toHexColor } from '../core/theme-helper';
import { COMMON_EDITOR_STYLES } from './editor-styles';
import { useLocalize, getLang } from '../localize/localize';
import { applyFormI18n, selectOptions, stylePanelHtml, borderBadge, buildChips, colorDisplayName } from './editor-common';

const buildSchema = (t: ReturnType<typeof useLocalize>) => [
  { name: 'entity', selector: { entity: { domain: ['input_number', 'number'] } } },
  { name: 'name', selector: { text: {} } },
  { name: 'label', selector: { text: {} } },
  { name: 'icon', selector: { icon: {} } },
  {
    name: 'layout',
    selector: {
      select: {
        mode: 'dropdown',
        options: selectOptions(t, 'number', [
          ['horizontal', 'layout_horizontal'],
          ['vertical', 'layout_vertical']
        ])
      }
    }
  },
  { name: 'step', selector: { number: { min: 0.01, max: 1000, step: 0.05, mode: 'box' } } },
  { name: 'min', selector: { number: { min: -10000, max: 10000, step: 0.5, mode: 'box' } } },
  { name: 'max', selector: { number: { min: -10000, max: 10000, step: 0.5, mode: 'box' } } },
  { name: 'unit_of_measurement', selector: { text: {} } },
  { name: 'helper_name', selector: { text: {} } },
  { name: 'theme_entity', selector: { entity: { domain: ['input_select', 'input_text'] } } }
];

export class HaloNumberCardEditor extends HTMLElement {
  private _config!: HaloNumberCardConfig;
  private _hass!: HomeAssistant;
  private _lang = 'en';

  private _swatchCircleEl: HTMLElement | null = null;
  private _colorInputEl: HTMLInputElement | null = null;
  private _swatchNameEl: HTMLElement | null = null;
  private _swatchHexEl: HTMLElement | null = null;
  private _chipsContainerEl: HTMLElement | null = null;
  private _borderSliderEl: HTMLInputElement | null = null;
  private _borderValBadgeEl: HTMLElement | null = null;
  private _createBoxEl: HTMLElement | null = null;
  private _createBtnEl: HTMLButtonElement | null = null;
  private _createMsgEl: HTMLElement | null = null;

  public setConfig(config: HaloNumberCardConfig) {
    this._config = {
      layout: 'horizontal',
      step: 1,
      border_width: 1.5,
      ...config
    };
    this._render();
  }

  public set hass(hass: HomeAssistant) {
    this._hass = hass;
    if (this._config && this.querySelector('#form') && getLang(hass) !== this._lang) {
      this.innerHTML = '';
      this._render();
      return;
    }
    const form = this.querySelector('#form') as any;
    if (form) {
      form.hass = hass;
    }
    this._syncStylePanel();
    this._syncCreateBox();
  }

  private _fireConfigChanged() {
    this.dispatchEvent(new CustomEvent('config-changed', {
      detail: { config: this._config },
      bubbles: true,
      composed: true
    }));
  }

  private _getColorHex(): string {
    const fallback = '#26c6da';
    return toHexColor(this._config?.color || this._config?.halo_color, fallback);
  }

  private _updateColor(colorValue: string) {
    this._config = {
      ...this._config,
      color: colorValue
    };
    this._syncStylePanel();
    this._fireConfigChanged();
  }

  private _updateBorderWidth(widthValue: number) {
    this._config = {
      ...this._config,
      border_width: widthValue
    };
    this._syncStylePanel();
    this._fireConfigChanged();
  }

  private _formMetadata(): Record<string, any> {
    if (!this._config) return {};
    const data: Record<string, any> = { ...this._config };
    delete data.border_width;
    delete data.color;
    delete data.halo_color;
    delete data.accent_color;
    return data;
  }

  private _valueChanged(ev: CustomEvent) {
    if (!this._config || !ev.detail.value) return;
    this._config = {
      ...this._config,
      ...ev.detail.value
    };
    this._syncStylePanel();
    this._syncCreateBox();
    this._fireConfigChanged();
  }

  private _syncCreateBox() {
    if (!this._createBoxEl || !this._config) return;
    const entityId = this._config.entity;
    const exists = Boolean(entityId && this._hass?.states?.[entityId]);
    this._createBoxEl.style.display = exists ? 'none' : 'flex';
  }

  private async _createHelper() {
    if (!this._hass?.callWS || !this._createBtnEl) return;
    const t = useLocalize(this._hass);
    this._createBtnEl.disabled = true;
    if (this._createMsgEl) this._createMsgEl.textContent = t('number.creating');

    const name = this._config.helper_name?.trim()
      || this._config.name?.trim()
      || (this._config.entity?.includes('.')
        ? this._config.entity.split('.')[1].replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
        : 'Réglage Numérique');

    const payload: Record<string, any> = {
      type: 'input_number/create',
      name,
      min: typeof this._config.min === 'number' ? this._config.min : 0,
      max: typeof this._config.max === 'number' ? this._config.max : 100,
      step: typeof this._config.step === 'number' && this._config.step > 0 ? this._config.step : 1,
      mode: 'box',
      icon: this._config.icon || 'mdi:tune-variant'
    };
    if (this._config.unit_of_measurement) {
      payload.unit_of_measurement = this._config.unit_of_measurement;
    }

    try {
      const created = await this._hass.callWS<{ id: string }>(payload);
      if (created?.id) {
        this._config = {
          ...this._config,
          entity: `input_number.${created.id}`
        };
        const form = this.querySelector('#form') as any;
        if (form) form.data = this._formMetadata();
        this._fireConfigChanged();
        if (this._createMsgEl) this._createMsgEl.textContent = t('number.created_ok');
      }
    } catch (_err) {
      if (this._createMsgEl) this._createMsgEl.textContent = t('number.create_error');
    } finally {
      this._createBtnEl.disabled = false;
      this._syncCreateBox();
    }
  }

  private _syncStylePanel() {
    if (!this._config) return;
    const activeHex = this._getColorHex();
    const activeName = colorDisplayName(this._hass, this._config.color || this._config.halo_color, 'editor.color_default_halo');

    if (this._swatchCircleEl) {
      this._swatchCircleEl.style.background = activeHex;
      this._swatchCircleEl.style.boxShadow = `0 0 12px ${activeHex}88, inset 0 1px 0 rgba(255, 255, 255, 0.4)`;
      this._swatchCircleEl.style.borderColor = activeHex;
    }
    if (this._colorInputEl) this._colorInputEl.value = activeHex;
    if (this._swatchNameEl) this._swatchNameEl.textContent = activeName;
    if (this._swatchHexEl) this._swatchHexEl.textContent = activeHex.toUpperCase();

    if (this._chipsContainerEl) {
      const activeRaw = this._config.color || this._config.halo_color;
      this._chipsContainerEl.querySelectorAll<HTMLElement>('.halo-chip').forEach(btn => {
        const chipName = btn.getAttribute('data-name');
        const chipHex = btn.getAttribute('data-hex');
        btn.classList.toggle('active', chipName === activeRaw || chipHex?.toLowerCase() === activeHex.toLowerCase());
      });
    }

    const bw = typeof this._config.border_width === 'number' ? this._config.border_width : 1.5;
    if (this._borderSliderEl) this._borderSliderEl.value = String(bw);
    if (this._borderValBadgeEl) this._borderValBadgeEl.textContent = borderBadge(useLocalize(this._hass), bw);
  }

  private _render() {
    if (!this._config) return;

    let form = this.querySelector('#form') as any;
    if (!form) {
      const t = useLocalize(this._hass);
      this._lang = getLang(this._hass);
      this.innerHTML = `
        <style>
          ${COMMON_EDITOR_STYLES}
          .halo-create-box {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            padding: 12px 14px;
            border-radius: 12px;
            background: rgba(245, 158, 11, 0.10);
            border: 1px solid rgba(245, 158, 11, 0.35);
            margin-top: 12px;
          }
          .halo-create-info {
            display: flex;
            flex-direction: column;
            gap: 2px;
            font-size: 13px;
            color: #fde68a;
          }
          .halo-create-msg {
            font-size: 11.5px;
            opacity: 0.8;
          }
          .halo-create-action {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 8px 12px;
            border-radius: 10px;
            border: 1px solid rgba(245, 158, 11, 0.55);
            background: rgba(245, 158, 11, 0.22);
            color: #fef3c7;
            font-weight: 600;
            font-size: 12.5px;
            cursor: pointer;
          }
        </style>

        <div class="halo-editor-wrap">
          <ha-form id="form"></ha-form>
          <div class="halo-create-box" id="create-box" style="display: none;">
            <div class="halo-create-info">
              <span>${t('number.create_title')}</span>
              <span class="halo-create-msg" id="create-msg"></span>
            </div>
            <button type="button" class="halo-create-action" id="create-btn">
              <ha-icon icon="mdi:plus-circle-outline"></ha-icon>
              <span>${t('number.create_btn')}</span>
            </button>
          </div>
          ${stylePanelHtml(t, {
            title: t('editor.style_title_colors'),
            leftTitle: t('editor.active_color'),
            borderTitle: t('editor.border_title_single')
          })}
        </div>
      `;

      form = this.querySelector('#form') as any;
      if (form) {
        applyFormI18n(form, this._hass, 'number', buildSchema(useLocalize(this._hass)));
        form.data = this._formMetadata();
        if (this._hass) form.hass = this._hass;
        form.addEventListener('value-changed', (ev: CustomEvent) => this._valueChanged(ev));
      }

      this._initDomBindings();
    } else {
      form.data = this._formMetadata();
      if (this._hass) form.hass = this._hass;
    }

    this._syncStylePanel();
    this._syncCreateBox();
  }

  private _initDomBindings() {
    this._swatchCircleEl = this.querySelector('#swatch-circle');
    this._colorInputEl = this.querySelector('#native-color-input');
    this._swatchNameEl = this.querySelector('#swatch-name');
    this._swatchHexEl = this.querySelector('#swatch-hex');
    this._chipsContainerEl = this.querySelector('#chips-grid');
    this._borderSliderEl = this.querySelector('#border-slider-input');
    this._borderValBadgeEl = this.querySelector('#border-val-text');
    this._createBoxEl = this.querySelector('#create-box');
    this._createBtnEl = this.querySelector('#create-btn');
    this._createMsgEl = this.querySelector('#create-msg');

    this._createBtnEl?.addEventListener('click', () => this._createHelper());

    const triggerColor = () => this._colorInputEl?.click();
    this.querySelector('#swatch-circle-wrap')?.addEventListener('click', triggerColor);
    this.querySelector('#pipette-btn')?.addEventListener('click', triggerColor);

    this._colorInputEl?.addEventListener('input', (e: Event) => {
      const val = (e.target as HTMLInputElement).value;
      if (val) this._updateColor(val);
    });

    if (this._chipsContainerEl) {
      buildChips(this._chipsContainerEl, this._hass, name => this._updateColor(name));
    }

    this._borderSliderEl?.addEventListener('input', (e: Event) => {
      const val = parseFloat((e.target as HTMLInputElement).value);
      if (!isNaN(val)) this._updateBorderWidth(val);
    });
  }
}
