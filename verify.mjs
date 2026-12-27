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

function checkTree(prefix, remaining) {
  for (const entry of readdirSync(join(root, prefix), { withFileTypes: true })) {
    const path = prefix + entry.name;
    if (entry.isSymbolicLink()) throw new Error();
    if (path === '.git' && (entry.isDirectory() || entry.isFile())) continue;

    if (path === '.github' || path === '.github/workflows') {
      if (!entry.isDirectory()) throw new Error();
      checkTree(path + '/', remaining);
    } else if (!entry.isFile() || !remaining.delete(path)) {
      throw new Error();
    }
  }
}

function verify() {
  const remaining = new Set([
    ...data.keys(),
    'verify.mjs',
    'README.md',
    'SECURITY.md',
    'CONTRIBUTING.md',
    'LICENSE',
    '.github/CODEOWNERS',
    '.github/pull_request_template.md',
    '.github/workflows/validate.yml',
  ]);
  checkTree('', remaining);
  if (remaining.size) throw new Error();

  for (const [name, expected] of data) {
    const file = join(root, name);
    if (statSync(file).size !== expected.length || !readFileSync(file).equals(expected)) {
      throw new Error();
    }
  }
}

try {
  verify();
  console.log('Registro válido.');
} catch {
  console.error('El repositorio no cumple el contrato del registro.');
  process.exitCode = 1;
}
