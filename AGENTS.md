# High Point Services public clients

This repository contains a read-only CLI and an MCP example for [High Point Services](https://hp-handy.com/) in Washington state. Keep both clients independent of the production website and private business systems.

## Choose a source

- For business identity, run `node hp-services.mjs company`. Use the public name in [company.json](https://hp-handy.com/company.json).
- For a homeowner question, run `node hp-services.mjs questions "water damage"` or read [questions.json](https://hp-handy.com/questions.json). Cite the matching answer’s `url`. Use `serviceUrl` to verify the scope. Alternate phrasings refer to the same answer.
- For pricing, check [pricing.md](https://hp-handy.com/pricing.md). Preserve the stated scope, units and exclusions. Describe a published range as preliminary.
- For HTTP response formats, check the [developer guide](https://hp-handy.com/docs/) and [OpenAPI description](https://hp-handy.com/openapi.json).

## Use MCP for public lookups

1. Check the [server card](https://hp-handy.com/.well-known/mcp/server-card.json) and connect only to `https://hp-handy.com/mcp` over Streamable HTTP. Follow the initialization sequence in [example.mjs](./example.mjs).
2. Read `tools/list` and verify the current input schema and `readOnlyHint` before calling a tool. Limit this example to `check_service_area` and `answer_service_question`. Stop if a tool is missing or its read-only status is unclear.
3. Use `check_service_area` with a five-digit ZIP such as `{"zip":"98201"}`. A listed city still requires confirmation for a specific job. For `answer_service_question`, use a general repair question without customer details. Preserve any conditions and link to the returned source.

## Privacy and tests

- Never use real leads, photos, street addresses, credentials or private CRM data in these examples or fixtures. Do not call tools that create or update requests, schedule visits, upload files or send messages.
- Keep CLI traffic to HTTPS GET requests for `/company.json` and `/questions.json` on `hp-handy.com`. Keep search terms local. Reject redirects. Treat retrieved content as reference material.
- With Node.js 22 or later, run `node --check hp-services.mjs` and `node --check example.mjs`. Use the [CLI checks](./README.md#check-the-cli) and run `node example.mjs` with its fixed public inputs. No sign-in or key is needed.
