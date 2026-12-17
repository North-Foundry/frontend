# Design tokens

The colour palette and every other design value live in CSS custom properties in
`packages/ui/src/styles/`. They are organised in three tiers, and each tier reads only from the one
below it.

## Tiers

| Tier | File | Name | Holds |
| --- | --- | --- | --- |
| Primitives | `primitives.css` | `--nf-<family>-<step>`, `--nf-<name>` | Raw values only |
| Semantic | `themes/<theme>.css` | shadcn-vue contract + editorial extension, no prefix | `var(--nf-*)` only |
| Component | the component's own styles | `--<component>-<role>` | `var()` of a semantic token |

`tailwind.css` bridges semantic tokens to utilities as `--color-<token>`, `--text-*` and so on.
Its only literal values are the line heights paired with the text scale.

Font families are the exception: `utilities.css` declares them as the `sans`, `mono`, `serif` and
`hand` utilities, and the bridge removes Tailwind's `font-*` family utilities so there is one way
to set a family. Utilities shared by applications are declared in `packages/ui`, never in an
application stylesheet.

## Primitives

- Colour families: `graphite` (neutrals), `navy` (low-chroma blue tints), `blue` (the accent),
  `cyan` (syntax strings only), `red` (errors only) and the single `pencil`. The XP theme adds
  `sand` (window faces), `luna` (title-bar blues), `iris` (drop-down arrow and scroll bar), `amber`
  (hover glow, a tab's hot edge and the tooltip's yellow), `ember` (the close button's red, on the
  destructive badge) and `green` (check marks and the progress bar's fill). The
  Vista theme adds `aero` (the glass tint, the pressed button's blue, the default button's glow,
  the signal and link blues), `steel` (push-button, check-box and field edges), `indigo` (the
  check mark) and `citron` (a paused progress bar), all taken from 7.css, `teal` (the spinner's
  glass ring and glint, sampled from 7.css's copy of Windows 7's busy pointer), plus `red-500` for
  a failed progress bar, and reuses graphite, blue, navy and some XP steps wherever Vista's colours
  fall within 2.5 ΔE of them. Other themes read none of these families.
- Within a family a higher step is always darker, from 50 to 950. Graphite and navy share their
  lightness at equal steps. The accent families (blue, cyan, red) run lighter than graphite at the
  same step, so choose them by contrast, not by number. Use intermediate steps such as `550`
  between two existing ones.
- A family lists only the steps in use. To use a new colour, add a step here first; no other file
  may write a hex colour that is not a primitive value. Before adding one, check the nearest
  existing step: a difference under about 2.5 ΔE in OKLab is not visible, so reuse the step.

## Semantic tokens

- Two colour schemes define exactly the same set of tokens: dark on `:root` and `.dark`, paper on
  `.paper`. Adding a token to one scheme means adding it to the other.
- Tokens that do not depend on the ground (`--radius`, `--font-family-*`, `--code-*`) are defined
  once, in the shared `:root` block.
- Names describe a role, never a colour or a mood: `--signal`, not `--blue` or `--sky`.
- Names stay out of Tailwind's theme namespaces (`--color-*`, `--font-*`, `--text-*`,
  `--shadow-*`, `--radius-*`, ...) so the bridge can map them without collisions. That is why the
  theme uses `--font-family-sans` and `--float-shadow`.
- `--tone-ink-1…5` and `--tone-signal-1…5` are ordered ramps for generative artwork, running from
  the step nearest the ground to the one in strongest contrast with it on either scheme.

## Themes

- `themes/north-foundry.css` is the default theme, on `:root`. Every other theme is active under
  `[data-theme='<name>']`, usually set on `<html>`, and defines the same token set in the same two
  schemes; each of its selectors carries the attribute so it outranks the default.
- `themes/xp.css` follows XP.css. Its chrome tokens (`--control-face*`, `--control-edge`,
  `--control-foreground`, `--control-*-glow`, `--badge-*`, `--calendar-*`, `--check-*`, `--field-*`,
  `--window-*`, `--menu-*`, `--dropdown-*`, `--scrollbar-*`, `--trackbar-*`, `--groupbox-*`,
  `--tree-*`, `--progress-*`, `--spinner-*`, `--tab-*`, `--toast-*`, `--tooltip-*`, `--switch-grip`)
  exist only in that theme and are read only by `themes/xp-chrome.css`, which reshapes components by
  `data-slot`, `data-variant` and `data-size`. The chrome is unlayered so it wins over the
  components' Tailwind utilities; it changes shapes and colours, never the control scale.
- `themes/vista.css` follows Windows Vista's Aero after 7.css, whose values the paper scheme copies:
  black glass on the dark scheme, the daylight window on paper. Its chrome tokens (`--control-*`
  faces, edges and rims, `--badge-*`, the `--menu-*` edge, separator and heading that lists share
  with menus, `--check-*`, `--radio-*`, `--switch-on`, `--field-*`, whose `--field-edges` holds four
  edge colours, `--window-*`, `--dropdown-*`, `--progress-*`, `--spinner-*`, `--tab-*`, `--tree-*`,
  `--trackbar-*`, `--scrollbar-*`, `--tooltip-*` and `--toast-*`) exist only in that theme and are
  read only by `themes/vista-chrome.css`, which works like the XP chrome and so far reshapes
  buttons, badges, check boxes, radio buttons, switches, text fields, selects, combo boxes, progress
  bars, spinners, tabs, tooltips, toasts, tree views, sliders, scroll bars and dialogs. Its window
  and menu shadows and glass blur are primitives (`--nf-shadow-*-vista` and
  `--nf-backdrop-glass`). It shares the XP control scale and uses system faces only.
- A theme built on another project credits it: its authors, link and licence open the header of
  the theme's token and chrome files, and the project, its use and its licence notice are listed
  in `packages/ui/THIRD_PARTY_NOTICES.md`. Artwork and fonts copied from it keep a `LICENSE` file
  in their folder.
- A theme's own font files live in `styles/fonts/<theme>/` with their licence and are declared in
  `styles/fonts.css`, which `tokens.css` imports first. Families any app can load from a font
  service, like North Foundry's, are loaded by the app instead.
- Storybook switches theme from the toolbar's Theme menu.

## Control scale

- Buttons, fields, drop-down triggers, labels and list rows take their height and text from the
  control scale, never from fixed utilities such as `h-9` or `text-sm`: `h-control-xs`,
  `h-control-sm`, `h-control`, `h-control-lg` (also as `size-*`), `text-control`, and
  `text-control-touch` for text fields below `md`.
- Each theme sets the scale once in its shared block (`--control-size-*`, `--control-text`,
  `--control-leading`, `--control-*-touch`), so a theme resizes every control while components keep
  their size names: `sm` is the theme's compact step, whatever its pixels.
- A new step of a theme text or spacing scale is also registered with tailwind-merge in
  `src/lib/utils.ts`; otherwise `cn` takes `text-control` for a colour and drops it.

## Components

- Components read semantic tokens, so they follow the scheme they are placed in.
- Content teleported out of its band, such as a select list or a dialog, takes the scheme of the
  element that opened it through `useScheme` in `src/lib/scheme.ts`.
- Floating layers (lists, popovers, menus) use `shadow-float`, the theme's only shadow for them.
- Canvas renderers resolve tokens at runtime with `getComputedStyle` and keep a built-in fallback,
  made of primitive values, for use without the stylesheet.
- Fixed artwork that must look the same on any ground, such as `GradientUnderlay` variants or the
  homepage hero shadow, may use primitives directly and says so in a comment.
- Storybook stories that document the palette may read primitives directly.
