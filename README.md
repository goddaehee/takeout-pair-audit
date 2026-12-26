# Takeout Pair Audit

[Try the demo with sample files](https://goddaehee.github.io/takeout-pair-audit/) · [Stable v0.2.0 ZIP](https://github.com/goddaehee/takeout-pair-audit/releases/download/v0.2.0/takeout-pair-audit-v0.2.0.zip) · [Give feedback](https://github.com/goddaehee/takeout-pair-audit/issues/1) · [한국어](README.ko.md)

Check a Google Photos Takeout folder for files that might pick up someone else's date or location during an import. By default the audit uses **file names and relative paths only**. You can opt into file size comparisons for repeated paths across parts. It runs locally with no dependencies, network requests or writes to your originals.

For example, a tool that removes `-edited` from a whole path might use `Trip/IMG.jpg.json` for `Trip-edited/IMG.jpg`. This tool shows the other folder as a risk and excludes it from the candidates.

## Before extracting Takeout ZIPs · v0.3.0-rc.7

Open **Check ZIPs → Try Korean names**. The two entries look like 바다.jpg.json, but one uses composed characters (NFC) and the other decomposed characters (NFD). Some drives treat them as one path. Keep the original ZIP even if there are no warnings.

**Pause bulk extraction if a path repeats inside one ZIP.** Even a separate folder per ZIP can lose a copy. Keep the original archives and check the ZIP number and # entry number for each copy.

Extract the app package, open **index.html → Check ZIPs → Same name, wrong series** and check a case where the paths never repeat. For your own export, select all its ZIPs together without extracting them. This mode reads the archive listings and footer ranges locally, including recorded sizes and CRC32. It cannot confirm the contents, the final part number or the right capture date. Keep the originals. [Limits and examples](zip/README.md)

## Compare extracted archive parts

If you mix an outer folder with a nested folder, repeated paths can disappear from the results. Reselect each folder with `Takeout` directly inside. A warning and `possibleDepthMismatch: true` appear only when the directory names suggest a mismatch. The tool never rewrites paths. Renamed folders or different album names may hide a mismatch.

Open **index.html** from this ZIP on desktop. Select **Compare archive parts → Try a sample**. Among nine fictional files, two paths repeat. IMG.JPG and img.jpg might collide on the destination drive. The original photo and its edit both point to one JSON in another folder. Both rows show **Check first**.

1. Keep the ZIPs and extract each into its own empty folder. Use **Add a folder** for each one. Pick the same depth, for example the parent of Takeout in every part. A real selection replaces the sample.
2. **Repeated paths** counts exact relative names present in multiple folders. The files may differ. **Possible matches across folders** counts media and JSON combinations in different folders. A path repeated across parts is excluded from either end of a pair.
3. Remove accidental repeats. The browser cannot reliably distinguish a folder selected twice. **Save counts only** includes the version and totals for the full comparison, even after filtering. Each mode resets independently.

### Review different sizes first

Before adding a folder, select **Compare file sizes for repeated paths**. Try it on the sample. The photo shows **Different sizes** and the JSON shows **Contents unverified**. Choose **Start over** to change this option after adding real folders.

- **Different sizes** means at least two copies at that path have different byte lengths. Keep all copies. The tool cannot tell which one to keep.
- **Contents unverified** means equal lengths or insufficient data. An edited copy can have the same length as the original.
- The counts-only export adds two path totals, `differentSizes` and `unknownSizes`. It omits individual sizes and paths.

**Check first** flags a file with other possible JSONs (including in its own folder), or a JSON claimed by another media file. The saved `competing` total counts each flagged cross-folder pair once, even with both warnings. Unflagged pairs still need verification. Long, truncated names can hide matches.

**Names that may collide** groups distinct relative paths across the selection, including within a single archive, using Unicode NFC, lowercase, then NFC again. The saved `risks` count is the number of groups. This advisory check cannot simulate every filesystem. Exact matches and JSON candidates still use the original spellings. Empty folders and file-versus-directory collisions are outside this check. Never delete or overwrite originals based on these results.

![Sample split results](docs/parts.png)

## Try it in a minute

1. Download and extract this project's ZIP. Keep the files together. Open **index.html** in a recent desktop browser and choose **Try a sample**. No installation or account is needed.
2. For a single extraction, choose its folder. If you have several ZIPs, extract each separately and use **Compare archive parts** before combining them. The browser may label the folder picker “Upload”. This local page makes no network requests. It works offline.
3. Pick a category and expand a file to see the possible JSON files. Use **Save counts only** for a summary without names or paths. Even counts can reveal the size of your library.
4. Review uncertain pairs in your import tool. Keep your original archive until you have independently checked the results.

[Example screen with synthetic names (Korean)](docs/sample.png)

| Result | Meaning |
| --- | --- |
| Competing matches | More than one candidate for a file, or multiple files claim one JSON. No winner is chosen. |
| Album risk | An album name substitution could lead to another folder. This independent warning can overlap any other category. |
| No candidate | No supported name pattern matched in the same folder. |
| Weak clue | A stem-only name, edited variant, clipped name or shortened supplemental suffix suggests a possible match. |
| One candidate | A single full or numbered name matched. Verify that it actually belongs to the photo. |

The four main categories sum to the number of supported media files. Album risk is counted separately.

## Scope

Names are compared case-sensitively. The scanner recognizes common media extensions regardless of case, including JPG, JPEG, HEIC, HEIF, PNG, WebP, GIF, AVIF, DNG, MOV and MP4. See [audit.js](audit.js) for the full list. ZIP archives must be extracted first. The app cannot see sibling folders outside the selected tree.

Complete edit markers such as [`-modifié`](https://github.com/TheLastGimbus/GooglePhotosTakeoutHelper/issues/243), [`-bearbeitet` and `-ha editado`](https://github.com/simulot/immich-go/issues/162), `-edited`, `-edytowany`, `-editado`, `-bewerkt` and `-編集済み` can point to the original's JSON. Partial markers like `-edi` are ignored. A name cut at 46 UTF-16 units before a moved copy number and `.json` can also be a clue if only the extension or at most one character of the stem was lost. These are review hints. A shared JSON always triggers a conflict. The scanner does not pair Live Photo videos with still images.

The app never opens photo or JSON contents. It cannot verify a timestamp, GPS value, file integrity, or backup completeness. Different Unicode spellings, truncated media names, other localized edit suffixes, unsupported formats, or a missing archive part can produce misleading results. An album collision is a potential risk for some matching strategies, not proof that any importer will make that mistake. A stem-only JSON may contain album data. There is no automatic repair.

## Command line

Node.js 22 or later. Run from the extracted project folder.

```sh
node cli.cjs "/path/to/Takeout"
node cli.cjs --paths "/path/to/Takeout"
node cli.cjs --parts "/path/to/part1" "/path/to/part2"
node cli.cjs --parts --sizes "/path/to/part1" "/path/to/part2"
node --test tests/*.test.cjs
```

The CLI rejects duplicate and nested part roots. With `--paths`, part indexes start at zero. The browser numbers them from one. The default report contains the tool version and totals only. **Keep `--paths` output private**. It includes relative file names. The CLI skips symbolic link entries and rejects a symlink as the final component of the root path. Parent components may resolve through links. A nonzero exit status indicates an input or traversal error. Findings alone do not change the exit status.

## How to help

To [report a naming pattern](https://github.com/goddaehee/takeout-pair-audit/issues/new), read [CONTRIBUTING.md](CONTRIBUTING.md) first. A small set of invented names with the same punctuation and lengths is ideal. Please keep personal exports, paths, photos, locations and original JSON files out of public issues.

Naming examples were informed by [immich-go's tests](https://github.com/simulot/immich-go/blob/bc54ad2485b3e9c9b7c751445a28083950ffec60/adapters/googlePhotos/matcher_test.go), [TakeoutHelper #353](https://github.com/TheLastGimbus/GooglePhotosTakeoutHelper/issues/353) and [the album matching case](https://github.com/DanielBatesUK/google-photos-takeout-metadata-fixer/pull/3). The matching rules are heuristics. This is an independent project with no Google affiliation.

[MIT license](LICENSE). Developed with assistance from OpenAI Codex.
