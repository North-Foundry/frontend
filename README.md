# @north-foundry/frontend

Turborepo monorepo for the North Foundry frontend.

## Structure

```
.
├── apps/        # runnable applications
├── packages/    # shared libraries and configuration
└── turbo.json   # task pipeline
```

## Requirements

- Node.js 24 LTS or newer
- Yarn Berry 4 (`corepack enable`; the version is pinned in the `packageManager` field)

## Commands

```bash
yarn install     # install every dependency in the workspace
yarn dev         # start the dev task in every app
yarn build       # build apps and packages in dependency order
yarn lint        # lint every workspace
yarn check-types # type check every workspace
yarn test        # test every workspace
yarn storybook   # Storybook on http://localhost:6006
```

Publish the website to [staging.northfoundry.eu](https://staging.northfoundry.eu) with
`yarn workspace @north-foundry/website deploy:staging`, which builds it and uploads `apps/website/dist`
with Wrangler (`apps/website/wrangler.jsonc`).

Root commands delegate to Turborepo, which runs the matching script only in workspaces that define it.

## Releasing the UI package

`packages/ui` is published to npm as `@north-foundry/ui`. Raise its `version`, commit, then push a tag
with the same number:

```bash
git tag ui-v0.1.0
git push origin ui-v0.1.0
```

`.github/workflows/publish-ui.yml` then runs every check, builds the package and publishes it. A
version cannot be published twice.

## Adding a workspace

Create a folder in `apps/` or `packages/` with its own `package.json` and add the scripts it needs
(`build`, `dev`, `lint`, `test`, `check-types`). Turborepo picks it up automatically.

## Credits

The Windows XP and Vista themes of `packages/ui` are built on
[XP.css](https://github.com/botoxparty/XP.css) by Adam Hammad, itself an extension of
[98.css](https://github.com/jdan/98.css) by Jordan Scales, and on
[7.css](https://github.com/khang-nd/7.css) by Khang Nguyen Duy, all MIT licensed. Their notices
are in [`packages/ui/THIRD_PARTY_NOTICES.md`](packages/ui/THIRD_PARTY_NOTICES.md).

## Repository conventions

`packages/ui` holds the shared UI (`@north-foundry/ui`) and `apps/storybook` is its workshop.

Agent-facing rules live in `AGENTS.md` and under `.agents/docs/`. Commit messages follow
Conventional Commits and are validated by `.githooks/commit-msg`; enable the hook once per clone with
`git config core.hooksPath .githooks`.
