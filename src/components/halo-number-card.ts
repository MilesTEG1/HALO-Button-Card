/**
 * ==============================================================================
 * 📌 Nom du fichier : src/components/halo-number-card.ts
 * 📝 Description   : Composant Web custom:halo-number-card.
 *                    Tuile numérique Liquid Glass HALO dédiée au réglage de valeurs
 *                    (`input_number.*` / `number.*`) avec boutons `-` / `+` intégrés,
 *                    pas de variation configurable (`step`, défaut `1`), affichage
 *                    de la valeur + unité, et création guidée du réglage
 *                    (`input_number/create`) lorsque l'entité est absente.
 * 🖥️  Machine cible : Navigateur Web / Home Assistant Lovelace
 * 👤 Auteur       : Pierrick / IDA (Escouade Homelab)
 * 📦 Version      : 1.9.0-beta.1
 * 📅 Date         : 2026-12-24
 * 🤖 LLM utilisé  : Gemini / Antigravity
 * ==============================================================================
 * 📋 CHANGELOG (antéchronologique)
 *   - 🆕 v1.9.0-beta.1 (2026-12-24) : Création initiale de custom:halo-number-card
 *                                     (stepper -/+ avec step défaut 1 et création
 *                                     d'entrée numérique via input_number/create).
 * ==============================================================================
 */

import { HomeAssistant, HaloNumberCardConfig, HassEntity } from '../types';
import { resolveThemeColor } from '../core/theme-helper';
import { handleAction, bindTouchActions } from '../core/action-handler';
import { useLocalize } from '../localize/localize';

export class HaloNumberCard extends HTMLElement {
  private _config!: HaloNumberCardConfig;
  private _hass!: HomeAssistant;
  private _root: ShadowRoot;
  private _createdEntityId: string | null = null;
  private _isCreating = false;
  private _createStatus: string | null = null;

  // Persistent DOM references
  private _cardEl: HTMLElement | null = null;
  private _iconBtnEl: HTMLElement | null = null;
  private _iconEl: HTMLElement | null = null;
  private _titleEl: HTMLElement | null = null;
  private _subtitleEl: HTMLElement | null = null;
  private _controlsEl: HTMLElement | null = null;
  private _minusBtnEl: HTMLButtonElement | null = null;
  private _valuePillEl: HTMLElement | null = null;
  private _plusBtnEl: HTMLButtonElement | null = null;
  private _createBtnEl: HTMLButtonElement | null = null;

  private _unbindCardTouch: (() => void) | null = null;

  constructor() {
    super();
    this._root = this.attachShadow({ mode: 'open' });
  }

  private get _t() {
    return useLocalize(this._hass);
  }

  public static getConfigElement(): HTMLElement {
    return document.createElement('halo-number-card-editor');
  }

  public static getStubConfig(): Record<string, any> {
    return {
      layout: 'horizontal',
      name: 'Réglage Numérique',
      step: 1,
      min: 0,
      max: 100
    };
  }

  public setConfig(config: HaloNumberCardConfig) {
    if (!config) {
      throw new Error('Invalid configuration for halo-number-card');
    }
    this._config = {
      layout: 'horizontal',
      step: 1,
      border_width: 1.5,
      ...config
    };
    this._createdEntityId = null;
    this._createStatus = null;
    if (this._cardEl) {
      this._render();
    }
  }

  public set hass(hass: HomeAssistant) {
    const oldHass = this._hass;
    this._hass = hass;

    if (!this._cardEl) {
      this._buildDom();
      this._render();
      return;
    }

    if (this._hasChanged(oldHass, hass)) {
      this._render();
    }
  }

  public getCardSize(): number {
    return this._config?.layout === 'vertical' ? 2 : 1;
  }

  public connectedCallback() {
    if (this._config && !this._cardEl) {
      this._buildDom();
      this._render();
    } else if (this._cardEl && !this._unbindCardTouch) {
      this._bindInteractions();
    }
  }

  public disconnectedCallback() {
    this._cleanupBindings();
  }

  private _getEffectiveEntityId(): string | undefined {
    return this._config?.entity || this._createdEntityId || undefined;
  }

  private _hasChanged(oldHass: HomeAssistant | undefined, newHass: HomeAssistant): boolean {
    if (!oldHass) return true;
    const entityId = this._getEffectiveEntityId();
    if (entityId && oldHass.states[entityId] !== newHass.states[entityId]) {
      return true;
    }
    if (this._config.theme_entity && oldHass.states[this._config.theme_entity] !== newHass.states[this._config.theme_entity]) {
      return true;
    }
    const commonThemes = [
      'input_select.couleur_theme_chauffage',
      'input_select.couleur_theme_eclairages',
      'input_select.couleur_theme_ouvertures',
      'input_select.couleur_theme_global'
    ];
    for (const te of commonThemes) {
      if (oldHass.states[te] !== newHass.states[te]) return true;
    }
    return false;
  }

  private _getEffectiveColor(): string {
    const explicit = this._config.color || this._config.halo_color || this._config.accent_color;
    return resolveThemeColor(
      this._hass,
      explicit,
      this._config.theme_entity || 'input_select.couleur_theme_chauffage',
      '#26c6da'
    );
  }

  private _getStep(): number {
    if (typeof this._config.step === 'number' && !isNaN(this._config.step) && this._config.step > 0) {
      return this._config.step;
    }
    return 1;
  }

  private _buildDom() {
    this._root.innerHTML = `
      <style>
        :host {
          display: block;
          box-sizing: border-box;
          user-select: none;
          -webkit-user-select: none;
        }
        ha-card {
          position: relative;
          display: flex;
          box-sizing: border-box;
          border-radius: 16px;
          border: 1.5px solid transparent;
          background: linear-gradient(160deg, rgba(20, 28, 38, 0.85), rgba(10, 15, 22, 0.92));
          backdrop-filter: blur(20px) saturate(180%);
          -webkit-backdrop-filter: blur(20px) saturate(180%);
          transition: border 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                      box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                      filter 0.15s ease;
          overflow: hidden;
          cursor: pointer;
        }
        ha-card:hover {
          filter: brightness(1.04);
        }
        ha-card.layout-horizontal {
          flex-direction: row;
          align-items: center;
          padding: 12px 14px;
          gap: 12px;
          min-height: 64px;
        }
        ha-card.layout-vertical {
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 12px 10px;
          gap: 8px;
          text-align: center;
          min-height: 96px;
        }
        .main-icon-btn {
          width: 44px;
          height: 44px;
          min-width: 44px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: background 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
        }
        .text-column {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-width: 0;
          gap: 2px;
        }
        ha-card.layout-vertical .text-column {
          align-items: center;
          width: 100%;
        }
        .title {
          font-size: 14px;
          font-weight: 600;
          color: #e6f2f5;
          line-height: 1.2;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: normal;
          word-break: break-word;
        }
        .subtitle {
          font-size: 12px;
          color: rgba(220, 235, 240, 0.65);
          line-height: 1.2;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: normal;
        }
        .controls {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .step-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 34px;
          padding: 0;
          border-radius: 10px;
          font-family: inherit;
          cursor: pointer;
          outline: none;
          transition: transform 0.12s ease, filter 0.15s ease, opacity 0.2s ease;
        }
        .step-btn:hover:not(:disabled) {
          filter: brightness(1.15);
        }
        .step-btn:active:not(:disabled) {
          transform: scale(0.92);
        }
        .step-btn:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }
        .step-btn ha-icon {
          --mdc-icon-size: 18px;
          width: 18px;
          height: 18px;
        }
        .value-pill {
          min-width: 52px;
          padding: 0 8px;
          height: 34px;
          border-radius: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 700;
          color: #f8fafc;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.10);
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }
        .create-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          height: 34px;
          padding: 0 12px;
          border-radius: 10px;
          font-family: inherit;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          outline: none;
          white-space: nowrap;
          transition: transform 0.12s ease, filter 0.15s ease;
        }
        .create-btn:hover:not(:disabled) {
          filter: brightness(1.15);
        }
        .create-btn:active:not(:disabled) {
          transform: scale(0.96);
        }
        .create-btn:disabled {
          opacity: 0.6;
          cursor: wait;
        }
        .create-btn ha-icon {
          --mdc-icon-size: 16px;
          width: 16px;
          height: 16px;
        }
        ha-icon {
          --mdc-icon-size: 22px;
          width: 22px;
          height: 22px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      </style>
      <ha-card id="card">
        <div class="main-icon-btn" id="main-icon-btn">
          <ha-icon id="main-icon"></ha-icon>
        </div>
        <div class="text-column">
          <div class="title" id="title"></div>
          <div class="subtitle" id="subtitle"></div>
        </div>
        <div class="controls" id="controls">
          <button type="button" class="step-btn" id="btn-minus" aria-label="Diminuer">
            <ha-icon icon="mdi:minus"></ha-icon>
          </button>
          <div class="value-pill" id="value-pill"></div>
          <button type="button" class="step-btn" id="btn-plus" aria-label="Augmenter">
            <ha-icon icon="mdi:plus"></ha-icon>
          </button>
        </div>
        <button type="button" class="create-btn" id="btn-create" style="display: none;">
          <ha-icon icon="mdi:plus-circle-outline"></ha-icon>
          <span id="btn-create-label"></span>
        </button>
      </ha-card>
    `;

    this._cardEl = this._root.getElementById('card');
    this._iconBtnEl = this._root.getElementById('main-icon-btn');
    this._iconEl = this._root.getElementById('main-icon');
    this._titleEl = this._root.getElementById('title');
    this._subtitleEl = this._root.getElementById('subtitle');
    this._controlsEl = this._root.getElementById('controls');
    this._minusBtnEl = this._root.getElementById('btn-minus') as HTMLButtonElement | null;
    this._valuePillEl = this._root.getElementById('value-pill');
    this._plusBtnEl = this._root.getElementById('btn-plus') as HTMLButtonElement | null;
    this._createBtnEl = this._root.getElementById('btn-create') as HTMLButtonElement | null;

    this._bindButtonEvents();
  }

  private _bindButtonEvents() {
    const stopProp = (e: Event) => e.stopPropagation();

    [this._minusBtnEl, this._plusBtnEl, this._createBtnEl].forEach(btn => {
      if (!btn) return;
      btn.addEventListener('pointerdown', stopProp);
      btn.addEventListener('click', stopProp);
    });

    this._minusBtnEl?.addEventListener('click', () => this._adjustValue(-1));
    this._plusBtnEl?.addEventListener('click', () => this._adjustValue(1));
    this._createBtnEl?.addEventListener('click', () => this._createHelper());
  }

  private async _adjustValue(direction: -1 | 1) {
    const entityId = this._getEffectiveEntityId();
    if (!entityId || !this._hass?.states?.[entityId]) return;

    const stateObj: HassEntity = this._hass.states[entityId];
    const current = parseFloat(stateObj.state);
    if (isNaN(current)) return;

    const step = this._getStep();
    const min = typeof stateObj.attributes?.min === 'number' ? stateObj.attributes.min : (this._config.min ?? -Infinity);
    const max = typeof stateObj.attributes?.max === 'number' ? stateObj.attributes.max : (this._config.max ?? Infinity);

    const rawNext = current + direction * step;
    const clamped = Math.min(max, Math.max(min, rawNext));
    const rounded = Math.round(clamped * 1000) / 1000;

    if (rounded === current) return;

    const domain = entityId.startsWith('number.') ? 'number' : 'input_number';
    await this._hass.callService(domain, 'set_value', {
      entity_id: entityId,
      value: rounded
    });
  }

  private _deriveHelperName(): string {
    if (this._config.helper_name?.trim()) return this._config.helper_name.trim();
    if (this._config.name?.trim()) return this._config.name.trim();
    if (this._config.title?.trim()) return this._config.title.trim();
    const entityId = this._config.entity || '';
    if (entityId.includes('.')) {
      const slug = entityId.split('.')[1] || 'reglage_numerique';
      return slug.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    }
    return 'Réglage Numérique';
  }

  private async _createHelper() {
    if (!this._hass?.callWS || this._isCreating) return;
    this._isCreating = true;
    this._createStatus = this._t('number.creating');
    this._render();

    const name = this._deriveHelperName();
    const min = typeof this._config.min === 'number' ? this._config.min : 0;
    const max = typeof this._config.max === 'number' ? this._config.max : 100;
    const step = this._getStep();
    const unit = this._config.unit_of_measurement;
    const icon = this._config.icon || 'mdi:tune-variant';

    try {
      const payload: Record<string, any> = {
        type: 'input_number/create',
        name,
        min,
        max,
        step,
        mode: 'box',
        icon
      };
      if (unit) {
        payload.unit_of_measurement = unit;
      }
      const created = await this._hass.callWS<{ id: string }>(payload);
      if (created?.id) {
        this._createdEntityId = `input_number.${created.id}`;
      }
      this._createStatus = null;
    } catch (_err) {
      this._createStatus = this._t('number.create_error');
    } finally {
      this._isCreating = false;
      this._render();
    }
  }

  private _render() {
    if (!this._config || !this._cardEl) return;

    const layout = this._config.layout === 'vertical' ? 'vertical' : 'horizontal';
    this._cardEl.className = `layout-${layout}`;

    const entityId = this._getEffectiveEntityId();
    const stateObj = entityId ? this._hass?.states?.[entityId] : undefined;
    const isMissing = !entityId || !stateObj;

    const color = isMissing ? '#f59e0b' : this._getEffectiveColor();
    const bw = typeof this._config.border_width === 'number' ? this._config.border_width : 1.5;

    this._cardEl.style.border = bw === 0 ? 'none' : `${bw}px solid ${color}73`;
    this._cardEl.style.boxShadow =
      `inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 8px 24px rgba(0, 0, 0, 0.35), 0 0 16px ${color}33`;

    if (this._iconBtnEl) {
      this._iconBtnEl.style.background = `${color}22`;
      this._iconBtnEl.style.border = `1px solid ${color}55`;
      this._iconBtnEl.style.boxShadow = `0 0 12px ${color}33`;
    }
    if (this._iconEl) {
      const iconName = this._config.icon || stateObj?.attributes?.icon || 'mdi:tune-variant';
      this._iconEl.setAttribute('icon', iconName);
      this._iconEl.style.color = color;
    }

    const title = this._config.name || this._config.title || stateObj?.attributes?.friendly_name || this._deriveHelperName();
    if (this._titleEl) {
      this._titleEl.textContent = title;
    }

    if (isMissing) {
      if (this._subtitleEl) {
        this._subtitleEl.textContent = this._createStatus || this._t('number.create_title');
        this._subtitleEl.style.display = 'block';
      }
      if (this._controlsEl) this._controlsEl.style.display = 'none';
      if (this._createBtnEl) {
        this._createBtnEl.style.display = 'inline-flex';
        this._createBtnEl.disabled = this._isCreating;
        this._createBtnEl.style.background = `${color}24`;
        this._createBtnEl.style.border = `1px solid ${color}66`;
        this._createBtnEl.style.color = color;
        const lbl = this._root.getElementById('btn-create-label');
        if (lbl) lbl.textContent = this._isCreating ? this._t('number.creating') : this._t('number.create_btn');
      }
    } else {
      const current = parseFloat(stateObj.state);
      const unit = stateObj.attributes?.unit_of_measurement ?? this._config.unit_of_measurement ?? '';
      const step = this._getStep();
      const min = typeof stateObj.attributes?.min === 'number' ? stateObj.attributes.min : (this._config.min ?? -Infinity);
      const max = typeof stateObj.attributes?.max === 'number' ? stateObj.attributes.max : (this._config.max ?? Infinity);

      const subtitle = this._config.label || this._config.subtitle || '';
      if (this._subtitleEl) {
        this._subtitleEl.textContent = subtitle;
        this._subtitleEl.style.display = subtitle ? 'block' : 'none';
      }

      if (this._createBtnEl) this._createBtnEl.style.display = 'none';
      if (this._controlsEl) this._controlsEl.style.display = 'flex';

      if (this._valuePillEl) {
        const displayVal = isNaN(current) ? stateObj.state : String(current);
        this._valuePillEl.textContent = unit ? `${displayVal} ${unit}` : displayVal;
        this._valuePillEl.style.borderColor = `${color}40`;
      }

      [this._minusBtnEl, this._plusBtnEl].forEach(btn => {
        if (!btn) return;
        btn.style.background = `${color}1F`;
        btn.style.border = `1px solid ${color}4D`;
        btn.style.color = color;
      });

      if (this._minusBtnEl) {
        this._minusBtnEl.disabled = isNaN(current) || current - step < min - 1e-6 && current <= min;
      }
      if (this._plusBtnEl) {
        this._plusBtnEl.disabled = isNaN(current) || current + step > max + 1e-6 && current >= max;
      }
    }

    this._bindInteractions();
  }

  private _bindInteractions() {
    this._cleanupBindings();
    const entityId = this._getEffectiveEntityId();
    const tapAction = this._config.tap_action || (entityId ? { action: 'more-info', entity: entityId } : { action: 'none' });
    if (this._cardEl) {
      this._unbindCardTouch = bindTouchActions(this._cardEl, {
        onTap: () => handleAction(this, this._hass, tapAction, entityId),
        onHold: this._config.hold_action
          ? () => handleAction(this, this._hass, this._config.hold_action, entityId)
          : undefined,
        onDoubleTap: this._config.double_tap_action
          ? () => handleAction(this, this._hass, this._config.double_tap_action, entityId)
          : undefined
      });
    }
  }

  private _cleanupBindings() {
    if (this._unbindCardTouch) {
      this._unbindCardTouch();
      this._unbindCardTouch = null;
    }
  }
}
