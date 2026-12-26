# Flip a table: rows become columns

> Part of a set of small tools for spreadsheet files: https://mr-noor-aldeen.github.io/csv-tools/

A table arrives with the months down the side and the regions across the top, and every chart wants it the other way round. Or the header is a column of labels instead of a row.

https://mr-noor-aldeen.github.io/transposecsv/

## What it does

- Turns the rows of a file into its columns, header included, so the old header becomes the first column.
- Flips it back exactly: the second flip gives the original file, which is how you know nothing was lost.
- Pads a short row with blanks first so the grid stays square, and says how many rows that touched.
- Keeps a quoted comma inside its cell through the flip, and keeps accents and other scripts intact.
- Says how many rows and columns it started with and how many it ended with.

## What it does not do

It does not merge cells, unpivot a wide table into long form, or guess which column is an id. It flips the grid and nothing else. A very wide table becomes a very tall file, which is the point, but a spreadsheet will not thank you past its column limit.

## Runs offline

One page, two scripts, no dependencies, no network calls. Open `index.html` from disk and it works.

## Checks

```
node test.js
```

Nineteen checks: a table flipping, the old header becoming the first column, the new width, the new height, flipping twice giving the original back, a ragged table padded and counted, the padded cell being empty, a single row, a single column, one cell, an empty file refused, a quoted comma kept, a quoted comma on the way out, a trailing blank line, a semicolon file, the input not modified, and Arabic text.
