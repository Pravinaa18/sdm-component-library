# SDM UI — Reusable Component Library

A modern, dependency-free frontend component library built for the **SDM Technology Full Stack Internship**. It provides three reusable, configurable UI components — **Button**, **Card** and **Modal** — together with an interactive documentation-style showcase dashboard.

![SDM UI Banner](screenshots/desktop.png)

---

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [Folder Structure](#folder-structure)
- [Installation & Running](#installation--running)
- [Architecture](#architecture)
- [Button Component](#button-component)
- [Card Component](#card-component)
- [Modal Component](#modal-component)
- [Live Composer](#live-composer)
- [Testing Checklist](#testing-checklist)
- [Screenshots](#screenshots)
- [Deployment](#deployment)
- [License](#license)

---

## Project Overview

The goal of this project is to demonstrate how to design and build a **reusable component system** using only core web technologies. Instead of repeating markup across pages, every component is created by a JavaScript factory function that accepts a configuration object and returns a ready-to-use DOM element (or a modal controller).

All components share a single namespace: `window.SDMUI`.

| Function | Returns | Purpose |
| --- | --- | --- |
| `SDMUI.createButton(options)` | `HTMLButtonElement` | Configurable action button |
| `SDMUI.createCard(options)` | `HTMLElement` | Configurable card in 5 layouts |
| `SDMUI.createCardGrid(options)` | `HTMLElement` | Responsive CSS Grid of cards |
| `SDMUI.createModal(options)` | Modal controller object | Accessible dialog with lifecycle hooks |
| `SDMUI.confirm(options)` | `Promise<boolean>` | Promise-based confirmation dialog |
| `SDMUI.alert(options)` | `Promise<void>` | Promise-based single-button dialog |
| `SDMUI.icon(name, size)` | SVG markup string | Built-in inline icon set |

---

## Features

### Button Component
- **7 variants:** Primary, Secondary, Success, Danger, Warning, Outline, Ghost
- **3 sizes:** `sm`, `md`, `lg`
- **2 shapes:** `rounded`, `pill`
- **States:** hover, active, focus ring, disabled, loading (animated spinner + `aria-busy`)
- **Icon support:** 20 built-in SVG icons, left/right placement, icon-only buttons
- **Full-width** option and `onClick(event, button)` event handling
- **Runtime methods:** `setLoading()`, `setDisabled()`, `setLabel()`, `setVariant()`

### Card Component
- **5 layouts:** Image, Profile, Product, Information, Feature
- Optional cover image, circular avatar, icon badge, corner status badge
- Title, subtitle, description, price / rating, feature lists, tags, profile stats
- Action buttons built with `SDMUI.createButton()`
- Smooth hover elevation, rounded corners, layered box shadows
- Responsive layout through `SDMUI.createCardGrid()` (CSS Grid)
- **Runtime methods:** `update(partial)`, `setActions(actions)`

### Modal Component
- Configurable title, subtitle, body content, size (`sm`, `md`, `lg`)
- Confirm and Cancel buttons generated with `SDMUI.createButton()`
- Close button, dimmed background overlay, smooth open/close animations
- **Close on outside click** and **close on Escape key**
- Focus trap, focus restoration and body scroll locking
- Lifecycle callbacks: `onOpen`, `onClose`, `onConfirm`, `onCancel`
- `onConfirm` returning `false` keeps the modal open (ideal for form validation)
- Promise helpers: `SDMUI.confirm()` and `SDMUI.alert()`
- Mobile-responsive bottom-sheet layout

### Showcase Dashboard
- Documentation-style sidebar navigation with scroll-spy highlighting
- Hero introduction and live statistics
- Live demos for every variant, size, shape and state
- Interactive **Button Playground** with auto-generated code snippet and copy button
- Interactive **Live Composer** connecting Card + Button + Modal together
- Syntax-highlighted code snippets and API option tables
- Toast notifications and a live click-event log
- Fully responsive desktop, tablet and mobile layouts

---

## Technologies Used

- **HTML5** — semantic structure, ARIA attributes, accessible dialogs
- **CSS3** — custom properties, Flexbox, CSS Grid, transitions, keyframe animations, media queries
- **Vanilla JavaScript (ES6+)** — factory functions, modules via shared namespace, DOM APIs, Promises, IntersectionObserver
- **Inline SVG** — custom icon set and local card illustrations

> No React, Bootstrap, Tailwind CSS, jQuery, build tools or paid APIs are used.

---

## Folder Structure

```text
component-library-ui/
├── index.html                 # Interactive showcase dashboard
├── style.css                  # Design system + component styles
├── script.js                  # Showcase wiring, playgrounds, navigation
├── components/
│   ├── button.js              # Button factory + shared DOM/icon helpers
│   ├── card.js                # Card & CardGrid factories
│   └── modal.js               # Modal controller + confirm/alert helpers
├── assets/
│   └── images/                # Local SVG illustrations (no external requests)
│       ├── cover-workspace.svg
│       ├── avatar-1.svg
│       ├── avatar-2.svg
│       ├── avatar-3.svg
│       ├── product-headphones.svg
│       ├── product-watch.svg
│       └── product-keyboard.svg
├── screenshots/
│   ├── desktop.png            # Desktop showcase screenshot
│   ├── mobile.png             # Mobile responsive screenshot
│   └── modal.png              # Modal dialog screenshot
└── README.md                  # Full documentation
```

---

## Installation & Running

### Option 1 — Open directly (no server needed)
The scripts use a shared `window.SDMUI` namespace instead of ES modules, so they work directly from the filesystem:

1. Download or clone the project.
2. Open `component-library-ui/index.html` in any modern browser.

### Option 2 — Local development server (recommended)
```bash
cd component-library-ui
python3 -m http.server 8000
```
Then visit [http://localhost:8000](http://localhost:8000).

### Option 3 — Node static server
```bash
cd component-library-ui
npx serve .
```

### Using the components in your own page
Include the stylesheets and component scripts in this order:

```html
<link rel="stylesheet" href="style.css" />

<script src="components/button.js" defer></script>
<script src="components/card.js" defer></script>
<script src="components/modal.js" defer></script>
```

> `card.js` and `modal.js` rely on the shared helpers and `createButton()` defined in `button.js`, so always load `button.js` first.

---

## Architecture

Each component file is an IIFE that attaches its API to `window.SDMUI`:

- `button.js` defines `UI.el()`, `UI.escapeHTML()`, `UI.icons`, `UI.icon()` and `UI.createButton()`.
- `card.js` consumes `UI.createButton()` to render card footer actions and defines `UI.createCard()` / `UI.createCardGrid()`.
- `modal.js` consumes `UI.createButton()` to render dialog controls and manages a modal stack, focus trapping and scroll locking.
- `script.js` is **only** the showcase controller — the components themselves are independent of the demo page.

This keeps CSS classes generic (`ui-btn`, `ui-card`, `ui-modal`) and makes every component portable to any HTML page.

---

## Button Component

### Basic usage

```html
<div id="buttonDemo"></div>

<script>
  const btn = SDMUI.createButton({
    label: "Get Started",
    variant: "primary",
    size: "md",
    shape: "pill",
    icon: "arrowRight",
    iconPosition: "right",
    onClick: (event, button) => console.log("Clicked:", button.dataset.label)
  });

  document.getElementById("buttonDemo").appendChild(btn);
</script>
```

A plain string is also accepted as a shorthand:

```js
const simple = SDMUI.createButton("Save Changes");
```

### Variants

| Variant | Use case |
| --- | --- |
| `primary` | Main call to action |
| `secondary` | Neutral supporting action |
| `success` | Positive / confirm actions |
| `danger` | Destructive actions |
| `warning` | Cautionary actions |
| `outline` | Lower-emphasis bordered action |
| `ghost` | Minimal text-only action |

### Available options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Button'` | Visible text |
| `variant` | `primary \| secondary \| success \| danger \| warning \| outline \| ghost` | `'primary'` | Visual style |
| `size` | `sm \| md \| lg` | `'md'` | Height / padding / font size |
| `shape` | `rounded \| pill` | `'rounded'` | Corner style |
| `icon` | icon key, SVG string or `Node` | `null` | Inline icon |
| `iconPosition` | `left \| right` | `'left'` | Icon side |
| `iconOnly` | `boolean` | `false` | Square icon-only button |
| `disabled` | `boolean` | `false` | Disabled state |
| `loading` | `boolean` | `false` | Spinner + `aria-busy` + disabled |
| `fullWidth` | `boolean` | `false` | 100% width |
| `type` | `string` | `'button'` | Native button type |
| `ariaLabel` | `string` | `null` | Accessible name (use with `iconOnly`) |
| `className` | `string` | `null` | Extra CSS classes |
| `attrs` | `object` | `null` | Extra HTML attributes |
| `onClick` | `(event, button) => void` | `null` | Click handler |

### Runtime methods

```js
btn.setLoading(true);        // show spinner, block clicks, set aria-busy
btn.setLoading(false);       // restore label and clickability
btn.setDisabled(true);       // disable without affecting loading state
btn.setLabel("Saved!");      // update text
btn.setVariant("success");   // switch visual variant
```

### Built-in icon names

`plus`, `check`, `arrowRight`, `arrowLeft`, `download`, `trash`, `heart`, `sparkles`, `info`, `shield`, `bolt`, `layers`, `code`, `user`, `close`, `settings`, `mail`, `star`, `external`

### States example

```js
const asyncBtn = SDMUI.createButton({
  label: "Save",
  variant: "success",
  icon: "check",
  onClick: (event, btn) => {
    btn.setLoading(true);
    setTimeout(() => {
      btn.setLoading(false);
      btn.setLabel("Saved");
      btn.setVariant("outline");
    }, 1200);
  }
});
```

---

## Card Component

### Basic usage

```js
const card = SDMUI.createCard({
  type: "product",
  image: "assets/images/product-headphones.svg",
  imageAlt: "Wireless headphones",
  badge: "New",
  badgeTone: "success",
  title: "Studio Wireless Headphones",
  subtitle: "Audio Collection",
  description: "Active noise cancellation with 40-hour battery life.",
  price: "$149.00",
  oldPrice: "$199.00",
  rating: "4.9",
  actions: [
    { label: "Add to cart", variant: "primary", icon: "plus",
      onClick: () => console.log("Added to cart") },
    { label: "Details", variant: "outline" }
  ]
});

document.body.appendChild(card);
```

### Responsive card grid (CSS Grid)

```js
const grid = SDMUI.createCardGrid({
  columns: 3,
  cards: [
    { type: "image", image: "assets/images/cover-workspace.svg",
      title: "Design once", description: "A consistent visual language." },
    { type: "feature", icon: "bolt", title: "Fast", description: "Pure CSS animations." },
    { type: "information", icon: "shield", title: "Accessible", description: "Keyboard friendly." }
  ]
});
document.body.appendChild(grid);
```

`columns` accepts `1`–`4` and automatically collapses to 2 columns on tablets and 1 column on phones via media queries.

### Card types & example configurations

**Image card**
```js
SDMUI.createCard({
  type: "image",
  image: "assets/images/cover-workspace.svg",
  badge: "Featured",
  title: "Design once, ship everywhere",
  description: "Consistent UI across every screen.",
  tags: ["Design System", "Responsive"]
});
```

**Profile card**
```js
SDMUI.createCard({
  type: "profile",
  avatar: "assets/images/avatar-1.svg",
  title: "Aarav Sharma",
  subtitle: "Frontend Developer",
  description: "Crafts accessible interfaces.",
  stats: [
    { value: "42", label: "Projects" },
    { value: "3.2k", label: "Followers" }
  ],
  actions: [{ label: "Follow", variant: "primary", icon: "plus" }]
});
```

**Product card**
```js
SDMUI.createCard({
  type: "product",
  image: "assets/images/product-watch.svg",
  title: "Pulse Smart Fitness Watch",
  price: "$229.00",
  oldPrice: "$279.00",
  rating: "4.8",
  actions: [{ label: "Add to cart", variant: "success", icon: "plus" }]
});
```

**Information card**
```js
SDMUI.createCard({
  type: "information",
  icon: "shield",
  title: "Accessibility First",
  description: "Built with semantic HTML.",
  features: ["Escape key dismissal", "Focus trap", "ARIA roles"]
});
```

**Feature card**
```js
SDMUI.createCard({
  type: "feature",
  icon: "layers",
  title: "Composable",
  description: "Mix and match components freely.",
  tags: ["Reusable", "Modular"]
});
```

### Available options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `type` | `image \| profile \| product \| information \| feature` | `'information'` | Layout style |
| `image` / `imageAlt` | `string` | `null` | Cover image and alt text |
| `avatar` / `avatarAlt` | `string` | `null` | Circular avatar (profile cards) |
| `icon` | icon key | `null` | Icon badge (information / feature cards) |
| `badge` / `badgeTone` | `string` / `primary\|success\|warning\|danger\|neutral` | `null` / `'primary'` | Corner badge |
| `title` / `subtitle` / `description` | `string` | `''` | Card text |
| `price` / `oldPrice` / `rating` | `string` / `string` / `number` | `null` | Product metadata |
| `features` | `string[]` | `[]` | Checked bullet list |
| `tags` | `string[]` | `[]` | Pill tags |
| `stats` | `{value, label}[]` | `[]` | Profile statistics |
| `actions` | button config or array | `[]` | Footer action buttons |
| `footerNote` | `string` | `null` | Optional footer caption |
| `className` | `string` | `null` | Extra CSS classes |
| `onClick` | `(event, card) => void` | `null` | Whole-card click handler |

### Runtime methods

```js
card.update({ title: "New title", description: "Updated copy" });
card.setActions([{ label: "Updated action", variant: "outline" }]);
```

---

## Modal Component

### Basic usage

```js
const modal = SDMUI.createModal({
  title: "Welcome",
  subtitle: "A reusable dialog",
  content: "Press Escape or click outside to close.",
  confirmText: "Got it",
  cancelText: "Later",
  onConfirm: () => console.log("Confirmed"),
  onCancel: () => console.log("Cancelled"),
  onClose: (reason) => console.log("Closed via:", reason)
});

modal.open();
```

`content` may be a plain text string, a DOM `Node`, an array of nodes, or a **factory function** `(api) => content` that is called on every open (useful for resetting forms).

Use `contentHTML` when you intentionally want to insert trusted HTML markup.

### Promise-based helpers

```js
// Resolves true on confirm, false on cancel / Escape / outside click
const confirmed = await SDMUI.confirm({
  title: "Delete project?",
  content: "This cannot be undone.",
  confirmText: "Yes, delete",
  confirmVariant: "danger"
});

if (confirmed) deleteProject();

// Single-button informational dialog
await SDMUI.alert({
  title: "Saved",
  content: "Your changes are now live."
});
```

### Form validation (keep modal open)

Return `false` from `onConfirm` to prevent closing:

```js
UI.createModal({
  title: "Create account",
  size: "sm",
  content: () => {
    const input = SDMUI.el("input", { type: "email", placeholder: "you@example.com" });
    return SDMUI.el("div", { class: "form-field" }, [input]);
  },
  confirmText: "Submit",
  onConfirm: (api) => {
    const email = api.body.querySelector("input").value.trim();
    if (!email.includes("@")) return false; // modal stays open
    console.log("Valid email:", email);
  }
}).open();
```

### Available options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | auto-generated | Registers the modal in `SDMUI.modals` |
| `title` / `subtitle` | `string` | `'Dialog'` / `null` | Header text |
| `content` | `string \| Node \| Node[] \| Function` | `null` | Body content |
| `contentHTML` | `string` | `null` | Trusted HTML body |
| `size` | `sm \| md \| lg` | `'md'` | Dialog width |
| `confirmText` / `cancelText` | `string` | `'Confirm'` / `'Cancel'` | Footer labels |
| `confirmVariant` / `cancelVariant` | button variant | `'primary'` / `'secondary'` | Footer styles |
| `confirmIcon` | icon key | `null` | Icon in confirm button |
| `showConfirm` / `showCancel` / `showClose` | `boolean` | `true` | Toggle controls |
| `closeOnOverlay` | `boolean` | `true` | Dismiss on outside click |
| `closeOnEscape` | `boolean` | `true` | Dismiss on Escape key |
| `className` | `string` | `null` | Extra CSS classes |
| `onOpen` | `(api) => void` | `null` | Open callback |
| `onClose` | `(reason, api) => void` | `null` | Close callback (`confirm`, `cancel`, `escape`, `overlay`, `close-button`, `destroy`) |
| `onConfirm` | `(api) => false \| void` | `null` | Return `false` to keep the dialog open |
| `onCancel` | `(api) => void` | `null` | Cancel callback |

### Controller methods

| Method | Description |
| --- | --- |
| `open()` | Opens the dialog, locks scroll, traps focus |
| `close(reason)` | Closes the dialog and restores focus |
| `confirm()` / `cancel()` | Triggers confirm / cancel handlers |
| `setTitle(text)` | Updates the header title |
| `setContent(content, isHTML)` | Replaces body content |
| `isOpen()` | Returns `true` while open |
| `destroy()` | Closes and removes the dialog from the DOM |

---

## Live Composer

The **Live Composer** section on the demo page lets you choose a card type, title, description, action button variant and modal title. It instantly builds a card via `SDMUI.createCard()`, attaches a button via `SDMUI.createButton()` and wires its click handler to `SDMUI.createModal()`, while displaying the generated JavaScript code.

---

## Testing Checklist

Verified behaviour in a modern Chromium browser:

- [x] All 7 button variants render with distinct hover and active states
- [x] All 3 sizes (`sm`, `md`, `lg`) and both shapes (`rounded`, `pill`)
- [x] Disabled and loading states block clicks; `setLoading()` restores state
- [x] Icon placement (left, right, icon-only) and `onClick` event handling
- [x] Button Playground live-updates preview and generated code
- [x] All 5 card types render with images, avatars, badges, stats, features and actions
- [x] CSS Grid card layouts adapt on desktop, tablet and mobile
- [x] Card hover animation and action button callbacks
- [x] Modal open/close via Confirm, Cancel and Close (×) buttons
- [x] Escape key closes the topmost modal and restores focus
- [x] Outside (overlay) click closes the modal
- [x] Focus trap and body scroll lock while modal is open
- [x] Form modal validation keeps dialog open when `onConfirm` returns `false`
- [x] `SDMUI.confirm()` and `SDMUI.alert()` resolve their Promises
- [x] Mobile sidebar drawer opens and closes cleanly
- [x] No JavaScript console errors

---

## Screenshots

| Desktop showcase | Mobile responsive view |
| --- | --- |
| ![Desktop screenshot](screenshots/desktop.png) | ![Mobile screenshot](screenshots/mobile.png) |

| Modal dialog demo |
| --- |
| ![Modal screenshot](screenshots/modal.png) |

> To regenerate screenshots using headless Chromium:
> ```bash
> chromium --headless --disable-gpu --no-sandbox --window-size=1440,1000 \
>   --screenshot=screenshots/desktop.png http://localhost:8000/index.html
> chromium --headless --disable-gpu --no-sandbox --window-size=390,844 \
>   --screenshot=screenshots/mobile.png http://localhost:8000/index.html
> ```

---

## Deployment

The project is a static website — no build process or backend required.

- **GitHub Pages:** push the `component-library-ui/` folder and enable Pages on the `main` branch.
- **Netlify / Vercel:** drag-and-drop the folder or connect the repository with publish directory `component-library-ui`.
- **Any static host:** upload `index.html`, `style.css`, `script.js`, `components/` and `assets/`.

All images are local SVGs and all icons are inline SVG, so the site works offline and makes zero external network requests.

---

## License

MIT License — free to use, modify and share for personal, educational or commercial projects.
