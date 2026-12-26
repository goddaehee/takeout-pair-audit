# Takeout Pair Audit

[Compare two sample ZIPs](https://goddaehee.github.io/takeout-pair-audit/zip.html?lang=en) · [Stable single-folder app v0.2.0](https://github.com/goddaehee/takeout-pair-audit/releases/download/v0.2.0/takeout-pair-audit-v0.2.0.zip) · [Give feedback](https://github.com/goddaehee/takeout-pair-audit/issues/1) · [한국어](README.ko.md)

## Still have your Google Photos ZIPs?

[Download the desktop preview · rc.7](https://github.com/goddaehee/takeout-pair-audit/releases/download/v0.3.0-rc.7/takeout-pair-audit-v0.3.0-rc.7.zip) · [Try the fictional folder demo](https://goddaehee.github.io/takeout-pair-audit/parts.html?lang=en)

[Try Korean names](https://goddaehee.github.io/takeout-pair-audit/zip.html?lang=en#unicode) to see how two names that look identical can collide on some drives. In the app, open **Check ZIPs → Try Korean names** and compare entries #1 and #2. Keep your originals even if no warning appears.

Try **Inside one ZIP** in the [sample demo](https://goddaehee.github.io/takeout-pair-audit/zip.html?lang=en). Switch between **Keep existing** and **Overwrite** to see which JSON ends up in the folder. Both entries remain in the original archive. Before checking your own ZIPs, compare the final part number with the Takeout download list. A sequence with no gaps can still be missing its last part.

If a path repeats inside one ZIP, pause bulk extraction. Even with a folder per ZIP, one copy can overwrite another.

1. Extract **only the app ZIP** and open **index.html → Check ZIPs**. To try it without photos, choose **Same name, wrong series**. See why a photo and JSON in different series need review even if their names match.
2. Click **Choose ZIPs** and select all the unopened Google Photos ZIPs from one export together. The app reads ZIP footers and listings locally. Keep every original.
3. Already extracted each ZIP separately? Choose **Compare archive parts** and add each folder directly above **Takeout**, one at a time.

[Give public feedback](https://github.com/goddaehee/takeout-pair-audit/issues/1) with **A** for sample only or **C** if you saw a result from your own export. You can use **C · ZIP 2+** for two or more of your own ZIPs checked together or **C · archive parts** for extracted folders compared together. Omit photos, paths, screenshots and JSON.

## Check one folder with the stable release

Check a Google Photos Takeout folder for files that might pick up someone else's date or location during an import. The stable app uses **file names and relative paths only**. It runs locally with no dependencies, network requests or writes to your originals.

For example, a tool that removes `-edited` from a whole path might use `Trip/IMG.jpg.json` for `Trip-edited/IMG.jpg`. This tool shows the other folder as a risk and excludes it from the candidates.

The steps below cover the stable single-folder release.

1. Download and extract this project's ZIP. Keep the files together. Open **index.html** in a recent desktop browser and choose **Try a sample**. No installation or account is needed.
2. Extract all parts of your Takeout archive. Choose their common parent folder. The browser may label the folder picker “Upload”. This local page makes no network requests. It works offline.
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
node --test tests/*.test.cjs
```

The default report contains the tool version and totals only. **Keep `--paths` output private**. It includes relative file names. The CLI skips symbolic link entries and rejects a symlink as the final component of the root path. Parent components may resolve through links. A nonzero exit status indicates an input or traversal error. Findings alone do not change the exit status.

## How to help

To [report a naming pattern](https://github.com/goddaehee/takeout-pair-audit/issues/new), read [CONTRIBUTING.md](CONTRIBUTING.md) first. A small set of invented names with the same punctuation and lengths is ideal. Please keep personal exports, paths, photos, locations and original JSON files out of public issues.

Naming examples were informed by [immich-go's tests](https://github.com/simulot/immich-go/blob/bc54ad2485b3e9c9b7c751445a28083950ffec60/adapters/googlePhotos/matcher_test.go), [TakeoutHelper #353](https://github.com/TheLastGimbus/GooglePhotosTakeoutHelper/issues/353) and [the album matching case](https://github.com/DanielBatesUK/google-photos-takeout-metadata-fixer/pull/3). The matching rules are heuristics. This is an independent project with no Google affiliation.

[MIT license](LICENSE). Developed with assistance from OpenAI Codex.
