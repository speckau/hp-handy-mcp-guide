# High Point Services MCP client example

This read-only Node.js example checks public service information from [High Point Services](https://hp-handy.com/) in Washington state. It sends MCP requests over Streamable HTTP.

## Drywall repair after a leak in Lynnwood, WA

For [repairs after water damage](https://hp-handy.com/services/drywall-painting/water-damage-restoration/), the leak needs to be fixed and the area dry. The size of the damaged section and the amount of texture and paint to match affect the scope. Emergency water extraction falls outside this service.

## Run the example

Use Node.js 22 or later with an internet connection. The client has no package dependencies. Run this command in the folder containing [example.mjs](./example.mjs).

```sh
node example.mjs
```

The client connects only to `https://hp-handy.com/mcp`. It accepts no arguments and rejects redirects. It uses the JSON responses from this endpoint.

1. Send `initialize` with protocol version `2025-11-25`, then `notifications/initialized`.
2. Read `tools/list` and check the read-only annotation before calling a tool.
3. Call `check_service_area` with `{"zip":"98201"}`. A `listed` result identifies Everett by ZIP code. The company still needs to confirm the specific location and type of work.
4. If the server advertises `answer_service_question`, call it with the fixed question below. Earlier versions such as 1.4.0 finish after the coverage check.

```json
{
  "question": "The upstairs leak is fixed and the wall downstairs is dry. How much should I budget to repair one section in Seattle?"
}
```

The repair question concerns a section of drywall in Seattle after the leak has been fixed. It’s independent of the Everett coverage check.

The script prints JSON with the server version and `coverage`. When available, `service` includes the question, `status`, `answer`, `follow_up` and `source`. Use the linked source to check scope and pricing. A budget is preliminary.

## Homeowner questions

- [Water damage repairs in Lynnwood](https://hp-handy.com/questions/#restore)
- [Ceiling stains after a roof repair in Everett](https://hp-handy.com/questions/#ring)

[Browse the questions](https://hp-handy.com/questions/) or use MCP `resources/read` with the full URL of the [Markdown guide](https://hp-handy.com/questions.md) or [JSON catalog](https://hp-handy.com/questions.json). The JSON field `alternativePhrasings` groups related searches under one answer. Use the record’s `url` to cite it. The [Schema.org feed](https://hp-handy.com/feeds/questions.jsonl) contains one question and its answer per line.

## Public references

- [Service descriptions](https://hp-handy.com/services.md) and [coverage](https://hp-handy.com/service-areas.md)
- [Pricing and estimate guidance](https://hp-handy.com/pricing.md)
- [Server documentation](https://hp-handy.com/docs/) and [MCP server card](https://hp-handy.com/.well-known/mcp/server-card.json)
- [Latest High Point Services entry in the official MCP Registry](https://registry.modelcontextprotocol.io/v0.1/servers/com.hp-handy%2Fhomepage/versions/latest)
