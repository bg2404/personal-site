# furiouslad23.com

Personal site and blog — a single-page React app: résumé sections on the
landing page and a blog at `/blog`, including posts that carry interactive
figures.

Built with Vite, TypeScript, React, Tailwind and shadcn/ui.

```sh
npm i
npm run dev        # dev server on :8080
npm run build      # production build
npm test           # vitest
npm run lint
npx tsc --noEmit -p tsconfig.app.json
```

## Content

Résumé content (experience, projects, skills, achievements) lives in
[`src/data/resume.ts`](src/data/resume.ts). Posts live in
[`src/data/blog-posts.ts`](src/data/blog-posts.ts) — there is no CMS and no
markdown pipeline; a post is an object whose `content` is an array of blocks.

[`BlogContent.tsx`](src/components/blog/BlogContent.tsx) renders those blocks.
Each string in the array is one block:

| Block | Renders as |
| --- | --- |
| `## Heading` | section heading |
| `### Heading` | sub-heading |
| `> text` | pull quote |
| `\| a \| b \|` | table (first row is the header; `\|---\|` separators are dropped) |
| `:::figure-name` | a registered interactive figure |
| anything else | paragraph |

Inline: `**bold**`, `*italic*`, `` `code` `` and `[links](/path)`. Internal
links go through the router; external ones open in a new tab.

Figures are registered in the `FIGURES` and `QUANTUM_FIGURES` maps in
[`TicTacToeFigures.tsx`](src/components/blog/TicTacToeFigures.tsx) and
[`QuantumFigures.tsx`](src/components/blog/QuantumFigures.tsx), keyed by the
name used after `:::`. An unknown name renders nothing rather than throwing.

The Quantum article lives in
[`quantum-post.ts`](src/data/quantum-post.ts), imported into the main post list.
Its [study directory](study/quantum/README.md) contains independent C++ and
TypeScript exact solvers, deterministic experiments, and transition validation.
The article's rules snapshot is pinned to game commit
`d3efc1679f769e0528cfd2083653f69b50f0c033`; changing the game does not silently
change the article. After changing study files, regenerate its public downloads:

```sh
python3 study/quantum/package.py
```

Links under `/research/` use normal file navigation instead of the SPA router.
Link the playground as `/tic-tac-toe`, never with a domain: it opens in a new
tab on whichever domain the reader is on.

## The tic-tac-toe playground

[`TicTacToeLab.tsx`](src/components/blog/TicTacToeLab.tsx) is a playground over
a complete solution of the vanishing-mark tic-tac-toe variant from
[bg2404/infinite-tic-tac-toe](https://github.com/bg2404/infinite-tic-tac-toe).
Every legal move is labelled with its exact value — a forced win in *n* plies,
a forced loss, or an infinite game. It is embedded in the solving-infinite
post as the `:::ttt-lab` figure; there is no standalone route for it.

It solves the game at runtime rather than loading a precomputed table, so it
cannot drift from the write-up.
[`ttt-solver.ts`](src/components/blog/ttt-solver.ts) is a port of the study's
retrograde-analysis solver;
[`ttt-engine.ts`](src/components/blog/ttt-engine.ts) holds the rules, and every
board diagram in the post is replayed through it from a move list rather than
drawn by hand.

[`src/test/ttt-solver.test.ts`](src/test/ttt-solver.test.ts) pins the port to
the numbers the post quotes — the census of the state space, the 13-ply forced
win, all nine opening verdicts, the 8-ply draw cycle. If the solver ever
disagrees with the write-up, those fail.

Two things to know before changing the playground:

- Positions are built by playing moves, not by placing marks freely. The
  solver only knows positions reachable from an empty board, so free placement
  would produce states with no defined value.
- Moves must be resolved against the latest state inside the state updater.
  Two clicks landing in one React batch would otherwise both resolve against
  the pre-click board and append an occupied square, silently corrupting the
  position. `isLegalMove` guards that boundary.

## Deployment

Deployed on Vercel; pushing to `main` ships. [`vercel.json`](vercel.json) holds
the SPA fallback and the rewrites that proxy `/tic-tac-toe` and `/unramble` to
their own Vercel projects — each path is served from a different repository, so
changing one means changing both ends.

The same deployment is served on `bhaskergoel.com` and `furiouslad23.com`; both
are production domains of the Vercel project. Links are root-relative and
[`CanonicalLink`](src/components/CanonicalLink.tsx) sets the canonical tag from
the page's own address, so no page names either domain.

This project was scaffolded with Lovable, and `lovable-tagger` still runs in
development builds (see [`vite.config.ts`](vite.config.ts)).
