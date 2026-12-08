# highlightjs-dyalog-apl &middot; [![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/exercism/highlightjs-dyalog-apl/blob/main/LICENSE) [![npm version](https://img.shields.io/npm/v/@exercism/highlightjs-dyalog-apl.svg?style=flat)](https://www.npmjs.com/package/@exercism/highlightjs-dyalog-apl)

This repository contains a highlight.js plugin for [Dyalog APL](https://www.dyalog.com/).
It registers the language as `dyalog-apl`, with the aliases `dyalog` and `apl`.

The grammar highlights:

- comments, strings and numbers (including `¯`, exponents and complex numbers)
- primitive functions (`built_in`) and primitive operators (`operator`)
- dfns: the name in `Name←{...}`, and `⍺`, `⍵`, `⍺⍺`, `⍵⍵`, `∇` and `∇∇` inside the braces
- traditional functions: the `∇` lines and the function's name in the header
- control structures and declarations such as `:If`, `:For`, `:Namespace` and `:Class`
- system names such as `⎕IO` and `⎕SIGNAL`
- user commands and system commands such as `]LINK.Create` and `)LOAD`

The list of control structures comes from the [Dyalog APL documentation](https://docs.dyalog.com/).
The grammar works in every browser supported by highlight.js, because it avoids regex lookbehind.

## Known limits

- If a dfn is assigned to a name, the grammar marks that name as a function's name.
  Other names look the same whether they hold an array, a function or an operator.
- If a dfn is applied straight away over several lines (`x←{` ... `}⍵`), the grammar still marks `x` as a function's name, although `x` holds the result.
- In the header of a traditional operator (`∇ r←(f Twice) x`), the operator's name looks like any other name.

## Installation

To install the package, run:

```shell
npm install @exercism/highlightjs-dyalog-apl
```

Then register the language:

```javascript
import hljs from "highlight.js";
import hljsDefineDyalogApl from "@exercism/highlightjs-dyalog-apl";

hljs.registerLanguage("dyalog-apl", hljsDefineDyalogApl);
```

## Tests

To run the tests, run:

```shell
bun test
```

The tests in `test/markup/` compare the HTML for each `.txt` file with its `.expected` file.
The files that start with `example-` come from the [Dyalog APL track](https://github.com/exercism/dyalog-apl).

To render every APL file in a checkout of the Dyalog APL track, run:

```shell
bin/render-examples ../dyalog-apl
```

It prints each token as `«scope|text»`, so mis-highlighting is easy to spot.

## Publishing

To publish a new version, change the version in `package.json` in a PR, merge the PR, and then push a matching `v*` tag (for example `v1.0.1`).
The `Publish` workflow then tests the package and publishes it to npm.

## Local development

First, install the dependencies:

```shell
bun install
```

Then run:

```shell
bun dev
```

This will start a [Vite dev server](https://vite.dev/) that shows some highlighted Dyalog APL code.
After changing `src/dyalog-apl.ts`, run `bun run prepare` to rebuild `src/dyalog-apl.js`.
