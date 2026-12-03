# Contributing

Thanks for helping. Bug fixes, small features and documentation are all welcome.

## How changes get in

1. Fork the repository and create a branch from `main`.
2. Make your change, and run the checks below.
3. Open a pull request against `main`. Say what it changes and why, and how you tested it. Screenshots help for anything visible.

`main` only takes changes through pull requests, and a pull request needs one approving review before it is merged. If the change is large, open an issue first, so we can agree on the approach before you spend time on it.

## Checks before a pull request

```bash
npx tsc --noEmit
npx eslint .
npx next build          # must pass without a reachable database
```

For anything that touches the database, use the local Docker database (`npm run db:up`), never a shared or production one.

## Rules of the codebase

[AGENTS.md](AGENTS.md) is the contributor guide, for people and AI coding agents alike: where things live, the gotchas, and the style. The short version:

* Person-specific values belong in `site.config.ts`. Never hard-code a name, link or colour in a component.
* Server code that shows a setting the admin can change reads it with `await getSite()` and `await getFeatures()`, not `siteConfig` and `features`.
* Keep sample content clearly fictional.
* English only. In prose, avoid em dashes and en dashes; use commas, colons or full stops.
* The private MCP server only writes drafts. Never add a tool that publishes, deletes or changes a live post.

## Security

Please do not open a public issue for a vulnerability. See [SECURITY.md](SECURITY.md) for how to report one.

## Licence

By contributing, you agree that your code is released under the [MIT licence](LICENSE), and any sample content under CC0, as described in the README.
