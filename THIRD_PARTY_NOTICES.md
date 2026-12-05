# Third-party notices

`webconsulting/agent-nexus` is licensed GPL-2.0-or-later (see `LICENSE`), copyright
webconsulting GmbH. The material below was not written by webconsulting and keeps its own
licence. Each notice travels with the package.

| Item | Upstream | Version | Licence | Where | Ships in the Composer package |
|---|---|---|---|---|---|
| [Archify viewer](#archify) | [tt-a1i/archify](https://github.com/tt-a1i/archify) | 3.2.0 (`208acba`) | MIT | `Resources/Public/Diagrams/*.html` | yes |
| [JetBrains Mono](#jetbrains-mono) | [JetBrains/JetBrainsMono](https://github.com/JetBrains/JetBrainsMono) | Google Fonts revision v24 | OFL-1.1 | `Resources/Public/Diagrams/*.html` (embedded WOFF2) | yes |
| [A2A schemas](#a2a) | [a2aproject/A2A](https://github.com/a2aproject/A2A) | v1.0.1 `3303592` | Apache-2.0 | `Tests/Conformance/Schemas/a2a/` | no (`export-ignore`) |
| [A2UI schemas](#a2ui) | [a2ui-project/a2ui](https://github.com/a2ui-project/a2ui) | `894875d` | Apache-2.0 | `Tests/Conformance/Schemas/a2ui/` | no (`export-ignore`) |
| [AG-UI schema and conformance streams](#ag-ui) | [ag-ui-protocol/ag-ui](https://github.com/ag-ui-protocol/ag-ui) | `f08ccf8` | MIT | `Tests/Conformance/Schemas/agui/`, `Tests/Conformance/Agui/Streams/` | no (`export-ignore`) |
| [AP2 schemas and example tokens](#ap2) | [google-agentic-commerce/AP2](https://github.com/google-agentic-commerce/AP2) | v0.2.0 `b4587ac` | Apache-2.0 | `Tests/Conformance/Schemas/ap2/`, `Tests/Conformance/Ap2/Fixtures/` | no (`export-ignore`) |
| [UCP schemas](#ucp) | [Universal-Commerce-Protocol/ucp](https://github.com/Universal-Commerce-Protocol/ucp) | v2026-08-25 `cd78fb3` | Apache-2.0 | `Tests/Conformance/Schemas/ucp/` | no (`export-ignore`) |

## Compatibility with GPL-2.0-or-later

- MIT and OFL-1.1 material may be distributed with GPL-2.0-or-later code. The OFL governs
  the font only; it does not extend to the documents that embed it.
- Apache-2.0 is compatible with GPL version 3 but not with GPL version 2. The Apache-2.0
  schemas and fixtures are test data, read by the test suite and kept out of the Composer
  package; they sit beside the code as separate works, each directory with its licence. If
  they were ever combined into the extension's code, that combination would have to be
  distributed under GPL-3.0 (the "or later" option).

<a id="archify"></a>

## Archify viewer

- Source: <https://github.com/tt-a1i/archify>, version 3.2.0 (tag `v3.2.0`), commit
  `208acba8d412335185b2056fedf54b3405df43fb` (recorded in `Build/diagrams.lock.json`). Archify
  adopted Apache-2.0 on 2026-10-25, after this release; check the licence before raising the pin
- Licence: MIT, Copyright (c) 2026 tt-a1i (Archify), Copyright (c) 2025 Cocoon AI
- Used in: the viewer markup, styles and script that `Build/render-diagrams.mjs` writes into
  each `Resources/Public/Diagrams/*.html`. The diagram content is webconsulting's own
  (`Build/Diagrams/*.json`).

```text
MIT License

Copyright (c) 2026 tt-a1i (Archify)
Copyright (c) 2025 Cocoon AI

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

<a id="jetbrains-mono"></a>

## JetBrains Mono

- Source: <https://github.com/JetBrains/JetBrainsMono>, variable WOFF2 subsets from Google
  Fonts service revision v24
- Licence: SIL Open Font License 1.1, Copyright 2020 The JetBrains Mono Project Authors
- Used in: embedded as `data:` URLs in each `Resources/Public/Diagrams/*.html`. The complete
  OFL text, the copyright line and the SHA-256 of every subset are in the comment at the top
  of the `archify-fonts` style block of each file.

<a id="a2a"></a>

## A2A (Agent2Agent) protocol schemas

- Source: <https://github.com/a2aproject/A2A>, tag v1.0.1, commit
  `3303592588e388e62e0f69f701af531d2f4e3991`; the JSON Schema from main
  `a9c7f4c20e990d13d3c3bf33b0fbf0443448c60c`
- Licence: Apache License 2.0; full text in `Tests/Conformance/Schemas/a2a/LICENSE`
- Used in: `Tests/Conformance/Schemas/a2a/`; provenance and checksums in `SOURCE.txt` there

<a id="a2ui"></a>

## A2UI (Agent-to-User Interface) schemas

- Source: <https://github.com/a2ui-project/a2ui>, commit
  `894875de653564ccb5f79cdbdadc9166c4ce0b38`
- Licence: Apache License 2.0; full text in `Tests/Conformance/Schemas/a2ui/LICENSE`
- Used in: `Tests/Conformance/Schemas/a2ui/`; provenance in `SOURCE.txt` there. The
  component registry checks its own copies against these files
  (`Classes/A2ui/Domain/Repository/ComponentRegistry.php`).

<a id="ag-ui"></a>

## AG-UI (Agent-User Interaction) schema and conformance streams

- Source: <https://github.com/ag-ui-protocol/ag-ui>, commit
  `f08ccf853497914ef70a5f0197af45bb74915bc2`
- Licence: MIT, Copyright (c) 2025; full text in `Tests/Conformance/Schemas/agui/LICENSE` and
  `Tests/Conformance/Agui/Streams/LICENSE`
- Used in: `Tests/Conformance/Schemas/agui/`, `Tests/Conformance/Agui/Streams/`; provenance in
  `SOURCE.txt` there

<a id="ap2"></a>

## AP2 (Agent Payments Protocol) schemas and example tokens

- Source: <https://github.com/google-agentic-commerce/AP2>, tag v0.2.0, commit
  `b4587ac1d055888a73b4b21750973cffba961793`
- Licence: Apache License 2.0; full text in `Tests/Conformance/Schemas/ap2/LICENSE`
- Used in: `Tests/Conformance/Schemas/ap2/`, `Tests/Conformance/Ap2/Fixtures/`; provenance
  in `SOURCE.txt` in both directories

<a id="ucp"></a>

## UCP (Universal Commerce Protocol) schemas

- Source: <https://github.com/Universal-Commerce-Protocol/ucp>, tag v2026-08-25, commit
  `cd78fb38e819de77d9b527d110476eccb876f1bd`
- Licence: Apache License 2.0; full text in `Tests/Conformance/Schemas/ucp/LICENSE`
- Used in: `Tests/Conformance/Schemas/ucp/`; provenance and checksums in `SOURCE.txt` there
