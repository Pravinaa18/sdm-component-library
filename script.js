/**
 * Showcase Dashboard Controller
 * Wires the reusable Button, Card and Modal components into the documentation page.
 */
(function () {
  'use strict';

  const UI = window.SDMUI;
  const $ = (id) => document.getElementById(id);
  const mount = (id, node) => { const target = $(id); if (target) target.replaceChildren(node); };
  const codeSnippets = {};

  /* ------------------------------------------------------------------ *
   * Utilities: icons, toasts, event log, syntax-highlighted code blocks
   * ------------------------------------------------------------------ */

  function fillStaticIcons(root) {
    (root || document).querySelectorAll('[data-icon]').forEach((slot) => {
      slot.innerHTML = UI.icon(slot.dataset.icon, Number(slot.dataset.size) || 18);
    });
  }

  function toast(message) {
    const region = $('toastRegion');
    const item = UI.el('div', {
      class: 'ui-toast',
      role: 'status',
      html: UI.icon('check', 17) + `<span>${UI.escapeHTML(message)}</span>`
    });
    region.appendChild(item);
    requestAnimationFrame(() => item.classList.add('is-visible'));
    setTimeout(() => {
      item.classList.remove('is-visible');
      setTimeout(() => item.remove(), 260);
    }, 3200);
  }

  function logEvent(message) {
    const list = $('buttonEventList');
    if (!list) return;
    if (list.children.length === 1 && list.firstElementChild.textContent.includes('Click a demo button')) {
      list.replaceChildren();
    }
    const time = new Date().toLocaleTimeString([], { hour12: false });
    list.insertAdjacentElement('afterbegin', UI.el('li', { text: `[${time}] ${message}` }));
    while (list.children.length > 8) list.lastElementChild.remove();
  }

  const TOKEN_RE = /(\/\/[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(const|let|var|new|return|function|await|async|true|false|null|if|else)\b|\b(UI\.[A-Za-z_$][\w$]*)\b/g;

  function highlight(code) {
    let out = '';
    let last = 0;
    let match;
    TOKEN_RE.lastIndex = 0;
    while ((match = TOKEN_RE.exec(code)) !== null) {
      out += UI.escapeHTML(code.slice(last, match.index));
      const cls = match[1] ? 'tok-com' : match[2] ? 'tok-str' : match[3] ? 'tok-key' : 'tok-fn';
      out += `<span class="${cls}">${UI.escapeHTML(match[0])}</span>`;
      last = TOKEN_RE.lastIndex;
    }
    return out + UI.escapeHTML(code.slice(last));
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      const area = UI.el('textarea', { style: { position: 'fixed', opacity: '0' } });
      area.value = text;
      document.body.appendChild(area);
      area.select();
      try { document.execCommand('copy'); resolve(); }
      catch (err) { reject(err); }
      area.remove();
    });
  }

  function setSnippet(key, code) {
    codeSnippets[key] = code.trim();
    const block = document.querySelector(`[data-code="${key}"]`);
    if (!block) return;
    const previous = block.querySelector('.code-copy');
    const bar = UI.el('div', { class: 'code-block__bar' }, [
      UI.el('span', { text: 'JavaScript usage' })
    ]);
    const copyBtn = UI.el('button', {
      class: 'code-copy',
      type: 'button',
      html: UI.icon('code', 13) + '<span>Copy</span>'
    });
    copyBtn.addEventListener('click', () => {
      copyText(codeSnippets[key]).then(() => {
        toast('Code snippet copied to clipboard');
      }).catch(() => toast('Copy failed — select the code manually'));
    });
    bar.appendChild(copyBtn);
    const pre = UI.el('pre', {}, [UI.el('code', { html: highlight(codeSnippets[key]) })]);
    block.replaceChildren(bar, pre);
    if (previous) previous.remove();
  }

  /* ------------------------------------------------------------------ *
   * Overview Section
   * ------------------------------------------------------------------ */

  function renderOverview() {
    mount('heroActions', UI.el('div', { class: 'hero__actions' }, [
      UI.createButton({
        label: 'Explore Components', icon: 'arrowRight', iconPosition: 'right',
        onClick: () => document.getElementById('buttons').scrollIntoView()
      }),
      UI.createButton({
        label: 'Launch Demo Modal', variant: 'outline',
        onClick: () => openBasicModal('hero')
      }),
      UI.createButton({
        label: 'README', variant: 'ghost', icon: 'code',
        onClick: () => window.open('README.md', '_blank', 'noopener')
      })
    ]));

    const overviewCards = UI.createCardGrid({
      columns: 3,
      cards: [
        {
          type: 'information', icon: 'bolt', title: 'Button Component',
          description: 'Seven semantic variants, three sizes, rounded or pill shapes, icons, loading spinners and click handlers.',
          tags: ['7 variants', '3 sizes', 'Accessible'],
          actions: [{ label: 'Explore', icon: 'arrowRight', iconPosition: 'right', variant: 'outline',
            onClick: () => document.getElementById('buttons').scrollIntoView() }]
        },
        {
          type: 'information', icon: 'layers', title: 'Card Component',
          description: 'One reusable factory for image, profile, product, information and feature cards in a responsive CSS Grid.',
          tags: ['5 layouts', 'CSS Grid', 'Hover lift'],
          actions: [{ label: 'Explore', icon: 'arrowRight', iconPosition: 'right', variant: 'outline',
            onClick: () => document.getElementById('cards').scrollIntoView() }]
        },
        {
          type: 'information', icon: 'external', title: 'Modal Component',
          description: 'Animated dialogs with overlay, Escape and outside-click dismissal, focus trap and Promise helpers.',
          tags: ['Focus trap', 'Escape key', 'Promise API'],
          actions: [{ label: 'Explore', icon: 'arrowRight', iconPosition: 'right', variant: 'outline',
            onClick: () => document.getElementById('modals').scrollIntoView() }]
        }
      ]
    });
    mount('overviewCards', overviewCards);

    setSnippet('overview', `// Every component lives on the window.SDMUI namespace
const button = SDMUI.createButton({
  label: "Get Started",
  variant: "primary",
  icon: "arrowRight",
  iconPosition: "right",
  onClick: (event, btn) => console.log("Clicked!", btn)
});

const grid = SDMUI.createCardGrid({
  columns: 3,
  cards: [{ type: "feature", title: "Reusable", description: "Configure once, use anywhere." }]
});

const modal = SDMUI.createModal({ title: "Welcome", content: "Built with Vanilla JS." });
modal.open();`);
  }

  /* ------------------------------------------------------------------ *
   * Button Section
   * ------------------------------------------------------------------ */

  function renderButtons() {
    const variantIcons = {
      primary: 'sparkles', secondary: 'settings', success: 'check',
      danger: 'trash', warning: 'bolt', outline: 'download', ghost: 'heart'
    };
    const variantRow = UI.el('div', { class: 'demo-row' });
    UI.ButtonVariants.forEach((variant) => {
      variantRow.appendChild(UI.createButton({
        label: variant.charAt(0).toUpperCase() + variant.slice(1),
        variant,
        icon: variantIcons[variant],
        onClick: (event, btn) => logEvent(`variant="${variant}" · label="${btn.dataset.label}"`)
      }));
    });
    mount('buttonVariants', variantRow);

    const sizeRow = UI.el('div', { class: 'demo-row' });
    [['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large']].forEach(([size, label]) => {
      sizeRow.appendChild(UI.createButton({
        label, size, icon: 'bolt',
        onClick: () => logEvent(`size="${size}" clicked`)
      }));
    });
    mount('buttonSizes', sizeRow);

    const shapeRow = UI.el('div', { class: 'demo-row' });
    shapeRow.appendChild(UI.el('span', { class: 'demo-label', text: 'Rounded' }));
    ['primary', 'success', 'outline'].forEach((variant) => {
      shapeRow.appendChild(UI.createButton({ label: 'Rounded', variant, shape: 'rounded',
        onClick: () => logEvent('shape="rounded" clicked') }));
    });
    shapeRow.appendChild(UI.el('span', { class: 'demo-label', text: 'Pill' }));
    ['primary', 'success', 'outline'].forEach((variant) => {
      shapeRow.appendChild(UI.createButton({ label: 'Pill', variant, shape: 'pill',
        onClick: () => logEvent('shape="pill" clicked') }));
    });
    mount('buttonShapes', shapeRow);

    const statesRow = UI.el('div', { class: 'demo-row' });
    statesRow.appendChild(UI.el('span', { class: 'demo-label', text: 'Disabled & Loading states' }));
    statesRow.appendChild(UI.createButton({ label: 'Disabled', variant: 'secondary', disabled: true }));
    statesRow.appendChild(UI.createButton({ label: 'Loading...', variant: 'primary', loading: true }));
    const asyncBtn = UI.createButton({
      label: 'Simulate async action', variant: 'success', icon: 'check',
      onClick: (event, btn) => {
        btn.setLoading(true);
        logEvent('async action started · loading=true');
        setTimeout(() => {
          btn.setLoading(false);
          logEvent('async action finished · loading=false');
          toast('Async action completed');
        }, 1400);
      }
    });
    statesRow.appendChild(asyncBtn);
    const toggleDisabled = UI.createButton({
      label: 'Toggle disabled', variant: 'warning',
      onClick: (event, btn) => {
        const next = btn.dataset.disabled !== 'true';
        btn.setDisabled(next);
        btn.setLabel(next ? 'Disabled (click to enable)' : 'Toggle disabled');
        logEvent(`setDisabled(${next})`);
      }
    });
    statesRow.appendChild(toggleDisabled);
    mount('buttonStates', statesRow);

    const iconRow = UI.el('div', { class: 'demo-row' });
    iconRow.appendChild(UI.el('span', { class: 'demo-label', text: 'Icon positions & icon-only buttons' }));
    iconRow.appendChild(UI.createButton({ label: 'Download report', icon: 'download', variant: 'primary',
      onClick: () => logEvent('icon="download" (left) clicked') }));
    iconRow.appendChild(UI.createButton({ label: 'Continue', icon: 'arrowRight', iconPosition: 'right', variant: 'outline',
      onClick: () => logEvent('icon="arrowRight" (right) clicked') }));
    ['plus', 'heart', 'settings', 'trash'].forEach((icon, index) => {
      iconRow.appendChild(UI.createButton({
        icon, iconOnly: true, ariaLabel: `Icon action: ${icon}`,
        variant: ['primary', 'danger', 'secondary', 'warning'][index], shape: 'pill',
        onClick: () => logEvent(`iconOnly="${icon}" clicked`)
      }));
    });
    mount('buttonIcons', iconRow);

    const fullRow = UI.el('div', { class: 'demo-row' });
    const fullWrap = UI.el('div', { style: { width: '300px', maxWidth: '100%' } });
    fullWrap.appendChild(UI.createButton({ label: 'Full Width Button', icon: 'bolt', variant: 'primary', fullWidth: true,
      onClick: () => logEvent('fullWidth button clicked') }));
    fullRow.appendChild(fullWrap);
    mount('buttonFullWidth', fullRow);

    initButtonPlayground();
  }

  function playgroundConfig() {
    return {
      label: $('pgLabel').value || 'Button',
      variant: $('pgVariant').value,
      size: $('pgSize').value,
      shape: $('pgShape').value,
      icon: $('pgIcon').value || null,
      disabled: $('pgDisabled').checked,
      loading: $('pgLoading').checked
    };
  }

  function renderPlaygroundButton() {
    const cfg = playgroundConfig();
    const button = UI.createButton(Object.assign({}, cfg, {
      onClick: (event, btn) => {
        logEvent(`playground: "${btn.dataset.label}" (${cfg.variant}) clicked`);
        toast(`Playground button clicked: ${btn.dataset.label}`);
      }
    }));
    mount('playgroundButton', button);

    const lines = ['const button = SDMUI.createButton({'];
    Object.keys(cfg).forEach((key) => {
      const value = cfg[key];
      if (value === null || value === false || value === '') return;
      lines.push(`  ${key}: ${typeof value === 'string' ? `"${value}"` : value},`);
    });
    lines.push('  onClick: (event, btn) => console.log(btn.dataset.label)');
    lines.push('});');
    lines.push('document.body.appendChild(button);');
    setSnippet('playgroundButton', lines.join('\n'));
  }

  function initButtonPlayground() {
    ['pgVariant', 'pgSize', 'pgShape', 'pgIcon', 'pgDisabled', 'pgLoading', 'pgLabel']
      .forEach((id) => $(id).addEventListener('input', renderPlaygroundButton));
    renderPlaygroundButton();
  }

  /* ------------------------------------------------------------------ *
   * Card Section
   * ------------------------------------------------------------------ */

  function renderCards() {
    const img = (name) => `assets/images/${name}.svg`;

    mount('mediaCards', UI.createCardGrid({
      columns: 3,
      cards: [
        {
          type: 'image', image: img('cover-workspace'), imageAlt: 'Developer workspace illustration',
          badge: 'Featured', badgeTone: 'primary',
          title: 'Design once, ship everywhere',
          description: 'A consistent visual language across every screen, built on reusable HTML, CSS and JavaScript primitives.',
          tags: ['Design System', 'Responsive'],
          actions: [
            { label: 'Learn more', variant: 'primary', icon: 'arrowRight', iconPosition: 'right',
              onClick: () => openBasicModal('image-card') },
            { label: 'Save', variant: 'ghost', icon: 'heart',
              onClick: () => toast('Saved to your collection') }
          ]
        },
        {
          type: 'product', image: img('product-headphones'), imageAlt: 'Studio wireless headphones',
          badge: 'New', badgeTone: 'success',
          title: 'Studio Wireless Headphones',
          subtitle: 'Audio Collection',
          description: 'Active noise cancellation with 40-hour battery life and plush memory-foam ear cups.',
          price: '$149.00', oldPrice: '$199.00', rating: '4.9',
          actions: [
            { label: 'Add to cart', variant: 'primary', icon: 'plus',
              onClick: () => toast('Studio Headphones added to cart') },
            { label: 'Details', variant: 'outline',
              onClick: () => openBasicModal('product-card') }
          ]
        },
        {
          type: 'product', image: img('product-watch'), imageAlt: 'Smart fitness watch',
          badge: 'Best Seller', badgeTone: 'warning',
          title: 'Pulse Smart Fitness Watch',
          subtitle: 'Wearables',
          description: 'Track heart rate, sleep and workouts with a bright always-on AMOLED display.',
          price: '$229.00', oldPrice: '$279.00', rating: '4.8',
          actions: [
            { label: 'Add to cart', variant: 'success', icon: 'plus',
              onClick: () => toast('Pulse Watch added to cart') },
            { label: 'Details', variant: 'outline',
              onClick: () => openBasicModal('product-card') }
          ]
        }
      ]
    }));

    const profiles = [
      {
        avatar: img('avatar-1'), avatarAlt: 'Aarav Sharma',
        title: 'Aarav Sharma', subtitle: 'Frontend Developer',
        description: 'Crafts accessible interfaces and reusable component systems.',
        stats: [{ value: '42', label: 'Projects' }, { value: '3.2k', label: 'Followers' }, { value: '98%', label: 'Rating' }],
        tags: ['HTML5', 'CSS3', 'JavaScript'],
        actions: [
          { label: 'Follow', variant: 'primary', icon: 'plus',
            onClick: (event, btn) => {
              const following = btn.dataset.following === 'true';
              btn.dataset.following = String(!following);
              btn.setVariant(following ? 'primary' : 'success');
              btn.setLabel(following ? 'Follow' : 'Following');
              toast(following ? 'Unfollowed Aarav' : 'Following Aarav');
            } },
          { label: 'Message', variant: 'outline', icon: 'mail',
            onClick: () => openBasicModal('profile-card') }
        ]
      },
      {
        avatar: img('avatar-2'), avatarAlt: 'Priya Nair',
        title: 'Priya Nair', subtitle: 'UI/UX Designer',
        description: 'Turns complex workflows into simple, delightful product experiences.',
        stats: [{ value: '68', label: 'Designs' }, { value: '5.1k', label: 'Followers' }, { value: '99%', label: 'Rating' }],
        tags: ['Figma', 'Design Systems', 'Prototyping'],
        actions: [
          { label: 'Follow', variant: 'primary', icon: 'plus',
            onClick: (event, btn) => {
              const following = btn.dataset.following === 'true';
              btn.dataset.following = String(!following);
              btn.setVariant(following ? 'primary' : 'success');
              btn.setLabel(following ? 'Follow' : 'Following');
              toast(following ? 'Unfollowed Priya' : 'Following Priya');
            } },
          { label: 'Message', variant: 'outline', icon: 'mail',
            onClick: () => openBasicModal('profile-card') }
        ]
      },
      {
        avatar: img('avatar-3'), avatarAlt: 'Rohan Verma',
        title: 'Rohan Verma', subtitle: 'Full Stack Engineer',
        description: 'Builds scalable APIs and clean frontends with a focus on performance.',
        stats: [{ value: '31', label: 'Projects' }, { value: '1.8k', label: 'Followers' }, { value: '97%', label: 'Rating' }],
        tags: ['Node.js', 'SQL', 'Vite'],
        actions: [
          { label: 'Follow', variant: 'primary', icon: 'plus',
            onClick: (event, btn) => {
              const following = btn.dataset.following === 'true';
              btn.dataset.following = String(!following);
              btn.setVariant(following ? 'primary' : 'success');
              btn.setLabel(following ? 'Follow' : 'Following');
              toast(following ? 'Unfollowed Rohan' : 'Following Rohan');
            } },
          { label: 'Message', variant: 'outline', icon: 'mail',
            onClick: () => openBasicModal('profile-card') }
        ]
      }
    ].map((profile) => Object.assign({ type: 'profile' }, profile));

    mount('profileCards', UI.createCardGrid({ columns: 3, cards: profiles }));

    mount('infoCards', UI.createCardGrid({
      columns: 2,
      cards: [
        {
          type: 'information', icon: 'shield', badge: 'Secure', badgeTone: 'success',
          title: 'Accessibility First',
          description: 'Keyboard navigation, ARIA roles, focus restoration and visible focus rings come standard.',
          features: ['Escape key dismissal', 'Focus trap inside dialogs', 'Semantic HTML elements'],
          actions: [{ label: 'Read details', variant: 'outline',
            onClick: () => openBasicModal('information-card') }]
        },
        {
          type: 'information', icon: 'code',
          title: 'Zero Dependencies',
          description: 'Plain HTML5, CSS3 and Vanilla JavaScript. Drop the three component files into any project.',
          features: ['No build step required', 'Works from file:// or any static host', 'Tiny footprint'],
          actions: [{ label: 'View API', variant: 'outline',
            onClick: () => document.getElementById('composer').scrollIntoView() }]
        },
        {
          type: 'feature', icon: 'bolt',
          title: 'Lightning Fast',
          description: 'Direct DOM APIs and CSS transitions keep interactions smooth on every device.',
          tags: ['CSS Flexbox', 'CSS Grid', 'Transitions'],
          actions: [{ label: 'Try playground', variant: 'primary', icon: 'arrowRight', iconPosition: 'right',
            onClick: () => document.getElementById('buttons').scrollIntoView() }]
        },
        {
          type: 'feature', icon: 'layers',
          title: 'Composable by Design',
          description: 'Buttons power card footers and modal actions, so every component shares one consistent API.',
          tags: ['Configurable', 'Reusable', 'Modular'],
          actions: [{ label: 'Open composer', variant: 'primary', icon: 'arrowRight', iconPosition: 'right',
            onClick: () => document.getElementById('composer').scrollIntoView() }]
        }
      ]
    }));

    setSnippet('cards', `const card = SDMUI.createCard({
  type: "product",
  image: "assets/images/product-headphones.svg",
  badge: "New",
  badgeTone: "success",
  title: "Studio Wireless Headphones",
  subtitle: "Audio Collection",
  description: "Active noise cancellation and 40-hour battery.",
  price: "$149.00",
  oldPrice: "$199.00",
  rating: "4.9",
  actions: [
    { label: "Add to cart", variant: "primary", icon: "plus",
      onClick: () => console.log("Added!") },
    { label: "Details", variant: "outline" }
  ]
});

const grid = SDMUI.createCardGrid({ columns: 3, cards: [card] });
document.body.appendChild(grid);`);
  }

  /* ------------------------------------------------------------------ *
   * Modal Section
   * ------------------------------------------------------------------ */

  function openBasicModal(source) {
    const modal = UI.createModal({
      title: 'Welcome to the Modal Component',
      subtitle: `Launched from ${source}`,
      size: 'md',
      contentHTML: `<p>This dialog is built with reusable JavaScript. Try pressing <strong>Escape</strong>, clicking the dimmed overlay outside the dialog, or using the close button. Focus stays trapped inside while it is open.</p>
        <p>Confirm triggers the <code>onConfirm</code> callback, while Cancel triggers <code>onCancel</code>.</p>`,
      confirmText: 'Confirm',
      cancelText: 'Cancel',
      onConfirm: () => toast('Modal confirmed'),
      onCancel: () => toast('Modal cancelled'),
      onClose: (reason) => logEvent(`modal closed via "${reason}"`)
    });
    modal.open();
    return modal;
  }

  function openConfirmModal() {
    UI.confirm({
      title: 'Delete this project?',
      subtitle: 'This action cannot be undone',
      contentHTML: `<div class="modal-callout">${UI.icon('info', 20)}<span>All demo data associated with this item will be permanently removed.</span></div>`,
      confirmText: 'Yes, delete',
      cancelText: 'Keep it',
      confirmVariant: 'danger',
      onClose: (reason) => logEvent(`confirm() dialog closed via "${reason}"`)
    }).then((confirmed) => {
      toast(confirmed ? 'Confirmed: item deleted' : 'Cancelled: item kept');
      logEvent(`UI.confirm() resolved: ${confirmed}`);
    });
  }

  function openFormModal() {
    let errorEl;
    let nameInput;
    let emailInput;

    UI.createModal({
      title: 'Create an account',
      subtitle: 'Validation with onConfirm returning false',
      size: 'sm',
      content: () => {
        const form = UI.el('div', { class: 'form-grid' });
        nameInput = UI.el('input', { type: 'text', id: 'modalName', placeholder: 'Ada Lovelace' });
        emailInput = UI.el('input', { type: 'email', id: 'modalEmail', placeholder: 'ada@example.com' });
        errorEl = UI.el('p', { class: 'form-error' });
        form.appendChild(UI.el('div', { class: 'form-field' }, [UI.el('label', { for: 'modalName', text: 'Full name' }), nameInput]));
        form.appendChild(UI.el('div', { class: 'form-field' }, [UI.el('label', { for: 'modalEmail', text: 'Email address' }), emailInput]));
        form.appendChild(errorEl);
        return form;
      },
      confirmText: 'Create account',
      confirmIcon: 'check',
      onConfirm: () => {
        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          errorEl.textContent = 'Please enter a name and a valid email address.';
          (!name ? nameInput : emailInput).focus();
          return false; // keep the modal open
        }
        toast(`Account created for ${name}`);
        logEvent(`form submitted: ${name} <${email}>`);
      }
    }).open();
  }

  function openLargeModal() {
    const grid = UI.el('div', { class: 'ui-card-grid', style: { '--ui-grid-columns': '2' } }, [
      UI.createCard({ type: 'feature', icon: 'bolt', title: 'Fast', description: 'CSS-driven animations with GPU-friendly transforms.' }),
      UI.createCard({ type: 'feature', icon: 'shield', title: 'Accessible', description: 'ARIA dialog semantics and focus management built in.' })
    ]);
    UI.createModal({
      title: 'Large modal with nested components',
      subtitle: 'Dialogs can host any DOM content — including other components',
      size: 'lg',
      content: grid,
      confirmText: 'Looks great',
      cancelText: 'Close',
      confirmVariant: 'success',
      onConfirm: () => toast('Nested components rendered successfully')
    }).open();
  }

  function renderModals() {
    const triggers = UI.el('div', { class: 'demo-row' }, [
      UI.createButton({ label: 'Basic Modal', icon: 'external', variant: 'primary',
        onClick: () => openBasicModal('button demo') }),
      UI.createButton({ label: 'Confirm Dialog', icon: 'trash', variant: 'danger',
        onClick: openConfirmModal }),
      UI.createButton({ label: 'Form + Validation', icon: 'user', variant: 'success',
        onClick: openFormModal }),
      UI.createButton({ label: 'Large Modal', icon: 'layers', variant: 'secondary',
        onClick: openLargeModal }),
      UI.createButton({ label: 'Alert Helper', icon: 'info', variant: 'warning',
        onClick: () => UI.alert({
          title: 'UI.alert() helper',
          content: 'A single-button Promise dialog. It resolves when you click Got it, press Escape or click outside.',
          confirmText: 'Got it'
        }).then(() => toast('Alert dismissed')) })
    ]);
    mount('modalTriggers', triggers);

    setSnippet('modals', `// Reusable dialog with lifecycle callbacks
const modal = SDMUI.createModal({
  title: "Delete item?",
  subtitle: "This cannot be undone",
  content: "Are you sure you want to continue?",
  confirmText: "Yes, delete",
  cancelText: "Keep it",
  confirmVariant: "danger",
  closeOnOverlay: true,
  closeOnEscape: true,
  onConfirm: () => console.log("Confirmed"),
  onCancel: () => console.log("Cancelled")
});
modal.open();

// Promise-based confirm helper
const confirmed = await SDMUI.confirm({
  title: "Are you sure?",
  content: "This uses a Promise-based API."
});
console.log(confirmed); // true or false`);
  }

  /* ------------------------------------------------------------------ *
   * Live Composer
   * ------------------------------------------------------------------ */

  function composerConfig() {
    return {
      type: $('cpType').value,
      title: $('cpTitle').value || 'Untitled Card',
      description: $('cpDescription').value || 'A reusable card component.',
      actionVariant: $('cpAction').value,
      modalTitle: $('cpModalTitle').value || 'Component Details'
    };
  }

  function renderComposer() {
    const cfg = composerConfig();
    const imageByType = {
      image: 'cover-workspace',
      product: 'product-headphones',
      profile: 'avatar-1'
    };
    const cardCfg = {
      type: cfg.type,
      title: cfg.title,
      description: cfg.description,
      icon: cfg.type === 'information' || cfg.type === 'feature' ? 'sparkles' : null,
      image: imageByType[cfg.type] ? `assets/images/${imageByType[cfg.type]}.svg` : null,
      avatar: cfg.type === 'profile' ? 'assets/images/avatar-1.svg' : null,
      badge: 'Live',
      badgeTone: 'primary',
      subtitle: cfg.type === 'profile' ? 'Demo Member' : cfg.type === 'product' ? 'Demo Product' : null,
      price: cfg.type === 'product' ? '$99.00' : null,
      rating: cfg.type === 'product' ? '4.9' : null,
      stats: cfg.type === 'profile'
        ? [{ value: '12', label: 'Projects' }, { value: '840', label: 'Followers' }]
        : null,
      actions: [{
        label: 'Open Modal',
        variant: cfg.actionVariant,
        icon: 'external',
        onClick: () => UI.createModal({
          title: cfg.modalTitle,
          subtitle: `From "${cfg.title}"`,
          content: cfg.description,
          confirmText: 'Done',
          showCancel: false,
          onConfirm: () => toast('Composed modal confirmed')
        }).open()
      }]
    };

    mount('composerPreview', UI.createCard(cardCfg));

    const snippet = [
      'const card = SDMUI.createCard({',
      `  type: "${cfg.type}",`,
      `  title: "${cfg.title}",`,
      `  description: "${cfg.description}",`,
      cardCfg.image ? `  image: "${cardCfg.image}",` : null,
      cardCfg.avatar ? `  avatar: "${cardCfg.avatar}",` : null,
      cardCfg.icon ? `  icon: "${cardCfg.icon}",` : null,
      '  actions: [{',
      `    label: "Open Modal", variant: "${cfg.actionVariant}", icon: "external",`,
      '    onClick: () => SDMUI.createModal({',
      `      title: "${cfg.modalTitle}",`,
      `      content: "${cfg.description}",`,
      '      confirmText: "Done",',
      '      showCancel: false',
      '    }).open()',
      '  }]',
      '});',
      'document.body.appendChild(card);'
    ].filter(Boolean).join('\n');

    setSnippet('composer', snippet);
  }

  function initComposer() {
    ['cpType', 'cpTitle', 'cpDescription', 'cpAction', 'cpModalTitle']
      .forEach((id) => $(id).addEventListener('input', renderComposer));
    renderComposer();
  }

  /* ------------------------------------------------------------------ *
   * Navigation: mobile drawer + scroll spy
   * ------------------------------------------------------------------ */

  function initNavigation() {
    const sidebar = $('sidebar');
    const backdrop = $('sidebarBackdrop');
    const toggle = $('menuToggle');

    function setMenu(open) {
      sidebar.classList.toggle('is-open', open);
      backdrop.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('ui-scroll-lock', open);
    }

    toggle.addEventListener('click', () => setMenu(!sidebar.classList.contains('is-open')));
    $('sidebarClose').addEventListener('click', () => setMenu(false));
    backdrop.addEventListener('click', () => setMenu(false));
    sidebar.querySelectorAll('.sidebar__link').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && sidebar.classList.contains('is-open')) setMenu(false);
    });

    const sections = Array.from(document.querySelectorAll('.doc-section'));
    const links = Array.from(sidebar.querySelectorAll('.sidebar__link'));

    function updateActiveSection() {
      const threshold = 260;
      let current = sections[0];
      sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= threshold) current = section;
      });
      const href = `#${current.id}`;
      links.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === href));
      const active = links.find((link) => link.getAttribute('href') === href);
      $('currentSection').textContent = active ? active.textContent.trim() : 'Overview';
    }

    window.addEventListener('scroll', updateActiveSection, { passive: true });
    updateActiveSection();
  }

  /* ------------------------------------------------------------------ *
   * Bootstrap
   * ------------------------------------------------------------------ */

  fillStaticIcons();
  renderOverview();
  renderButtons();
  renderCards();
  renderModals();
  initComposer();
  initNavigation();
})();
