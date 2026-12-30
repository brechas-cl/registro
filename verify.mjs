import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { artifacts, CardError, cardPath, checkCollection, readCard } from './cards.mjs';

const root = import.meta.dirname;
const canonical = (value) => Buffer.from(JSON.stringify(value, null, 2) + '\n');
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

const registry = {
  version: 1,
  organizations: [],
  sources: [],
  incidents: [],
  history: [],
};
const registryBytes = canonical(registry);
const schemaBytes = canonical({
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  const: registry,
});
const manifestBytes = canonical({
  version: 1,
  files: {
    'registry.json': sha256(registryBytes),
    'schema.json': sha256(schemaBytes),
  },
});

const data = new Map([
  ['registry.json', registryBytes],
  ['schema.json', schemaBytes],
  ['manifest.json', manifestBytes],
]);
const retiredForms = [
  '.github/editorial/propuesta.yml',
  '.github/editorial/actualizacion.yml',
  '.github/editorial/correccion.yml',
];
const files = [
  ...data.keys(),
  'AGENTS.md',
  'verify.mjs',
  'README.md',
  'SECURITY.md',
  'CONTRIBUTING.md',
  'LICENSE',
  '.github/CODEOWNERS',
  '.github/pull_request_template.md',
  '.github/workflows/validate.yml',
];
const generated = [...artifacts([]).keys()];
const initialEmptyTree = '6d1215ae02fae30a8a09da310fc017eea239d629';
const production = ['cards.mjs', ...generated];
const directories = new Set(['.github', '.github/workflows', '.github/editorial', 'fichas', 'v3']);

function checkTree(prefix, remaining, cards) {
  for (const entry of readdirSync(join(root, prefix), { withFileTypes: true })) {
    const path = prefix + entry.name;
    if (entry.isSymbolicLink()) throw new Error();
    if (path === '.git' && (entry.isDirectory() || entry.isFile())) continue;

    if (directories.has(path)) {
      if (!entry.isDirectory()) throw new Error();
      checkTree(path + '/', remaining, cards);
    } else if (entry.isFile() && cardPath.test(path)) {
      cards.push(path);
    } else if (!entry.isFile() || !remaining.delete(path)) {
      throw new Error();
    }
  }
}

function collect(paths, read, proposal) {
  const entries = paths.sort().map((path) => readCard(path, read(path)));
  checkCollection(entries, proposal);
  return entries;
}

function verify(proposal, generate) {
  const remaining = new Set([...files, ...production]);
  const cards = [];
  checkTree('', remaining, cards);
  if (generate) for (const path of generated) remaining.delete(path);
  if (remaining.size || !readFileSync(join(root, 'AGENTS.md'), 'utf8').trim()) throw new Error();

  for (const [name, expected] of data) {
    const file = join(root, name);
    if (statSync(file).size !== expected.length || !readFileSync(file).equals(expected)) {
      throw new Error();
    }
  }
  const entries = collect(cards, (path) => readFileSync(join(root, path)), proposal);
  if (proposal) return;
  if (generate) mkdirSync(join(root, 'v3'), { recursive: true });
  for (const [path, bytes] of artifacts(entries)) {
    const file = join(root, path);
    if (generate) writeFileSync(file, bytes);
    if (!readFileSync(file).equals(bytes)) throw new CardError('Regenera la colección con node verify.mjs --generate.');
  }
}

function git(...args) {
  return execFileSync('git', ['--no-replace-objects', ...args], {
    cwd: root,
    env: { ...process.env, GIT_NO_LAZY_FETCH: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
}

function inheritsCollection(commit) {
  const parents = git('rev-list', '--parents', '-n', '1', commit).trim().split(' ').slice(1);
  return parents.some((parent) => !git('diff', '--name-only', parent, commit, '--', 'v3/'));
}

function checkCommit(commit, baseline, proposal, head = false) {
  const remaining = new Set([...files, ...production]);
  const blobs = new Map();
  const cards = [];
  for (const entry of git('ls-tree', '-rtz', commit).split('\0').slice(0, -1)) {
    const tab = entry.indexOf('\t');
    const path = entry.slice(tab + 1);
    const [mode, type, id] = entry.slice(0, tab).split(' ');
    if (mode === '040000' && type === 'tree' && directories.has(path)) continue;
    if (mode !== '100644' || type !== 'blob') throw new Error();
    if (!head && retiredForms.includes(path)) {
      if (baseline && baseline.blobs.get(path) !== id) throw new Error();
    } else if (cardPath.test(path)) cards.push(path);
    else if (!remaining.delete(path)) throw new Error();
    blobs.set(path, id);
  }
  // The base for the initial rollout predates the agent policy.
  if (!baseline) remaining.delete('AGENTS.md');
  const forms = retiredForms.filter((path) => blobs.has(path));
  if (forms.length && forms.length !== retiredForms.length) throw new Error();
  const legacy = !baseline && !cards.length && production.every((path) => remaining.has(path));
  if (legacy) for (const path of production) remaining.delete(path);
  if (remaining.size) throw new Error();
  const agents = blobs.get('AGENTS.md');
  if (agents && !git('cat-file', 'blob', agents).trim()) throw new Error();
  for (const [path, expected] of data) {
    const id = blobs.get(path);
    if (baseline ? id !== baseline.blobs.get(path) : git('cat-file', 'blob', id) !== expected.toString()) {
      throw new Error();
    }
  }
  if (legacy) return { blobs, entries: [] };
  if (!head && baseline && !baseline.blobs.has('cards.mjs') && !cards.length &&
      git('rev-parse', `${commit}:v3`).trim() === initialEmptyTree) return;
  if (head && cards.filter((path) => !baseline.blobs.has(path)).length > 1) {
    throw new CardError('Propón un solo incidente nuevo por PR.');
  }
  const read = (path) => Buffer.from(git('cat-file', 'blob', blobs.get(path)));
  const entries = collect(cards, read, proposal);
  if (!proposal || !inheritsCollection(commit)) {
    if (proposal) checkCollection(entries, false);
    for (const [path, bytes] of artifacts(entries)) {
      if (!read(path).equals(bytes)) throw new CardError('La colección no coincide con las fichas en un commit.');
    }
  }
  if (baseline && !proposal) {
    for (const entry of entries) {
      const previous = baseline.entries.find((item) => item.id === entry.id);
      if (!previous || isDeepStrictEqual(previous, entry)) continue;
      const before = previous.changes ?? [];
      const after = entry.changes ?? [];
      if (entry.publishedOn < previous.publishedOn || after.length <= before.length ||
          !isDeepStrictEqual(before, after.slice(0, before.length)) || after.at(-1).date !== entry.publishedOn) {
        throw new CardError('Agrega la corrección o actualización a changes con la fecha de esta versión.');
      }
    }
  }
  return { blobs, entries };
}

function verifyHistory(base, proposal) {
  const head = git('rev-parse', '--verify', 'HEAD').trim();
  if (base.length !== head.length || !/^[a-f0-9]+$/i.test(base)) throw new Error();
  if (git('rev-parse', '--is-shallow-repository').trim() !== 'false') throw new Error();
  if (git('cat-file', '-t', base).trim() !== 'commit') throw new Error();
  git('merge-base', '--is-ancestor', base, head);
  // Partial clones can treat missing objects as promised rather than corrupt.
  const objects = git('rev-list', '--objects', '--no-object-names', '--missing=print', head);
  if (objects.includes('?')) throw new Error();
  git('fsck', '--full', '--no-reflogs', '--no-dangling', head);
  const baseline = checkCommit(base);
  // Include every merged branch, even when the merge itself restores the contract.
  for (const commit of git('rev-list', `${base}..${head}`).trim().split('\n')) {
    if (commit) checkCommit(commit, baseline, proposal || commit !== head, commit === head);
  }
}

try {
  const args = process.argv.slice(2);
  const proposal = args[0] === '--proposal';
  const generate = args[0] === '--generate';
  if (proposal || generate) args.shift();
  if (generate && args.length) throw new Error();
  verify(proposal, generate);
  if (args.length) {
    if (args.length !== 2 || args[0] !== '--history') throw new Error();
    verifyHistory(args[1], proposal);
  }
  console.log(proposal ? 'Propuesta válida para discusión.' : 'Registro válido.');
} catch (error) {
  console.error(error instanceof CardError ? error.message : 'El repositorio no cumple el contrato del registro.');
  process.exitCode = 1;
}
