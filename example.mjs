// Run with Node.js 22 or later. This example uses one fixed public endpoint.
if (process.argv.length !== 2) {
  console.error('Usage: node example.mjs');
  process.exit(1);
}

const endpoint = 'https://hp-handy.com/mcp';
const protocolVersion = '2025-11-25';
const question = 'The upstairs leak is fixed and the wall downstairs is dry. How much should I budget to repair one section in Seattle?';
let nextId = 1;

async function rpc(method, params = {}) {
  const notification = method === 'notifications/initialized';
  const id = notification ? undefined : nextId++;
  const response = await fetch(endpoint, {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
    headers: {
      Accept: 'application/json, text/event-stream',
      'Content-Type': 'application/json',
      ...(method === 'initialize' ? {} : { 'MCP-Protocol-Version': protocolVersion })
    },
    body: JSON.stringify({ jsonrpc: '2.0', id, method, params })
  });

  if (!response.ok) throw new Error(method + ' returned HTTP ' + response.status);
  if (notification) {
    if (response.status !== 202) throw new Error('Unexpected notification response');
    return;
  }

  const reply = await response.json();
  if (reply?.jsonrpc !== '2.0' || reply.id !== id || !reply.result || reply.error) {
    throw new Error('Invalid or unsuccessful reply to ' + method);
  }
  return reply.result;
}

async function main() {
  const server = await rpc('initialize', {
    protocolVersion,
    capabilities: {},
    clientInfo: { name: 'hp-handy-public-example', version: '1.0.0' }
  });
  if (server.protocolVersion !== protocolVersion ||
      server.serverInfo?.name !== 'com.hp-handy/homepage') {
    throw new Error('Unexpected server or protocol version');
  }
  await rpc('notifications/initialized');
  const { tools } = await rpc('tools/list');

  async function read(name, args) {
    const tool = tools.find(item => item.name === name);
    if (tool?.annotations?.readOnlyHint !== true) throw new Error('Expected read-only tool ' + name);
    const result = await rpc('tools/call', { name, arguments: args });
    if (result.isError || !result.structuredContent) throw new Error('No public result from ' + name);
    return result.structuredContent;
  }

  const { zip, status, locations, source, note } = await read('check_service_area', { zip: '98201' });
  const output = { version: server.serverInfo.version, coverage: { zip, status, locations, source, note } };
  if (tools.some(tool => tool.name === 'answer_service_question')) {
    const reply = await read('answer_service_question', { question });
    output.service = { question, status: reply.status, answer: reply.answer,
      follow_up: reply.follow_up, source: reply.source };
  }
  console.log(JSON.stringify(output, null, 2));
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
