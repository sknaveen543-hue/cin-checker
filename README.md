# CIN & LLPIN Checker

Independent FileSure internship project. Open dist/index.html directly in a browser. No installation, backend, API keys or build step. Serve dist/ on any static host. Run tests with Node 20+ using `node --test test.js`.

## Implementation

- dist/check.js separates parsing from rendering. A CIN is split at offsets 1, 6, 8, 12 and 15 so each error can name its field. A likely truncated CIN beginning with L/U and five digits takes priority over an eight-character LLPIN guess.
- dist/app.js keeps duplicates and original line numbers, ignores blank lines, normalizes ASCII case and trims outer whitespace. Only 25 results are drawn per page. CSV includes every row matching the active filter. Formula-like values get a leading apostrophe in exports.
- dist/style.css uses a two-column detail layout on small screens. Ctrl or Command + Enter runs the check.

## Scope and references

A valid result means a supported format. No registry lookup, issued serial check, industry lookup, listing/type consistency check or company existence check is performed. The 1850 lower bound is a plausibility heuristic. The upper bound follows the current Indian calendar year. State and type tables are local and may miss historical or newly issued codes. LLPINs carry no state or year. Large inputs stay in memory and extreme sizes can slow the browser.

- [Annual Survey of Industries manual, section 3.3.3.1](https://mahaces.maharashtra.gov.in/files/survey/ASI%20Manual%202024-25.pdf) — ownership codes
- [CIN structure and state reference](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/) — positions, codes and examples
- [MCA Form 3 FAQ](https://mca.gov.in/content/dam/mca/pdf/Revised-Filing-Steps-and-FAQs-of-Form-3-LLP-20230607.pdf) — LLPIN example

## Reviewing a batch

Use Try sample, then Check identifiers. The six rows include a repeated LLPIN and two errors. Select Invalid and edit line 5 to ABC-1234. The preview should show a valid LLP format. Saving recalculates the batch, returns to All and focuses the changed row. Repeats counts subsequent occurrences after trimming and case normalization. Repeats can be valid or invalid.

Search the active filter by identifier, state, year, entity, type or error. Export uses that filtered set, including all pages. Check and edit operations stay in browser memory. Refreshing the page can discard the batch.

## File import and theme

dist/import.js accepts a single .xlsx (first worksheet), UTF-8 CSV, TSV or TXT file up to 2 MiB. Use one identifier per cell. Select the column and verify the heading checkbox and preview. Non-empty values append to the editor. Line numbers refer to the editor, not spreadsheet row numbers. Avoid untrusted or unusually large compressed workbooks. Only the theme choice persists in local storage.

Bundled npm browser distributions in dist/vendor are Papa Parse 5.5.3 and read-excel-file 5.8.8. See licenses.txt. No network access is needed to parse files.
