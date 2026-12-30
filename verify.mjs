import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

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
const editorialForms = [
  '.github/editorial/propuesta.yml',
  '.github/editorial/actualizacion.yml',
  '.github/editorial/correccion.yml',
];
const files = [
  ...data.keys(),
  ...editorialForms,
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
const directories = new Set(['.github', '.github/workflows', '.github/editorial']);

function checkTree(prefix, remaining) {
  for (const entry of readdirSync(join(root, prefix), { withFileTypes: true })) {
    const path = prefix + entry.name;
    if (entry.isSymbolicLink()) throw new Error();
    if (path === '.git' && (entry.isDirectory() || entry.isFile())) continue;

    if (directories.has(path)) {
      if (!entry.isDirectory()) throw new Error();
      checkTree(path + '/', remaining);
    } else if (!entry.isFile() || !remaining.delete(path)) {
      throw new Error();
    }
  }
}

function verify() {
  const remaining = new Set(files);
  checkTree('', remaining);
  if (remaining.size || !readFileSync(join(root, 'AGENTS.md'), 'utf8').trim()) throw new Error();

  for (const [name, expected] of data) {
    const file = join(root, name);
    if (statSync(file).size !== expected.length || !readFileSync(file).equals(expected)) {
      throw new Error();
    }
  }
}

function git(...args) {
  return execFileSync('git', ['--no-replace-objects', ...args], {
    cwd: root,
    env: { ...process.env, GIT_NO_LAZY_FETCH: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
    encoding: 'utf8',
  });
}

function checkCommit(commit, baseline) {
  const remaining = new Set(files);
  const blobs = new Map();
  for (const entry of git('ls-tree', '-rtz', commit).split('\0').slice(0, -1)) {
    const tab = entry.indexOf('\t');
    const path = entry.slice(tab + 1);
    const [mode, type, id] = entry.slice(0, tab).split(' ');
    if (mode === '040000' && type === 'tree' && directories.has(path)) continue;
    if (mode !== '100644' || type !== 'blob' || !remaining.delete(path)) throw new Error();
    blobs.set(path, id);
  }
  // The base for the initial rollout predates the agent policy.
  if (!baseline) remaining.delete('AGENTS.md');
  if (!baseline && editorialForms.every((path) => remaining.has(path))) {
    for (const path of editorialForms) remaining.delete(path);
  }
  if (remaining.size) throw new Error();
  const agents = blobs.get('AGENTS.md');
  if (agents && !git('cat-file', 'blob', agents).trim()) throw new Error();
  for (const [path, expected] of data) {
    const id = blobs.get(path);
    if (baseline ? id !== baseline.get(path) : git('cat-file', 'blob', id) !== expected.toString()) {
      throw new Error();
    }
  }
  return blobs;
}

function verifyHistory(base) {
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
    if (commit) checkCommit(commit, baseline);
  }
}

try {
  const args = process.argv.slice(2);
  verify();
  if (args.length) {
    if (args.length !== 2 || args[0] !== '--history') throw new Error();
    verifyHistory(args[1]);
  }
  console.log('Registro válido.');
} catch {
  console.error('El repositorio no cumple el contrato del registro.');
  process.exitCode = 1;
}
