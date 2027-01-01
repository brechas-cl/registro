import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { checkGuideVersions, collectGuides, guidePath, readGuide } from './v1/guide.validation.mts';
import { CardError, cardPath, checkCollection, checkHistoricalCard, parseCard, readCard, schema } from './cards.mjs';
import { CardV1Error, cardV1Validation, checkV1Collection } from './v1/validation.mts';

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
const editorialSkill = '.agents/skills/brechas-editorial/SKILL.md';
const methodology = 'docs/metodologia.md';
const requiredTextFiles = ['AGENTS.md', editorialSkill, methodology];
const files = [
  ...data.keys(),
  ...requiredTextFiles,
  'verify.mjs',
  'README.md',
  'SECURITY.md',
  'CONTRIBUTING.md',
  'LICENSE',
  '.github/CODEOWNERS',
  '.github/pull_request_template.md',
  '.github/workflows/validate.yml',
];
const v3Path = 'v3/schema.json';
const production = ['cards.mjs', v3Path];
const v1Path = 'v1/schema.json';
const v1ValidatorPath = 'v1/validation.mts';
const guideSchemaPath = 'v1/guide.schema.json';
const guideValidatorPath = 'v1/guide.validation.mts';
const guideDigest = '59d44b5f5fdc7592ca97733ab07c967edbeb5aaa84f5c3ae1b3757375c3e376d';
const activeDigest = 'fabc9e96e6db7ef5c94751b18d71a122201fbc9a977e4a496758525a53590514';
const optionalFiles = new Set(['verify.test.mjs']);
const retiredSnapshots = ['v3/registry.json', 'v3/manifest.json'];
const initialEmptyTrees = new Set([
  '6d1215ae02fae30a8a09da310fc017eea239d629',
  'fd82088a84767128b6333e1fdc0d7b85a07acd8d',
]);
const directories = new Set([
  '.agents', '.agents/skills', '.agents/skills/brechas-editorial',
  '.github', '.github/workflows', '.github/editorial', 'docs', 'fichas', 'guias', 'v1', 'v3',
]);

function readV1Schema(bytes, required) {
  if (sha256(bytes) === activeDigest) {
    return cardV1Validation(JSON.parse(bytes.toString('utf8')));
  }
  if (required) throw new CardError(`Revisa ${v1Path}: no coincide con el contrato v1 activo.`);
  try {
    JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    throw new CardError(`Revisa ${v1Path}: debe contener JSON válido en UTF-8.`);
  }
}

function checkTree(prefix, remaining, cards, guides) {
  for (const entry of readdirSync(join(root, prefix), { withFileTypes: true })) {
    const path = prefix + entry.name;
    if (entry.isSymbolicLink()) throw new Error();
    if (path === '.git' && (entry.isDirectory() || entry.isFile())) continue;

    if (directories.has(path)) {
      if (!entry.isDirectory()) throw new Error();
      checkTree(path + '/', remaining, cards, guides);
    } else if (entry.isFile() && cardPath.test(path)) {
      cards.push(path);
    } else if (entry.isFile() && guidePath.test(path)) {
      guides.push(path);
    } else if (!entry.isFile() || (!optionalFiles.has(path) && !remaining.delete(path))) {
      throw new Error();
    }
  }
}

function collect(paths, read, proposal, v1) {
  const entries = paths.sort().map((path) => v1
    ? v1.read(path, parseCard(read(path)), proposal)
    : readCard(path, read(path)));
  if (v1) return { entries, pending: checkV1Collection(entries, proposal) };
  checkCollection(entries, proposal);
  return { entries, pending: [] };
}

function checkGuideSchema(bytes) {
  if (sha256(bytes) !== guideDigest) throw new CardError(`Revisa ${guideSchemaPath}: no coincide con el contrato v1 de guías.`);
}

function verify(proposal, writeSchema) {
  const remaining = new Set([...files, ...production, v1Path, v1ValidatorPath, guideSchemaPath, guideValidatorPath]);
  const cards = [];
  const guides = [];
  checkTree('', remaining, cards, guides);
  if (remaining.size) throw new Error();
  for (const path of requiredTextFiles) {
    if (!readFileSync(join(root, path), 'utf8').trim()) throw new Error();
  }

  for (const [name, expected] of data) {
    const file = join(root, name);
    if (statSync(file).size !== expected.length || !readFileSync(file).equals(expected)) {
      throw new Error();
    }
  }
  const read = (path) => readFileSync(join(root, path));
  const v1 = readV1Schema(read(v1Path), true);
  checkGuideSchema(read(guideSchemaPath));
  collectGuides(guides, (path) => parseCard(read(path)));
  const file = join(root, v3Path);
  if (writeSchema) writeFileSync(file, canonical(schema));
  if (!readFileSync(file).equals(canonical(schema))) {
    throw new CardError('El esquema no coincide con el contrato. Mantenimiento: ejecuta node verify.mjs --schema.');
  }
  return collect(cards, read, proposal, v1);
}

function reportProposal(fields) {
  const message = fields.length ? [
    'Propuesta válida. Puedes pedir revisión. La integración está pendiente.',
    'Falta completar o comprobar: ' + fields.map((field) => `\`${field}\``).join(', ') + '.',
    'Mantenimiento ayuda a completar las referencias y confirma la fecha de publicación. No inventes datos.',
    'Guarda los cambios en la misma rama para repetir la comprobación.',
  ].join('\n\n') : 'Propuesta válida. Con la PR lista para revisión se comprobará la integración.';
  console.log(message);
  const { GITHUB_OUTPUT, GITHUB_STEP_SUMMARY } = process.env;
  if (GITHUB_STEP_SUMMARY) appendFileSync(GITHUB_STEP_SUMMARY, `${message}\n`);
  if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, `ready=${fields.length === 0}\n`);
}

function gitBytes(...args) {
  return execFileSync('git', ['--no-replace-objects', ...args], {
    cwd: root,
    env: { ...process.env, GIT_NO_LAZY_FETCH: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 16 * 1024 * 1024,
  });
}

function git(...args) {
  return gitBytes(...args).toString('utf8');
}

function checkAdditions(previous, current, cards) {
  const added = cards.filter((path) => !previous.has(path));
  if (added.length > 1) throw new CardError('Propón un solo incidente nuevo por PR.');
  if (!added.length) return;
  for (const [path, id] of previous) {
    if (!cardPath.test(path)) continue;
    if (!current.has(path)) {
      throw new CardError('Conserva el nombre de la ficha al corregirla. Tramita los retiros por separado.');
    }
    if (current.get(path) !== id) {
      throw new CardError('Para un alta, edita solo la ficha nueva. Propón los cambios a otras fichas en otra PR.');
    }
  }
}

function checkVersions(base, previous, entries) {
  const active = new Map(previous.map((entry) => [entry.id, entry]));
  const sourceIds = new Map(previous.flatMap(({ sources }) => sources.map(({ url, id }) => [url, id])));
  for (const entry of entries) {
    if (entry.sources.some(({ url, id }) => sourceIds.has(url) && sourceIds.get(url) !== id)) {
      throw new CardError('Conserva el identificador de cada fuente ya citada.');
    }
    const prior = active.get(entry.id);
    const after = entry.changes ?? [];
    if (!prior) {
      if (after.length) throw new CardError('No copies el historial de otra versión al incorporar una ficha.');
      const path = `fichas/${entry.id}.json`;
      const removal = git('log', '--first-parent', '--diff-filter=D', '-1', '--format=%H', base, '--', path).trim();
      if (removal) {
        const removed = git('cat-file', 'blob', `${removal}^:${path}`);
        const { publishedOn } = JSON.parse(removed.replace(/^\uFEFF/, ''));
        if (!publishedOn || entry.publishedOn <= publishedOn) {
          throw new CardError('Ficha retirada: confirma una nueva fecha de publicación posterior a la anterior.');
        }
        console.log('Reincorporación: confirma la nueva revisión y deja el motivo público en el commit de integración.');
      }
      continue;
    }
    if (isDeepStrictEqual(prior, entry)) continue;
    const before = prior.changes ?? [];
    if (entry.publishedOn < prior.publishedOn || after.length <= before.length ||
        !isDeepStrictEqual(before, after.slice(0, before.length)) ||
        after.slice(before.length).some(({ date }) => date !== entry.publishedOn)) {
      throw new CardError('Agrega la corrección o actualización a changes con la fecha de esta versión.');
    }
  }
}

function checkCommit(commit, baseline, proposal, head = false) {
  const remaining = new Set([...files, ...production]);
  const initialDrafts = !head && commit === '502e1dffd264acd8dd32e078cecc01cfd2bb2db7';
  if (initialDrafts) remaining.add('guides.mjs');
  const blobs = new Map();
  const cards = [];
  const paths = [];
  for (const entry of git('ls-tree', '-rtz', commit).split('\0').slice(0, -1)) {
    const tab = entry.indexOf('\t');
    const path = entry.slice(tab + 1);
    const [mode, type, id] = entry.slice(0, tab).split(' ');
    if (mode === '040000' && type === 'tree' && directories.has(path)) continue;
    if (mode !== '100644' || type !== 'blob') throw new Error();
    if (!head && baseline && retiredSnapshots.includes(path)) {
      if (baseline.blobs.has('cards.mjs')) throw new Error();
    } else if (!head && retiredForms.includes(path)) {
      if (baseline && baseline.blobs.get(path) !== id) throw new Error();
    } else if (cardPath.test(path)) cards.push(path);
    else if (guidePath.test(path)) paths.push(path);
    else if (!optionalFiles.has(path) && path !== v1Path && path !== v1ValidatorPath &&
      path !== guideSchemaPath && path !== guideValidatorPath && !remaining.delete(path)) throw new Error();
    blobs.set(path, id);
  }
  // The base for the initial rollout predates the agent policy.
  if (!baseline) remaining.delete('AGENTS.md');
  // Earlier revisions may predate the skill or the methodology. HEAD must include both.
  if (!head) {
    for (const path of [editorialSkill, methodology]) {
      if (!baseline?.blobs.has(path)) remaining.delete(path);
    }
  }
  const hasGuides = blobs.has(guideSchemaPath);
  if (hasGuides !== blobs.has(guideValidatorPath) ||
      (!hasGuides && (head || baseline?.blobs.has(guideSchemaPath) || (paths.length && !initialDrafts)))) throw new Error();
  if (hasGuides) checkGuideSchema(gitBytes('cat-file', 'blob', blobs.get(guideSchemaPath)));
  const forms = retiredForms.filter((path) => blobs.has(path));
  if (forms.length && forms.length !== retiredForms.length) throw new Error();
  const legacy = !baseline && !cards.length && !paths.length && production.every((path) => remaining.has(path));
  if (legacy) for (const path of production) remaining.delete(path);
  if (remaining.size) throw new Error();
  for (const path of requiredTextFiles) {
    const id = blobs.get(path);
    if (id && !git('cat-file', 'blob', id).trim()) throw new Error();
  }
  for (const [path, expected] of data) {
    const id = blobs.get(path);
    if (baseline ? id !== baseline.blobs.get(path) : git('cat-file', 'blob', id) !== expected.toString()) {
      throw new Error();
    }
  }
  if (legacy) return { commit, blobs, entries: [], guides: new Map() };
  if (retiredSnapshots.some((path) => blobs.has(path))) {
    if (cards.length || paths.length || !initialEmptyTrees.has(git('rev-parse', `${commit}:v3`).trim())) throw new Error();
    return;
  }
  if (head) checkAdditions(baseline.blobs, blobs, cards);
  const read = (path) => gitBytes('cat-file', 'blob', blobs.get(path));
  const requireV1 = head || hasGuides || (baseline?.v1 && !initialDrafts);
  const v1 = blobs.has(v1Path) && readV1Schema(read(v1Path), requireV1);
  if (v1 ? !blobs.has(v1ValidatorPath) : requireV1 || blobs.has(v1ValidatorPath)) throw new Error();
  const guideEntry = (path) => {
    const entry = parseCard(read(path));
    return initialDrafts ? { ...entry, kind: 'situation', dataCategories: [] } : entry;
  };
  if (baseline && !head) {
    for (const path of cards) {
      if (baseline.blobs.get(path) === blobs.get(path)) continue;
      if (v1) v1.checkHistorical(parseCard(read(path), true));
      else checkHistoricalCard(read(path));
    }
    for (const path of paths) {
      if (baseline.blobs.get(path) !== blobs.get(path)) readGuide(path, guideEntry(path));
    }
    return;
  }
  if (head && !read(v3Path).equals(canonical(schema))) throw new CardError('Revisa v3/schema.json.');
  const { entries } = collect(cards, read, proposal, v1);
  const guides = collectGuides(paths, guideEntry);
  if (head && !proposal) {
    checkVersions(baseline.commit, baseline.entries, entries);
    checkGuideVersions(baseline.guides, guides);
  }
  return { commit, blobs, entries, guides, v1: Boolean(v1) };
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
    if (commit) checkCommit(commit, baseline, proposal, commit === head);
  }
}

try {
  const args = process.argv.slice(2);
  const proposal = args[0] === '--proposal';
  const writeSchema = args[0] === '--schema';
  if (proposal || writeSchema) args.shift();
  if (writeSchema && args.length) throw new Error();
  const { pending } = verify(proposal, writeSchema);
  if (args.length) {
    if (args.length !== 2 || args[0] !== '--history') throw new Error();
    verifyHistory(args[1], proposal);
  }
  if (proposal) reportProposal(pending);
  else console.log('Registro válido.');
} catch (error) {
  console.error(error instanceof CardError || error instanceof CardV1Error
    ? error.message : 'El repositorio no cumple el contrato del registro.');
  process.exitCode = 1;
}
