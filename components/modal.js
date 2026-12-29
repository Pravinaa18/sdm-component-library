/**
 * Modal Component — accessible, reusable dialog system.
 * Depends on button.js (window.SDMUI namespace + UI.createButton).
 */
(function (global) {
  'use strict';

  const UI = (global.SDMUI = global.SDMUI || {});
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  let uid = 0;
  const registry = {};
  const stack = [];

  /**
   * Create a reusable modal controller.
   *
   * @param {Object} options
   * @param {string} [options.id] - registered in UI.modals[id]
   * @param {string} [options.title='Dialog']
   * @param {string} [options.subtitle]
   * @param {string|Node|Array<Node>|Function} [options.content] - text, Node(s), or factory(api)
   * @param {string} [options.contentHTML] - trusted HTML string for the body
   * @param {string} [options.size='md'] - sm|md|lg
   * @param {string} [options.confirmText='Confirm']
   * @param {string} [options.cancelText='Cancel']
   * @param {string} [options.confirmVariant='primary']
   * @param {string} [options.cancelVariant='secondary']
   * @param {string} [options.confirmIcon]
   * @param {boolean} [options.showConfirm=true]
   * @param {boolean} [options.showCancel=true]
   * @param {boolean} [options.showClose=true]
   * @param {boolean} [options.closeOnOverlay=true]
   * @param {boolean} [options.closeOnEscape=true]
   * @param {string} [options.className]
   * @param {Function} [options.onOpen]
   * @param {Function} [options.onClose] - (reason, api)
   * @param {Function} [options.onConfirm] - return false to keep the modal open (e.g. validation)
   * @param {Function} [options.onCancel]
   * @returns {{element:HTMLElement, open:Function, close:Function, destroy:Function, setTitle:Function, setContent:Function, isOpen:Function}}
   */
  UI.createModal = function createModal(options) {
    const cfg = Object.assign({}, options || {});
    const id = cfg.id || `ui-modal-${++uid}`;
    const titleId = `${id}-title`;
    const isOpenState = { value: false };
    let lastFocused = null;

    const root = UI.el('div', {
      class: ['ui-modal', cfg.className].filter(Boolean).join(' '),
      id,
      'aria-hidden': 'true',
      inert: true
    });

    const overlay = UI.el('div', {
      class: 'ui-modal__overlay',
      'data-ui-modal-overlay': ''
    });

    const closeIconBtn = UI.el('button', {
      class: 'ui-modal__close',
      type: 'button',
      'aria-label': 'Close modal',
      html: UI.icon('close', 20)
    });

    const titleEl = UI.el('h2', { class: 'ui-modal__title', id: titleId, text: cfg.title || 'Dialog' });
    const subtitleEl = cfg.subtitle
      ? UI.el('p', { class: 'ui-modal__subtitle', text: cfg.subtitle })
      : null;
    const headerText = UI.el('div', { class: 'ui-modal__header-text' }, [titleEl]);
    if (subtitleEl) headerText.appendChild(subtitleEl);

    const header = UI.el('header', { class: 'ui-modal__header' }, [headerText]);
    if (cfg.showClose !== false) header.appendChild(closeIconBtn);

    const body = UI.el('div', { class: 'ui-modal__body' });

    const footer = UI.el('footer', { class: 'ui-modal__footer' });
    const cancelBtn = cfg.showCancel !== false
      ? UI.createButton({
          label: cfg.cancelText || 'Cancel',
          variant: cfg.cancelVariant || 'secondary',
          onClick: () => api.cancel()
        })
      : null;
    const confirmBtn = cfg.showConfirm !== false
      ? UI.createButton({
          label: cfg.confirmText || 'Confirm',
          variant: cfg.confirmVariant || 'primary',
          icon: cfg.confirmIcon,
          onClick: () => api.confirm()
        })
      : null;
    if (cancelBtn) footer.appendChild(cancelBtn);
    if (confirmBtn) footer.appendChild(confirmBtn);
    if (!cancelBtn && !confirmBtn) footer.classList.add('is-empty');

    const dialog = UI.el('div', {
      class: `ui-modal__dialog ui-modal__dialog--${['sm', 'md', 'lg'].includes(cfg.size) ? cfg.size : 'md'}`,
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': titleId,
      tabindex: '-1'
    }, [header, body, footer]);

    root.appendChild(overlay);
    root.appendChild(dialog);
    document.body.appendChild(root);

    function renderContent() {
      body.replaceChildren();
      const content = typeof cfg.content === 'function' ? cfg.content(api) : cfg.content;
      if (cfg.contentHTML != null) body.innerHTML = cfg.contentHTML;
      else if (content instanceof Node) body.appendChild(content);
      else if (Array.isArray(content)) content.forEach((item) => {
        if (item instanceof Node) body.appendChild(item);
        else body.appendChild(document.createTextNode(String(item)));
      });
      else if (content != null) body.textContent = String(content);
    }

    function handleKeydown(event) {
      if (stack[stack.length - 1] !== api || !isOpenState.value) return;
      if (event.key === 'Escape' && cfg.closeOnEscape !== false) {
        event.preventDefault();
        api.close('escape');
        return;
      }
      if (event.key === 'Tab') {
        const focusables = Array.from(dialog.querySelectorAll(FOCUSABLE))
          .filter((node) => node.offsetParent !== null);
        if (!focusables.length) {
          event.preventDefault();
          dialog.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    function handleOverlayClick(event) {
      if (event.target === overlay && cfg.closeOnOverlay !== false) {
        api.close('overlay');
      }
    }

    function handleCloseButtonClick() {
      api.close('close-button');
    }

    const api = {
      element: root,
      dialog,
      body,
      open() {
        if (isOpenState.value) return api;
        lastFocused = document.activeElement;
        if (typeof cfg.content === 'function' || cfg.contentHTML != null) renderContent();
        root.classList.add('is-open');
        root.setAttribute('aria-hidden', 'false');
        root.inert = false;
        document.body.classList.add('ui-scroll-lock');
        isOpenState.value = true;
        stack.push(api);
        document.addEventListener('keydown', handleKeydown);
        overlay.addEventListener('click', handleOverlayClick);
        closeIconBtn.addEventListener('click', handleCloseButtonClick);
        requestAnimationFrame(() => {
          const initial = dialog.querySelector(FOCUSABLE) || dialog;
          initial.focus({ preventScroll: true });
        });
        if (typeof cfg.onOpen === 'function') cfg.onOpen(api);
        return api;
      },
      close(reason) {
        if (!isOpenState.value) return api;
        const idx = stack.indexOf(api);
        if (idx !== -1) stack.splice(idx, 1);
        isOpenState.value = false;
        root.classList.remove('is-open');
        root.setAttribute('aria-hidden', 'true');
        root.inert = true;
        document.removeEventListener('keydown', handleKeydown);
        overlay.removeEventListener('click', handleOverlayClick);
        closeIconBtn.removeEventListener('click', handleCloseButtonClick);
        if (!stack.length) document.body.classList.remove('ui-scroll-lock');
        if (lastFocused && typeof lastFocused.focus === 'function') {
          lastFocused.focus({ preventScroll: true });
        }
        if (typeof cfg.onClose === 'function') cfg.onClose(reason || 'programmatic', api);
        return api;
      },
      confirm() {
        const result = typeof cfg.onConfirm === 'function' ? cfg.onConfirm(api) : true;
        if (result !== false) api.close('confirm');
        return api;
      },
      cancel() {
        if (typeof cfg.onCancel === 'function') cfg.onCancel(api);
        api.close('cancel');
        return api;
      },
      setTitle(title) {
        titleEl.textContent = title || '';
        return api;
      },
      setContent(content, isHTML) {
        if (isHTML) body.innerHTML = content == null ? '' : String(content);
        else if (content instanceof Node) body.replaceChildren(content);
        else body.textContent = content == null ? '' : String(content);
        return api;
      },
      isOpen() {
        return isOpenState.value;
      },
      destroy() {
        api.close('destroy');
        root.remove();
        delete registry[id];
      }
    };

    renderContent();
    registry[id] = api;
    UI.modals = registry;
    return api;
  };

  /**
   * Promise-based confirmation dialog. Resolves true on confirm, false otherwise.
   */
  UI.confirm = function confirm(options) {
    const cfg = Object.assign({}, options || {});
    return new Promise((resolve) => {
      let settled = false;
      const finish = (value) => {
        if (settled) return;
        settled = true;
        modal.destroy();
        resolve(value);
      };
      const modal = UI.createModal(Object.assign({}, cfg, {
        confirmText: cfg.confirmText || 'Yes, confirm',
        cancelText: cfg.cancelText || 'Cancel',
        confirmVariant: cfg.confirmVariant || 'danger',
        onConfirm: (api) => {
          if (typeof cfg.onConfirm === 'function') {
            const result = cfg.onConfirm(api);
            if (result === false) return false;
          }
          finish(true);
          return false;
        },
        onClose: (reason, api) => {
          if (typeof cfg.onClose === 'function') cfg.onClose(reason, api);
          finish(false);
        }
      }));
      modal.open();
    });
  };

  /**
   * Promise-based alert dialog with a single OK button.
   */
  UI.alert = function alert(options) {
    const cfg = typeof options === 'string' ? { content: options } : Object.assign({}, options || {});
    return new Promise((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        modal.destroy();
        resolve();
      };
      const modal = UI.createModal(Object.assign({}, cfg, {
        showCancel: false,
        confirmText: cfg.confirmText || 'Got it',
        confirmVariant: cfg.confirmVariant || 'primary',
        onConfirm: () => { finish(); return false; },
        onClose: () => finish()
      }));
      modal.open();
    });
  };
})(window);
