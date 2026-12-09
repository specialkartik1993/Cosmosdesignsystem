# Cosmos Design System

An open-source React design system with 70+ accessible, themeable components, light and dark themes, motion primitives, enterprise components (data grid, file upload, rich text editor, date range picker) and AI-native building blocks (chat, prompt, response, copilot, widgets). Built with React, Tailwind CSS v4 and Radix UI.

- **Use it in your project:** install [`@cosmos-ds/react`](packages/cosmos-react/README.md).
- **Browse the docs site:** this repository is also the documentation and showcase app.

## Quick start

```bash
npm install @cosmos-ds/react
```

See the [package README](packages/cosmos-react/README.md) for Tailwind setup and usage.

## Develop this repository

```bash
pnpm install
pnpm dev            # documentation site
pnpm test           # unit tests
pnpm lib:build      # build the @cosmos-ds/react package
```

The components live in `src/app/components/ui/`. Every file in that folder becomes an entry point of the published package. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## License

[MIT](LICENSE). Some components are adapted from shadcn/ui (MIT); see [ATTRIBUTIONS.md](ATTRIBUTIONS.md).
