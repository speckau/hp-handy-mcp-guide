#!/usr/bin/env node
// High Point Services • Node.js 22+. This file runs on its own.
const origin = 'https://hp-handy.com';
const usage = `High Point Services | Public information

  node hp-services.mjs company
  node hp-services.mjs questions "water damage"
  node hp-services.mjs --help

Use service keywords only. Search runs locally on the public question catalog.
Results are JSON. No login or API key is required.`;

async function read(path) {
  const response = await fetch(origin + path, {
    headers: { Accept: 'application/json' },
    redirect: 'error',
    credentials: 'omit',
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.json();
}

const normalize = text => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

async function search(query) {
  const catalog = await read('/questions.json');
  if (catalog?.url !== origin + '/questions/' || !Array.isArray(catalog.questions)) {
    throw new Error('Unexpected question catalog');
  }
  const words = query.split(' ');
  const matches = [];
  for (const item of catalog.questions) {
    const { question, answer, followUp, url, serviceUrl, service, alternativePhrasings } = item;
    if (!url.startsWith(catalog.url + '#') || !serviceUrl.startsWith(origin + '/')) {
      throw new Error('Unexpected source URL');
    }
    const forms = [question, service, ...alternativePhrasings].map(normalize);
    const terms = new Set(forms.join(' ').split(' '));
    if (!words.every(word => terms.has(word))) continue;
    const rank = forms.includes(query) ? 2 : forms.some(form => form.includes(query)) ? 1 : 0;
    matches.push({ rank, result: { question, answer, followUp, url, serviceUrl } });
  }
  matches.sort((a, b) => b.rank - a.rank);
  return { source: catalog.url, updated: catalog.updated, total: matches.length,
    results: matches.slice(0, 5).map(match => match.result) };
}

const [command, ...args] = process.argv.slice(2);
const query = normalize(args.join(' '));
try {
  if (!args.length && (command === undefined || command === '--help' || command === '-h')) {
    console.log(usage);
  } else if (command === 'company' && !args.length) {
    const company = await read('/company.json');
    if (company?.url !== origin + '/' || !company.name) throw new Error('Unexpected company record');
    console.log(JSON.stringify(company, null, 2));
  } else if (command === 'questions' && query && query.length <= 160) {
    console.log(JSON.stringify(await search(query), null, 2));
  } else {
    console.error(usage);
    process.exitCode = 2;
  }
} catch {
  console.error('Could not load or verify the public record. Check https://hp-handy.com/docs/ and retry.');
  process.exitCode = 1;
}
