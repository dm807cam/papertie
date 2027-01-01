<p><img src="docs/icon.svg" width="96" height="96" alt="Papertie's icon: two paper cards joined by a red thread"></p>

# Papertie

Papertie is a Mac app for notes that become books. Notes, quotes, questions and photos lie as cards
on one board. Coloured threads tie the ones that belong together. Beside the board is a writer:
drag a card from its Sources onto the page and it becomes part of a book that remembers which note it
came from.

**[Download the latest version](https://github.com/dm807cam/papertie/releases/latest/download/Papertie.dmg)** · [papertie.app](https://papertie.app)

## Requirements

- macOS 26 or later
- A Mac with Apple silicon

## Where your data lives

Your board, its photos and its backups are on your Mac, in one folder:

```
~/Library/Group Containers/group.app.papertie.Papertie/Library/Application Support/
```

To open it, choose Go ▸ Go to Folder… in the Finder and paste the path; the Library folder is hidden.

- `board.sqlite`: the notes, threads and books. While Papertie is open, files beside it with the
  same beginning hold the latest changes.
- `Photos`: the photos.
- `Backups`: the backups of the notes, threads and books. The photos are only in `Photos`.
- `Damaged`: made only if a board is ever found damaged or missing; it keeps what was there.
- `Log`: what Papertie did and what failed, without your words.
- `Reports`: made only if macOS reports that Papertie crashed or stopped responding. Neither the
  reports nor the log is sent anywhere.

Papertie backs up the board each hour while it changes; Papertie ▸ Settings… restores an earlier one.
The backups are on the same disk as the board, and there is no iCloud sync yet: to make a copy of your
own, quit Papertie and copy the whole folder to another disk.

A book can be exported to Markdown and to Word from the File menu. The whole board cannot be
exported yet.

## Privacy

Papertie has no account, no server and no analytics. It does not send your notes or books anywhere.
They are indexed for Spotlight on your Mac, so that you can find them there.

At each start, and once a day while it stays open, Papertie asks GitHub for a newer version, and
installs one only if you agree. GitHub receives Papertie's version and what any website does, such as
your IP address and language, and may set a cookie.

## Contact

Questions and bug reports: [hello@papertie.app](mailto:hello@papertie.app)

## Copyright

© 2026. All rights reserved.
