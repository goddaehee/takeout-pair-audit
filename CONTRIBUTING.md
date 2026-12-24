# Contributing

Use made-up paths only. Never attach originals, archive listings, location data, full JSON sidecars, or private screenshots.

For a new naming pattern, include the smallest example you can reproduce. Keep the same punctuation, extension, character counts and positions of duplicate numbers. Explain which candidate you expect and why. Include one near-match that must stay separate.

For code changes, add a regression test to `tests/audit.test.cjs`, then run `node --test tests/*.test.cjs` with Node 22 or later. For interface changes, try the sample in English and Korean with the browser offline. Preserve read-only, local operation and keep paths out of the default report. Treat ambiguity as a reason to review.

For a release, run the tests, try the downloaded ZIP in a clean folder, verify that the version strings in audit.js and index.html agree and record the checks before tagging.
