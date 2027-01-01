# Origin, the Deplo extension for hosting providers

Sells ready Apps and resource packages to your customers, driven by your billing system. For hosting
providers who run one [Deplo](https://deplo.build) for all their customers.

**You don't install it by hand.** It comes inside every Deplo installed for hosting, which installs it,
updates it and is the only one that accepts it. Every other Deplo runs without it.

- [Sell apps to your customers](https://deplo.build/docs/hosting-providers/sell-apps)
- [Billing API](https://deplo.build/docs/api-reference/billing-api)

## Work on it

```sh
bun install
bun run dev        # the pages, with the sample answers of dev.json
bun run test
bun run typecheck
```

It is built with [`@deplocloud/sdk`](https://github.com/DeploCloud/sdk).

| Folder       | What is in it                                                    |
| ------------ | ---------------------------------------------------------------- |
| `src/api`    | The API a billing system calls                                   |
| `src/engine` | What creates, changes, moves and closes a service                |
| `src/staff`  | What the pages of the staff read and write                       |
| `src/pages`  | The pages                                                        |
| `locales`    | The six languages: a message is written in all of them at once   |
| `panel.json` | What this extension expects of Deplo; Deplo's own tests check it |

## Release it

1. Give `manifest.json` and `package.json` the same higher version, and push it to `main`.
2. Push the tag `v<version>`. The workflow publishes `hosting.tgz`, not signed.
3. In [`DeploCloud/deplo`](https://github.com/DeploCloud/deplo), point `@deplocloud/extension-hosting`
   in `package.json` at the new release and run `bun install`. Deplo signs it when it builds its image.

## License

[AGPL-3.0-only](LICENSE)
