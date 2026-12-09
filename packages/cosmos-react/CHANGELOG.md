# Changelog

All notable changes to `@cosmos-ds/react` are documented here. This project follows [Semantic Versioning](https://semver.org/).

## 1.1.0

First public release.

- 70+ components across atoms, molecules, organisms, enterprise, interaction and AI categories.
- Light and dark themes driven by CSS variables in `styles.css`.
- ESM and CommonJS builds with TypeScript declarations, plus a deep import for every component (for example `@cosmos-ds/react/button`).
- `CosmicAIIcon` is now part of the package (`@cosmos-ds/react/CosmicAIIcon`).
- Declared `motion`, `next-themes` and `react-hook-form` as dependencies; they were imported but missing before.
- Components now forward `ref` on React 18 as well as 19. Previously `ref` was silently dropped on React 18 for most components (for example `Input`, `Card`, `Checkbox`), which broke integrations such as react-hook-form's `register()`.
- Fixed duplicate type exports and several type errors so declaration files build cleanly.
