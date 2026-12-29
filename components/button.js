/**
 * Button Component + Shared DOM / Icon helpers
 * Exposes window.SDMUI (namespace shared by all components).
 */
(function (global) {
  'use strict';

  const UI = (global.SDMUI = global.SDMUI || {});

  /* ------------------------------------------------------------------ *
   * Shared helpers
   * ------------------------------------------------------------------ */

  /** Escape untrusted text before inserting into innerHTML. */
  UI.escapeHTML = function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  };

  /**
   * Tiny DOM builder.
   * @param {string} tag
   * @param {Object} [attrs] - attributes, class, dataset, text, html, style, on*
   * @param {Array<Node|string>} [children]
   * @returns {HTMLElement}
   */
  UI.el = function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach((key) => {
        const value = attrs[key];
        if (value == null || value === false) return;
        if (key === 'class') node.className = value;
        else if (key === 'text') node.textContent = value;
        else if (key === 'html') node.innerHTML = value;
        else if (key === 'dataset') Object.assign(node.dataset, value);
        else if (key === 'style' && typeof value === 'object') Object.assign(node.style, value);
        else if (key.startsWith('on') && typeof value === 'function') {
          node.addEventListener(key.slice(2).toLowerCase(), value);
        } else if (value === true) node.setAttribute(key, '');
        else node.setAttribute(key, value);
      });
    }
    (children || []).forEach((child) => {
      if (child == null || child === false) return;
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
    return node;
  };

  /** Built-in SVG icon set (no external icon font / paid API). */
  UI.icons = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    arrowRight: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5m6 6-6-6 6-6"/>',
    download: '<path d="M12 3v12m-4-4 4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
    trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m3 0-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/>',
    sparkles: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    bolt: '<path d="M13 2 3 14h8l-1 8 10-12h-8l1-8z"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 17l9 5 9-5"/>',
    code: '<path d="m8 8-4 4 4 4m8-8 4 4-4 4m-3-10-2 12"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2 2-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21h-2.8v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-2-2 .1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3v-2.8h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 2-2 .1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3h2.8v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 2 2-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21v2.8h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    star: '<path d="m12 2 3.1 6.3 7 1-5 4.9 1.2 6.9L12 17.8 5.7 21.1 6.9 14.2l-5-4.9 7-1L12 2z"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M20 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4"/>'
  };

  /**
   * Render an icon as an inline SVG string.
   * @param {string} name - key in UI.icons, or raw '<svg ...>' markup
   * @param {number} [size=18]
   */
  UI.icon = function icon(name, size) {
    if (!name) return '';
    const px = size || 18;
    const paths = UI.icons[name];
    if (paths) {
      return `<svg class="ui-icon" width="${px}" height="${px}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;
    }
    if (typeof name === 'string' && name.trim().startsWith('<svg')) return name;
    return '';
  };

  /* ------------------------------------------------------------------ *
   * Button Component
   * ------------------------------------------------------------------ */

  UI.ButtonVariants = ['primary', 'secondary', 'success', 'danger', 'warning', 'outline', 'ghost'];
  UI.ButtonSizes = ['sm', 'md', 'lg'];
  UI.ButtonShapes = ['rounded', 'pill'];

  /**
   * Create a reusable button element.
   *
   * @param {string|Object} options - label string or configuration object
   * @param {string}  [options.label='Button']
   * @param {string}  [options.variant='primary'] - primary|secondary|success|danger|warning|outline|ghost
   * @param {string}  [options.size='md'] - sm|md|lg
   * @param {string}  [options.shape='rounded'] - rounded|pill
   * @param {string}  [options.icon] - icon name from UI.icons or raw SVG string
   * @param {string}  [options.iconPosition='left'] - left|right
   * @param {boolean} [options.iconOnly=false]
   * @param {boolean} [options.disabled=false]
   * @param {boolean} [options.loading=false]
   * @param {boolean} [options.fullWidth=false]
   * @param {string}  [options.type='button']
   * @param {string}  [options.ariaLabel]
   * @param {string}  [options.className]
   * @param {Object}  [options.attrs] - extra attributes (id, title, data-* etc.)
   * @param {Function} [options.onClick] - receives (event, button)
   * @returns {HTMLButtonElement} with .setLoading(), .setDisabled(), .setLabel(), .setVariant()
   */
  UI.createButton = function createButton(options) {
    const cfg = typeof options === 'string' ? { label: options } : Object.assign({}, options || {});
    const variant = UI.ButtonVariants.includes(cfg.variant) ? cfg.variant : 'primary';
    const size = UI.ButtonSizes.includes(cfg.size) ? cfg.size : 'md';
    const shape = UI.ButtonShapes.includes(cfg.shape) ? cfg.shape : 'rounded';
    const label = cfg.label == null ? 'Button' : String(cfg.label);
    const iconPosition = cfg.iconPosition === 'right' ? 'right' : 'left';
    const iconHTML = cfg.icon instanceof Node
      ? null
      : UI.icon(cfg.icon, size === 'sm' ? 15 : size === 'lg' ? 20 : 17);

    const classes = [
      'ui-btn',
      `ui-btn--${variant}`,
      `ui-btn--${size}`,
      `ui-btn--${shape}`,
      cfg.fullWidth && 'ui-btn--block',
      cfg.iconOnly && 'ui-btn--icon-only',
      cfg.className
    ].filter(Boolean).join(' ');

    const button = UI.el('button', Object.assign({
      class: classes,
      type: cfg.type || 'button',
      'aria-label': cfg.ariaLabel || (cfg.iconOnly ? label : null),
      'aria-busy': cfg.loading ? 'true' : null,
      disabled: cfg.disabled || cfg.loading ? true : null
    }, cfg.attrs || {}));

    button.appendChild(UI.el('span', { class: 'ui-btn__spinner', 'aria-hidden': 'true' }));

    if (cfg.icon instanceof Node) {
      button.appendChild(UI.el('span', { class: `ui-btn__icon ui-btn__icon--${iconPosition}`, 'aria-hidden': 'true' }, [cfg.icon]));
    } else if (iconHTML) {
      button.appendChild(UI.el('span', {
        class: `ui-btn__icon ui-btn__icon--${iconPosition}`,
        'aria-hidden': 'true',
        html: iconHTML
      }));
    }

    if (!cfg.iconOnly) {
      button.appendChild(UI.el('span', { class: 'ui-btn__label', text: label }));
    }

    button.dataset.label = label;

    if (typeof cfg.onClick === 'function') {
      button.addEventListener('click', (event) => cfg.onClick(event, button));
    }

    /** Toggle the loading state without losing the original label. */
    button.setLoading = function setLoading(loading) {
      const isLoading = Boolean(loading);
      button.classList.toggle('is-loading', isLoading);
      button.setAttribute('aria-busy', String(isLoading));
      button.disabled = isLoading || button.dataset.disabled === 'true';
      return button;
    };

    /** Toggle the disabled state (independent of loading). */
    button.setDisabled = function setDisabled(disabled) {
      const isDisabled = Boolean(disabled);
      button.dataset.disabled = String(isDisabled);
      button.disabled = isDisabled || button.classList.contains('is-loading');
      return button;
    };

    button.setLabel = function setLabel(newLabel) {
      button.dataset.label = String(newLabel);
      const labelEl = button.querySelector('.ui-btn__label');
      if (labelEl) labelEl.textContent = newLabel;
      if (cfg.iconOnly) button.setAttribute('aria-label', newLabel);
      return button;
    };

    button.setVariant = function setVariant(newVariant) {
      if (!UI.ButtonVariants.includes(newVariant)) return button;
      UI.ButtonVariants.forEach((v) => button.classList.remove(`ui-btn--${v}`));
      button.classList.add(`ui-btn--${newVariant}`);
      return button;
    };

    if (cfg.disabled) button.setDisabled(true);
    if (cfg.loading) button.setLoading(true);

    return button;
  };
})(window);
