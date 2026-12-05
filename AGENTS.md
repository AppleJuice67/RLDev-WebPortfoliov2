# Project notes

This is a React 19, Vite, and Tailwind CSS v4 portfolio. Use the Node.js and pnpm versions configured in `.mise.toml`.

## Project structure

- `src/main.tsx` mounts the app and imports the global stylesheet.
- `src/App.tsx` contains the portfolio sections and interactions.
- `src/index.css` contains global styles and Tailwind CSS imports.
- `public/` contains static images, sprites, and the resume.
- `vite.config.ts` configures React, Tailwind CSS, and the `@` alias.

## Common commands

- `pnpm dev` starts the development server.
- `pnpm build` creates the production build.
- `pnpm exec tsc --noEmit` checks TypeScript.
- `pnpm format` formats the project with oxfmt.

Keep the existing design, keyboard interactions, and reduced-motion behavior intact when changing the UI.
