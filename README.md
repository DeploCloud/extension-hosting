# Origin, the Deplo extension for hosting providers

Sells ready Apps and resource packages to your customers, driven by your billing system. For hosting
providers who run one [Deplo](https://deplo.build) for all their customers.

**You don't install it by hand.** A Deplo installed for hosting downloads it from the releases of this
repository, checks its signature and updates it at night. Every other Deplo runs without it, and refuses it.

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

| Folder       | What is in it                                                          |
| ------------ | ---------------------------------------------------------------------- |
| `src/api`    | The API a billing system calls                                         |
| `src/engine` | What creates, changes, moves and closes a service                      |
| `src/staff`  | What the pages of the staff read and write                             |
| `src/pages`  | The pages                                                              |
| `locales`    | The six languages: a message is written in all of them at once         |
| `panel.json` | What the tests hold of Deplo; `bun run check:panel` checks it still is |

## Release it

1. Give `manifest.json` and `package.json` the same higher version, and push it to `main`.
2. Push the tag `v<version>`. The workflow signs the package with DeploCloud's key and publishes
   `hosting.depx`. Every hosting Deplo takes it the next night; an admin can take it at once with
   **Check for updates** on the extension's page.

A tag like `v1.2.0-rc.1` is a pre-release, only for a Deplo that takes pre-releases.

A version is published once: a Deplo that has it never downloads it again, so a fix is a new version.

## License

[AGPL-3.0-only](LICENSE)
