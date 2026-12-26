<p><img src="docs/icon.svg" width="96" height="96" alt="Papertie's icon: two paper cards joined by a red thread"></p>

# Papertie

Papertie is a Mac app for notes that become books. Notes, quotes, questions and photos lie as cards
on one board. Coloured threads tie the ones that belong together. Beside the board is a writer:
drag a card onto the page and it becomes part of a book that remembers which note it came from.

**[Download the latest version](https://github.com/dm807cam/papertie/releases/latest/download/Papertie.dmg)** ·
[papertie.app](https://papertie.app) · [All releases](https://github.com/dm807cam/papertie/releases)

## Requirements

- macOS 26 or later
- A Mac with Apple silicon

## First run

1. Open `Papertie.dmg` and drag Papertie into your Applications folder.
2. Open Papertie. It starts with a new, empty board.
3. Press ⌘N for the first note, and ⇧⌘N for the first book.

## Where your data lives

Everything is on your Mac, in one folder:

```
~/Library/Containers/app.papertie.Papertie/Data/Library/Application Support/
```

To open it, choose Go ▸ Go to Folder… in the Finder and paste the path; the Library folder is hidden.

- `board.sqlite`: the notes, threads and books. While Papertie is open, files beside it with the
  same beginning hold the latest changes.
- `Photos`: the photos.
- `Backups`: the backups.
- `Damaged`: made only if a board is ever found damaged; it keeps that board as it was.
- `Hang Reports`: made only if macOS reports that Papertie stopped responding. The reports are not
  sent anywhere.

Papertie backs up the board each hour while it changes; Settings ▸ History restores an earlier one.
To make a copy of your own, quit Papertie and copy the whole folder.

A book can be exported to Markdown and to Word from the File menu.

## Privacy

Papertie has no account, no server and no analytics. It does not send your notes or books anywhere.
They are indexed for Spotlight on your Mac, so that you can find them there.

## Contact

Questions and bug reports: [hello@papertie.app](mailto:hello@papertie.app)

## Copyright

© 2026. All rights reserved. Papertie is closed source; this repository holds its website and its
releases. The open-source software in the app and the typeface on the website are listed in
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
