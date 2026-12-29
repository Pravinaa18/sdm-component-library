/**
 * Card Component — configurable image, profile, product, information & feature cards.
 * Depends on button.js (window.SDMUI namespace + UI.createButton).
 */
(function (global) {
  'use strict';

  const UI = (global.SDMUI = global.SDMUI || {});

  UI.CardTypes = ['image', 'profile', 'product', 'information', 'feature'];

  /**
   * Create a reusable card element.
   *
   * @param {Object} options
   * @param {string} [options.type='information'] - image|profile|product|information|feature
   * @param {string} [options.image] - image URL for the card cover
   * @param {string} [options.imageAlt='']
   * @param {string} [options.avatar] - circular avatar URL (profile card)
   * @param {string} [options.avatarAlt='']
   * @param {string} [options.icon] - icon key from UI.icons (information / feature card)
   * @param {string} [options.badge] - optional corner/badge text
   * @param {string} [options.badgeTone='primary'] - primary|success|warning|danger|neutral
   * @param {string} [options.title]
   * @param {string} [options.subtitle] - small line under title (role, category, ...)
   * @param {string} [options.description]
   * @param {string} [options.price] - product price
   * @param {string} [options.oldPrice] - struck-through original price
   * @param {number|string} [options.rating] - product rating (0-5)
   * @param {Array<string>} [options.features] - bullet list items
   * @param {Array<string>} [options.tags] - pill tags
   * @param {Array<{value:string,label:string}>} [options.stats] - profile stats
   * @param {Array<Object|string>|Object|string} [options.actions] - button configs or labels
   * @param {string} [options.footerNote]
   * @param {string} [options.className]
   * @param {Function} [options.onClick]
   * @returns {HTMLElement} with .update(partial) and .setActions(actions)
   */
  UI.createCard = function createCard(options) {
    const cfg = Object.assign({}, options || {});
    const type = UI.CardTypes.includes(cfg.type) ? cfg.type : 'information';

    const card = UI.el('article', {
      class: ['ui-card', `ui-card--${type}`, cfg.className].filter(Boolean).join(' '),
      tabindex: typeof cfg.onClick === 'function' ? 0 : null
    });

    if (cfg.badge) {
      card.appendChild(UI.el('span', {
        class: `ui-card__badge ui-card__badge--${cfg.badgeTone || 'primary'}`
      }, [cfg.badge]));
    }

    /* Cover image (image / product cards) */
    if (cfg.image) {
      const media = UI.el('div', { class: 'ui-card__media' });
      const img = UI.el('img', {
        src: cfg.image,
        alt: cfg.imageAlt || cfg.title || '',
        loading: 'lazy'
      });
      media.appendChild(img);
      card.appendChild(media);
    }

    const body = UI.el('div', { class: 'ui-card__body' });

    /* Circular avatar (profile cards) */
    if (cfg.avatar) {
      body.appendChild(UI.el('img', {
        class: 'ui-card__avatar',
        src: cfg.avatar,
        alt: cfg.avatarAlt || cfg.title || 'Profile avatar',
        loading: 'lazy'
      }));
    }

    /* Icon badge (information / feature cards) */
    const heading = UI.el('div', { class: 'ui-card__heading' });
    if (cfg.icon) {
      heading.appendChild(UI.el('span', {
        class: 'ui-card__icon',
        'aria-hidden': 'true',
        html: UI.icon(cfg.icon, 22)
      }));
    }
    const headingText = UI.el('div', { class: 'ui-card__heading-text' });
    const titleEl = UI.el('h3', { class: 'ui-card__title', text: cfg.title || '' });
    const subtitleEl = cfg.subtitle
      ? UI.el('p', { class: 'ui-card__subtitle', text: cfg.subtitle })
      : null;
    headingText.appendChild(titleEl);
    if (subtitleEl) headingText.appendChild(subtitleEl);
    heading.appendChild(headingText);
    body.appendChild(heading);

    if (cfg.description) {
      body.appendChild(UI.el('p', { class: 'ui-card__description', text: cfg.description }));
    }

    /* Price + rating row (product cards) */
    if (cfg.price || cfg.rating != null) {
      const meta = UI.el('div', { class: 'ui-card__meta' });
      if (cfg.price) {
        const priceGroup = UI.el('div', { class: 'ui-card__price-group' });
        priceGroup.appendChild(UI.el('span', { class: 'ui-card__price', text: cfg.price }));
        if (cfg.oldPrice) {
          priceGroup.appendChild(UI.el('span', { class: 'ui-card__old-price', text: cfg.oldPrice }));
        }
        meta.appendChild(priceGroup);
      }
      if (cfg.rating != null) {
        meta.appendChild(UI.el('span', {
          class: 'ui-card__rating',
          html: UI.icon('star', 15) + `<span>${UI.escapeHTML(cfg.rating)}</span>`
        }));
      }
      body.appendChild(meta);
    }

    /* Feature bullet list */
    if (Array.isArray(cfg.features) && cfg.features.length) {
      const list = UI.el('ul', { class: 'ui-card__features' });
      cfg.features.forEach((item) => {
        list.appendChild(UI.el('li', { html: UI.icon('check', 15) + `<span>${UI.escapeHTML(item)}</span>` }));
      });
      body.appendChild(list);
    }

    /* Profile stats */
    if (Array.isArray(cfg.stats) && cfg.stats.length) {
      const statsRow = UI.el('div', { class: 'ui-card__stats' });
      cfg.stats.forEach((stat) => {
        statsRow.appendChild(UI.el('div', { class: 'ui-card__stat' }, [
          UI.el('strong', { text: stat.value }),
          UI.el('span', { text: stat.label })
        ]));
      });
      body.appendChild(statsRow);
    }

    /* Tags */
    if (Array.isArray(cfg.tags) && cfg.tags.length) {
      const tagsRow = UI.el('div', { class: 'ui-card__tags' });
      cfg.tags.forEach((tag) => tagsRow.appendChild(UI.el('span', { class: 'ui-card__tag', text: tag })));
      body.appendChild(tagsRow);
    }

    card.appendChild(body);

    /* Footer with action buttons */
    const footer = UI.el('div', { class: 'ui-card__footer' });
    const note = cfg.footerNote
      ? UI.el('span', { class: 'ui-card__footer-note', text: cfg.footerNote })
      : null;
    if (note) footer.appendChild(note);
    const actionsGroup = UI.el('div', { class: 'ui-card__actions' });
    footer.appendChild(actionsGroup);
    card.appendChild(footer);

    /** Render / re-render the action buttons. */
    card.setActions = function setActions(actions) {
      actionsGroup.replaceChildren();
      let list = [];
      if (Array.isArray(actions)) list = actions;
      else if (actions) list = [actions];
      if (!list.length) {
        footer.classList.add('is-empty');
        return card;
      }
      footer.classList.remove('is-empty');
      list.forEach((action) => {
        const buttonCfg = typeof action === 'string' ? { label: action } : action;
        actionsGroup.appendChild(UI.createButton(
          Object.assign({ size: 'sm' }, buttonCfg)
        ));
      });
      return card;
    };

    /** Update simple text fields after creation. */
    card.update = function update(partial) {
      if (!partial) return card;
      if ('title' in partial) titleEl.textContent = partial.title || '';
      if ('description' in partial) {
        const existing = card.querySelector('.ui-card__description');
        if (existing) existing.textContent = partial.description || '';
        else if (partial.description) {
          heading.insertAdjacentElement('afterend', UI.el('p', {
            class: 'ui-card__description',
            text: partial.description
          }));
        }
      }
      if ('subtitle' in partial && subtitleEl) subtitleEl.textContent = partial.subtitle || '';
      if ('actions' in partial) card.setActions(partial.actions);
      return card;
    };

    card.setActions(cfg.actions);

    if (typeof cfg.onClick === 'function') {
      card.addEventListener('click', (event) => {
        if (event.target.closest('button, a')) return;
        cfg.onClick(event, card);
      });
      card.addEventListener('keydown', (event) => {
        if ((event.key === 'Enter' || event.key === ' ') && !event.target.closest('button, a')) {
          event.preventDefault();
          cfg.onClick(event, card);
        }
      });
    }

    return card;
  };

  /**
   * Create a responsive CSS Grid container populated with cards.
   * @param {Object} options
   * @param {Array<Object>} options.cards - configs passed to UI.createCard
   * @param {number} [options.columns=3] - desktop column count
   * @param {string} [options.className]
   * @returns {HTMLElement}
   */
  UI.createCardGrid = function createCardGrid(options) {
    const cfg = Object.assign({ columns: 3, cards: [] }, options || {});
    const grid = UI.el('div', {
      class: ['ui-card-grid', cfg.className].filter(Boolean).join(' '),
      style: { '--ui-grid-columns': String(Math.max(1, Math.min(4, cfg.columns))) }
    });
    cfg.cards.forEach((cardConfig) => grid.appendChild(UI.createCard(cardConfig)));
    return grid;
  };
})(window);
