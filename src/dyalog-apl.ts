/*
Language: Dyalog APL
Description: Dyalog APL, an array programming language in which the built-in functions are single symbols
Category: scientific
Author: Exercism
Website: https://www.dyalog.com/
*/

import { type HLJSApi, type Language, type Mode } from "highlight.js";

// Taken from the "Control Structures" and "Object Oriented Programming"
// sections of the Dyalog APL Programming Reference Guide
const KEYWORDS = [
  "Access",
  "AndIf",
  "Attribute",
  "Base",
  "Case",
  "CaseList",
  "Class",
  "Continue",
  "Disposable",
  "Else",
  "ElseIf",
  "End",
  "EndClass",
  "EndDisposable",
  "EndFor",
  "EndHold",
  "EndIf",
  "EndInterface",
  "EndNamespace",
  "EndProperty",
  "EndRepeat",
  "EndSection",
  "EndSelect",
  "EndTrap",
  "EndWhile",
  "EndWith",
  "Field",
  "For",
  "GoTo",
  "Hold",
  "If",
  "Implements",
  "In",
  "InEach",
  "Include",
  "Interface",
  "Leave",
  "Namespace",
  "OrIf",
  "Property",
  "Repeat",
  "Require",
  "Return",
  "Section",
  "Select",
  "Signature",
  "Trap",
  "Until",
  "Using",
  "While",
  "With",
];

const NAME_START = "A-Za-z_∆⍙ΔÀ-ÖØ-Ýß-öø-ÿⒶ-Ⓩ";
const NAME = `[${NAME_START}][${NAME_START}0-9¯]*`;

const REAL = "¯?(?:\\d+\\.?\\d*|\\.\\d+)(?:[Ee]¯?\\d+)?";

const FUNCTIONS = "+\\-×÷*⍟⌹○!?|⌈⌊⊥⊤⊣⊢=≠≤<>≥≡≢∨∧^⍲⍱↑↓⊂⊃⊆⌷⍋⍒⍳⍸∊⍷∪∩~,⍪⍴⌽⊖⍉⍎⍕√→";
const OPERATORS = "/\\\\⌿⍀¨⍨⍣∘⍤⍥@⌸⌺⌶⍠⍛&";

// Matches a dfn that closes on its own line, with dfns nested inside it up to
// the given depth
function nestedBraces(depth: number): string {
  const inner = depth > 0 ? `|${nestedBraces(depth - 1)}` : "";
  return `\\{(?:[^{}'\\n]|'[^'\\n]*'${inner})*\\}`;
}

export default function (hljs: HLJSApi): Language {
  const regex = hljs.regex;

  const COMMENT: Mode = hljs.COMMENT(/⍝/, /$/, { relevance: 2 });

  const SHEBANG: Mode = hljs.SHEBANG();

  const STRING: Mode = {
    scope: "string",
    begin: /'/,
    end: /'|$/,
    contains: [{ match: /''/ }],
    relevance: 0,
  };

  const NUMBER: Mode = {
    scope: "number",
    match: new RegExp(`${REAL}(?:[Jj]${REAL})?`),
    relevance: 0,
  };

  const ZILDE: Mode = {
    scope: "literal",
    match: /⍬/,
    relevance: 2,
  };

  // Control structures and declarations such as :If and :Namespace. A keyword
  // starts a statement, so `x:rest`, a guard followed by a name, isn't one.
  const KEYWORD: Mode = {
    match: [
      /^|[\s⋄]/,
      regex.concat(
        /:/,
        regex.either(...KEYWORDS),
        new RegExp(`(?![${NAME_START}0-9])`)
      ),
    ],
    scope: { 2: "keyword" },
  };

  const SCRIPT_DEFINITION: Mode = {
    match: [
      /^|[\s⋄]/,
      /:(?:Namespace|Class|Interface)/,
      /[ \t]+/,
      new RegExp(NAME),
    ],
    scope: { 2: "keyword", 4: "title.class" },
  };

  // System names such as ⎕IO and ⎕SIGNAL, and ⎕ and ⍞ on their own
  const SYSTEM_NAME: Mode = {
    scope: "built_in",
    match: /⎕[A-Za-z]*|⍞/,
    relevance: 2,
  };

  // The root and parent namespaces
  const NAMESPACE_REFERENCE: Mode = {
    scope: "variable.language",
    match: /##?/,
    relevance: 0,
  };

  // ⍺ and ⍵ are a dfn's arguments, ⍺⍺ and ⍵⍵ are a dop's operands, and ∇ and
  // ∇∇ refer to the dfn or dop itself
  const DFN_REFERENCE: Mode = {
    scope: "variable.language",
    match: /⍺⍺|⍵⍵|∇∇|[⍺⍵∇]/,
    relevance: 2,
  };

  // `Name←{...}` defines a dfn. `total←{...}/⍵` applies one, so its name stays
  // plain. The name is a function's if the braces close at the end of the
  // statement, or stay open at the end of the line.
  const ONE_LINE_DFN = nestedBraces(3);
  const DFN_DEFINITION: Mode = {
    match: [
      new RegExp(NAME),
      /[ \t]*/,
      /←/,
      new RegExp(
        `[ \\t]*(?=\\{)(?:(?!${ONE_LINE_DFN})|(?=${ONE_LINE_DFN}[ \\t]*(?:[⍝⋄}]|$)))`
      ),
    ],
    scope: { 1: "title.function", 3: "operator" },
  };

  // `name.member`, `#.member` and `⎕SE.member`
  const MEMBER_ACCESS: Mode = {
    scope: "punctuation",
    match: new RegExp(`\\.(?=[${NAME_START}⎕])`),
    relevance: 0,
  };

  const IDENTIFIER: Mode = {
    match: new RegExp(NAME),
    relevance: 0,
  };

  // The dot is the inner product operator after a function (`+.×`), and the
  // outer product after jot (`∘.×`). It wins over MEMBER_ACCESS, so that the
  // `.` in `+.f` isn't shown as punctuation.
  const PRODUCT: Mode = {
    variants: [
      {
        match: [new RegExp(`[${FUNCTIONS}]`), /\./],
        scope: { 1: "built_in", 2: "operator" },
      },
      { match: /∘\./, scope: "operator" },
    ],
    relevance: 0,
  };

  const PRIMITIVE_FUNCTION: Mode = {
    scope: "built_in",
    match: new RegExp(`[${FUNCTIONS}]`),
    relevance: 0,
  };

  const PRIMITIVE_OPERATOR: Mode = {
    scope: "operator",
    match: new RegExp(`[${OPERATORS}.←]`),
    relevance: 0,
  };

  const PUNCTUATION: Mode = {
    scope: "punctuation",
    match: /::?|[⋄;()\[\]]/,
    relevance: 0,
  };

  // User commands (`]LINK.Create`) and system commands (`)LOAD`), which are
  // typed into the session
  const SESSION_COMMAND: Mode = {
    begin: [/^[ \t]*/, /[\])][A-Za-z][A-Za-z0-9_.]*/],
    beginScope: { 2: "meta" },
    end: /$/,
  };

  const COMMON: Mode[] = [
    COMMENT,
    STRING,
    SCRIPT_DEFINITION,
    KEYWORD,
    DFN_DEFINITION,
    SYSTEM_NAME,
    IDENTIFIER,
    NUMBER,
    ZILDE,
    NAMESPACE_REFERENCE,
    PRODUCT,
    MEMBER_ACCESS,
    PRIMITIVE_FUNCTION,
    PRIMITIVE_OPERATOR,
    PUNCTUATION,
  ];

  const DFN: Mode = {
    begin: /\{/,
    beginScope: "punctuation",
    end: /\}/,
    endScope: "punctuation",
    contains: ["self", DFN_REFERENCE, ...COMMON],
    relevance: 0,
  };

  // Outside a dfn, ∇ opens and closes a traditional function. On the opening
  // line, the header names the function, its result, its arguments and its
  // local names, e.g. `∇ result←left Name right;local`.
  const HEADER_START = [
    /^[ \t]*/,
    /∇/,
    /[ \t]*(?:[^←⍝;\n]*(?=←))?/,
    /←?/,
    /[ \t]*/,
  ];
  const HEADER_END = "[ \\t]*(?:[;⍝]|$)";
  const TRADFN_HEADER: Mode = {
    variants: [
      {
        begin: [
          ...HEADER_START,
          new RegExp(`(?:${NAME}[ \\t]+|\\{${NAME}\\}[ \\t]*)`),
          new RegExp(`${NAME}(?=[ \\t]+${NAME}${HEADER_END}|[ \\t]*\\()`),
        ],
        beginScope: { 2: "keyword", 4: "operator", 7: "title.function" },
      },
      {
        begin: [
          ...HEADER_START,
          new RegExp(
            `${NAME}(?=${HEADER_END}|[ \\t]+${NAME}${HEADER_END}|[ \\t]*\\()`
          ),
        ],
        beginScope: { 2: "keyword", 4: "operator", 6: "title.function" },
      },
      {
        begin: [/^[ \t]*/, /∇(?=[ \t]*[^\s⍝])/],
        beginScope: { 2: "keyword" },
      },
    ],
    end: /$/,
    contains: [
      COMMENT,
      SYSTEM_NAME,
      IDENTIFIER,
      { match: /←/, scope: "operator" },
      { match: /[{}();]/, scope: "punctuation" },
    ],
  };

  const TRADFN_DELIMITER: Mode = {
    scope: "keyword",
    match: /∇/,
    relevance: 2,
  };

  return {
    name: "Dyalog APL",
    aliases: ["dyalog", "apl"],
    case_insensitive: true,
    contains: [
      SHEBANG,
      SESSION_COMMAND,
      TRADFN_HEADER,
      TRADFN_DELIMITER,
      DFN,
      ...COMMON,
    ],
  };
}
