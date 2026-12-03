# Dragon42 Suite

Every X-Change Life mod by **Dragon42 / Shadowspawn**, kept in one place: The Wharf and its venues, the frameworks, the games and the Bar Girls.

All of these mods are free. You can download any of them from the [releases](../../releases) on this page, or from LoversLab.

## The installer

Supporters on SubscribeStar get the **Dragon42 Suite Installer**. It's a convenience tool, and it:
- lists every mod by group, with one box per mod (each box includes that mod's media pack);
- has **Select all**, **Select all Bar Girls** and a select button for each group;
- ticks everything a mod needs for you;
- downloads into your `mods` folder and checks every file byte for byte with SHA-256;
- resumes interrupted downloads;
- has **Check for updates**, **Update all mods** and **Verify / Repair** buttons;
- builds an **All-in-one**: either one zip, or one merged `MAIN.xcl` plus small stub files that satisfy other mods' requirements;
- keeps itself up to date.

## Installing by hand

1. Open the latest [release](../../releases). [docs/mod-list.md](docs/mod-list.md) lists every mod, with its version and what it does.
2. Download the files you want. Some big media packs come in parts named `.xcl.001`, `.xcl.002` and so on. Join the parts in order into one file before you use it, for example with `copy /b WharfMedia.xcl.001 + WharfMedia.xcl.002 WharfMedia.xcl`.
3. Put the files in your game's `mods` folder.

## How this repo is laid out

The layout follows the X-Change Life repo: source in git, generated files beside it, and documentation in `docs/`.

| Path | What it is |
|---|---|
| `mods/<folder>/<mod>/` | Each mod exactly as it's packed: `.twee`, `.js`, `.meta`, `img/`, `aud/`. Git holds the code and metas. The pictures and sounds are in the releases. |
| `manifests/<id>.files.json` | Every file in each pack, with its size and SHA-256. Use it to check a pack or to rebuild one. |
| `suite.json` | The hand-edited list of mods. It sets each mod's group, its install folder, its description, which box it belongs to, and whether it ships. |
| `catalog.json` | Generated at publish time, so don't edit it. It holds every package's version, size, hashes, download links and requirements. |
| `docs/` | Documentation. `mod-list.md` is generated at publish time. |
| `CHANGELOG.md` | What changed in each publish. |

## Credits

Every mod shows its author in the installer and in [docs/mod-list.md](docs/mod-list.md).
- Co-authors include Ivy, Jirkislo, Badrabbit, Sparda, Aphrodite, Iggy, Genericc616, Sorrow and Chloe.
- Some Bar Girls were made by other modders and later passed to Dragon42, or left with no one maintaining them. Dragon42 maintains them now, under their original authors' names.
- KTX Read a Book! and the KTX Book Strategy Guide were made by Katalin, who handed them to Dragon42.
