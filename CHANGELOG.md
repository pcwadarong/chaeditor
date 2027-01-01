# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.5.0] - 2027-01-02

Includes the changes of 0.4.0, which was tagged but not published to npm.

### Added

- `svg` data block: one hand-drawn `<svg>` under a `title:` or a `note:`, with the
  colors and text sizes of the other blocks. Only allowed tags and attributes are
  kept. An `svg` fence without either header stays code, as before.

### Changed

- The default focus ring is the primary color instead of a pale blue that was hard
  to see on white. A host that sets only `primary` gets a ring in that color, and
  `focusRing` still overrides it.
- `className` and the other class props of `Button`, `Input`, `Textarea`, `Modal`,
  `Popover`, and `Tooltip` replace the default Panda class for the same property
  instead of sitting next to it. A Panda class you pass now always applies;
  before, it depended on the stylesheet order. Classes of other libraries are
  passed through as they were.
- The `triggerClassName` that toolbar render props receive no longer removes the
  border and inline padding. It had no visible effect on the built-in triggers.

### Fixed

- Closed headings stay bold, and toolbar buttons, popover options, and the editor
  textarea keep their padding, when an app loads its own Panda CSS after
  `chaeditor/styles.css`. Elements had two classes for one property, so the
  later stylesheet decided which one applied.
- An open spoiler stays readable after the pointer leaves it. Its text was
  transparent again unless the host's CSS happened to fix the order.
- In the image modal, the selected image has its highlight border, and the
  dropzone highlights all four sides while a file is dragged over it.
- Disabled buttons, inputs, and textareas are faded and show the `not-allowed`
  cursor where it applies. The classes were on the elements, but the package CSS
  did not have their rules.
- Buttons, inputs, textareas, and popover triggers show the focus ring of the theme
  instead of the browser's, and the primary button changes color on hover. Their
  rules were missing from the package CSS too.

## [0.4.0] - 2027-01-02

### Added

- `branch` data block: numbered questions whose answers give a result or lead to
  the next question. Paths that join again or go back still need Mermaid.
- Toolbar **Data block** button (`data-block` preset key) that lists every block
  with the question it answers and inserts an example. Hosts can change its
  labels or replace it with `dataBlockPopover`.
- `chaeditor/renderer`: `MarkdownRenderer` without the editor, for published
  pages and server rendering.
- `chaeditor/renderer-client`: the interactive parts of a rendered document, for
  hosts that hydrate only those.
- `renderers` also accepts `image`, `linkPreview`, `mermaid`, and `spoiler`.

### Changed

- Code fences tagged `branch` used to render as code and now render as a data
  block.
- Mermaid diagrams use the data block style: soft fills without outlines, a bold
  first line with the text after `<br>` as its description, and tinted
  decisions. The card and the "Mermaid" label around them are gone.
- A flowchart too wide for its container changes direction when that makes it
  narrower. Anything that still does not fit scrolls instead of shrinking until
  it is unreadable.

### Fixed

- Mermaid flowcharts and sequence, state, class, and ER diagrams follow dark
  mode. Lines and messages used to be dark on dark. Other kinds keep their light
  colors and get a light panel in dark mode.
- Korean labels in Mermaid flowcharts break between words.
- An image used twice in a document, once inside a toggle or align block, opens
  at its own place in the viewer instead of at the first copy.
- `imageViewerLabels` also applies to images and arrows inside a gallery.
- Toolbar popovers stay inside the viewport. A long one scrolls or opens above
  its button instead of being cut off at the bottom.

## [0.3.0] - 2026-12-23

### Added

- `<Embed>` syntax for CodePen, Figma, and Behance. Only ids are stored; the
  renderer builds the iframe URL on each provider's fixed domain and adds a
  link to the original page under the frame.
- Toolbar **Embed** modal (`site-embed` preset key) that turns a pasted
  CodePen, Figma, Behance, or YouTube URL into embed markdown. YouTube URLs are
  saved as `<Video provider="youtube">`.
- Data blocks: fenced `sequence`, `steps`, `flow`, `compare`, `bars`, `trend`,
  `share`, and `stats` blocks render as diagrams and charts in both the renderer
  and the editor preview. The body is plain text, one item per line. If any line
  is wrong, the source stays visible with the line number and reason.
  `color: green` picks one of the toolbar colors for a block, and the theme
  color applies without it.
- Chart options: `layout: column` and `layout: stacked` for `bars`,
  `series: A, B` for several numbers per line in `bars` and `trend`, and
  `layout: bar` for `share`. Charts that color each part use a fixed set of
  colors checked for red-green color blindness.
- `chaeditor/core` exports for model-written documents:
  `DATA_BLOCK_SYNTAX_GUIDE` (syntax to paste into a prompt),
  `validateDataBlocks` (lists broken blocks with document line numbers), and
  `parseDataBlock`.
- `[text](#md-mark:)` key sentence highlight that follows the theme, with a
  **Key sentence** option in the toolbar's background color popover.
- `numberedHeadings` prop on `MarkdownRenderer` and `MarkdownEditor` that puts a
  number badge before each `h2`. Headings inside toggles are not numbered.
- `figmaEmbedHost` renderer adapter for Figma's required `embed-host`
  parameter (default `chaeditor`).

### Changed

- Code fences tagged `sequence`, `steps`, `flow`, `compare`, `bars`, `trend`,
  `share`, or `stats` used to render as code and now render as data blocks.
- Table body rows alternate between two background tints.

### Fixed

- Toolbar inserts of block syntax (Video, Embed, Attachment, block Math,
  gallery, align, toggle, table, code block) now go on their own lines.
  Inserted in the middle of a line, the syntax used to join the surrounding
  text and render as plain text.

## [0.2.0] - 2026-12-01

### Fixed

- Packaging hardening so the package installs cleanly for consumers and keeps
  its styles through production bundlers (#5):
  - Removed `postinstall: husky`, which broke `npm`/Yarn installs; the git hook
    setup now runs from `prepare` (not run for registry-installed dependencies).
  - `sideEffects` now lists the real CSS entrypoints, so bundlers no longer
    tree-shake `chaeditor/styles.css` away.
  - Host-preset templates import primitives from `chaeditor/panda-primitives`.
  - `exports` resolve ESM type declarations (`.d.mts`) and CJS declarations
    (`.d.ts`) separately, fixing the FalseCJS "masquerading" warning.
- Sanitized URLs on paths that bypass react-markdown's `urlTransform` (#7):
  custom `<Attachment>` / `<Video>` embeds, gallery images, link-preview
  responses, and attachment download paths now reject unsafe schemes and path
  traversal.

### Changed

- Dropped the unreachable, duplicated `styled-system/styles.css` from the
  published `files` list.

### Added

- `MarkdownEditor` accepts `layout`, `viewMode`, `editorHeader`, and `textareaRef`
  so a host can build a full-page writing screen. Defaults keep the existing
  card layout with both panes.
- CI now runs lint, typecheck, format check, and a Storybook build in addition
  to tests and the package build.
- Community health files: bug report issue template, issue template config,
  `SECURITY.md`, and `CODE_OF_CONDUCT.md`.

## Released versions

Releases `0.1.0` through `0.1.4` predate this changelog. See the
[GitHub releases](https://github.com/pcwadarong/chaeditor/releases) and
[commit history](https://github.com/pcwadarong/chaeditor/commits/main) for
their details.

[Unreleased]: https://github.com/pcwadarong/chaeditor/compare/v0.5.0...HEAD
[0.5.0]: https://github.com/pcwadarong/chaeditor/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/pcwadarong/chaeditor/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/pcwadarong/chaeditor/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/pcwadarong/chaeditor/compare/v0.1.4...v0.2.0
