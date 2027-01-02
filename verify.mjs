import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { checkGuideVersions, collectGuides, guidePath, readGuide } from './v1/guide.validation.mts';
import { CardError, cardPath, parseCard } from './cards.mjs';
import { CardV1Error, cardV1Validation, checkV1Collection, schemaValidation } from './v1/validation.mts';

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
  'cards.mjs',
  'README.md',
  'SECURITY.md',
  'CONTRIBUTING.md',
  'LICENSE',
  '.github/CODEOWNERS',
  '.github/pull_request_template.md',
  '.github/workflows/validate.yml',
];
const retiredSchema = 'v3/schema.json';
const originalSchemaBlob = '1bd597e3c453860aaca652b29f9f9d6fc9572f67';
const v1Path = 'v1/schema.json';
const v1ValidatorPath = 'v1/validation.mts';
const guideSchemaPath = 'v1/guide.schema.json';
const guideValidatorPath = 'v1/guide.validation.mts';
const previousGuideDigest = '59d44b5f5fdc7592ca97733ab07c967edbeb5aaa84f5c3ae1b3757375c3e376d';
const guideDigest = 'cce5383aafd773edd4fc75281d24c3207ce1df5915402bc961003b594fbb502c';
const activeDigest = 'fabc9e96e6db7ef5c94751b18d71a122201fbc9a977e4a496758525a53590514';
const marker = 'v1/organization.schema.json';
const organizationDigest = '3624853aa773c58c492ceed8a79d1f708077ef385216254841a28b0999e93722';
const organizationPath = /^organizaciones\/[a-z0-9]+(-[a-z0-9]+)*\.json$/;
const optionalFiles = new Set(['verify.test.mjs', marker]);
const directories = new Set([
  '.agents', '.agents/skills', '.agents/skills/brechas-editorial',
  '.github', '.github/workflows', '.github/editorial', 'docs', 'fichas', 'guias', 'v1',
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

function checkTree(prefix, remaining, cards, guides, catalog) {
  for (const entry of readdirSync(join(root, prefix), { withFileTypes: true })) {
    const path = prefix + entry.name;
    if (entry.isSymbolicLink()) throw new Error();
    if (path === '.git' && (entry.isDirectory() || entry.isFile())) continue;

    if (directories.has(path) || path === 'organizaciones') {
      if (!entry.isDirectory()) throw new Error();
      if (path === 'organizaciones') catalog.directory = true;
      checkTree(path + '/', remaining, cards, guides, catalog);
    } else if (entry.isFile() && path === marker) {
      catalog.enabled = true;
    } else if (entry.isFile() && organizationPath.test(path)) {
      catalog.paths.push(path);
    } else if (entry.isFile() && cardPath.test(path)) {
      cards.push(path);
    } else if (entry.isFile() && guidePath.test(path)) {
      guides.push(path);
    } else if (!entry.isFile() || (!optionalFiles.has(path) && !remaining.delete(path))) {
      throw new Error();
    }
  }
}

function readCatalog({ enabled, directory, paths }, read) {
  if (!enabled) {
    if (directory || paths.length) throw new CardError(`Falta ${marker} para usar organizaciones.`);
    return;
  }
  const bytes = read(marker);
  if (sha256(bytes) !== organizationDigest) throw new CardError(`Revisa ${marker}: contrato incorrecto.`);
  const schema = JSON.parse(bytes);
  const { issue, inspect } = schemaValidation(schema);
  const catalog = new Map();
  for (const path of paths) {
    const org = parseCard(read(path));
    if (issue(schema, org, 'organización') || path !== `organizaciones/${org.id}.json`) {
      throw new CardError('Revisa los campos de la organización y la coincidencia del archivo con id.');
    }
    inspect(org, schema, false);
    catalog.set(org.id, org);
  }
  return catalog;
}

function resolveCard(card, catalog, path, previous, embedded) {
  if (card && Object.hasOwn(card, 'organizationIds')) {
    const { organizationIds: ids, ...rest } = card;
    if (!catalog || Object.hasOwn(rest, 'organizations') || !Array.isArray(ids) || !ids.length ||
        new Set(ids).size !== ids.length || ids.some((id) => !catalog.has(id))) {
      throw new CardError('Usa organizationIds solo con catálogo, sin organizations y con identificadores existentes y únicos.');
    }
    return { ...rest, organizations: ids.map((id) => catalog.get(id)) };
  }
  if (catalog && previous.some((paths) => !paths.has(path))) {
    throw new CardError('Para fichas nuevas o ya vinculadas, usa organizationIds en vez de organizations. Busca los identificadores en organizaciones/.');
  }
  embedded.add(path);
  if (catalog && Array.isArray(card?.organizations)) {
    for (const org of card.organizations) {
      if (catalog.has(org?.id) && !isDeepStrictEqual(org, catalog.get(org.id))) {
        throw new CardError('Los datos de organizations deben coincidir con el catálogo para el mismo id.');
      }
    }
  }
  return card;
}

function warnAliases(catalog, entries) {
  const names = new Map();
  function check({ id, name }) {
    if (!id) return;
    const key = name.normalize('NFKD').toLowerCase().replace(/\p{Default_Ignorable_Code_Point}|[^\p{L}\p{N}]/gu, '');
    if (names.has(key) && names.get(key) !== id) {
      console.warn('Posible alias: revisa los nombres equivalentes con distintos id. Pueden ser homónimos.');
      return true;
    }
    names.set(key, id);
  }
  for (const org of catalog.values()) if (check(org)) return;
  for (const entry of entries) if (entry.organizations.some(check)) return;
}

function collect(paths, read, proposal, v1, catalog, previous = []) {
  const references = new Map();
  const embedded = new Set();
  const entries = paths.sort().map((path) => {
    const raw = parseCard(read(path));
    const entry = v1.read(path, resolveCard(raw, catalog, path, previous, embedded), proposal);
    if (raw.organizationIds) references.set(entry.id, raw.organizationIds);
    return entry;
  });
  return { entries, references, embedded, pending: checkV1Collection(entries, proposal) };
}

function checkGuideSchema(bytes, allowPrevious = false) {
  const digest = sha256(bytes);
  if (digest === guideDigest || (allowPrevious && digest === previousGuideDigest)) return digest;
  throw new CardError(`Revisa ${guideSchemaPath}: no coincide con el contrato v1 de guías.`);
}

function verify(proposal, base) {
  const remaining = new Set([...files, v1Path, v1ValidatorPath, guideSchemaPath, guideValidatorPath]);
  const cards = [];
  const guides = [];
  const config = { paths: [] };
  checkTree('', remaining, cards, guides, config);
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
  const catalog = readCatalog(config, read);
  const previous = base ? [verifyHistory(base, proposal, catalog)] : localHistory(cards, catalog);
  const result = collect(cards, read, proposal, v1, catalog, previous);
  if (catalog) warnAliases(catalog, result.entries);
  return { ...result, catalog };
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

function runGit(args, input) {
  return execFileSync('git', ['--no-replace-objects', ...args], {
    cwd: root,
    env: { ...process.env, GIT_NO_LAZY_FETCH: '1' },
    input,
    stdio: [input ? 'pipe' : 'ignore', 'pipe', 'pipe'],
    maxBuffer: 16 * 1024 * 1024,
  });
}

function gitBytes(...args) {
  return runGit(args);
}

function readBlobs(blobs, paths) {
  const files = new Map();
  for (let i = 0; i < paths.length; i += 128) {
    const batch = paths.slice(i, i + 128);
    const input = batch.map((path) => `${blobs.get(path)}\n`).join('');
    const data = runGit(['cat-file', '--batch'], input);
    let offset = 0;
    for (const path of batch) {
      const end = data.indexOf(10, offset);
      const header = data.toString('utf8', offset, end);
      const size = Number(header.split(' ')[2]);
      if (end < 0 || !Number.isSafeInteger(size) || size < 0 || header !== `${blobs.get(path)} blob ${size}`) {
        throw new Error();
      }
      offset = end + 1 + size;
      if (data[offset] !== 10 || files.has(path)) throw new Error();
      files.set(path, data.subarray(end + 1, offset));
      offset++;
    }
    if (offset !== data.length) throw new Error();
  }
  return files;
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

function checkVersions({ commit: base, entries: previous, references: priorRefs }, entries, references) {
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
    // A catalog-only correction needs human review, not a rewrite of unchanged references.
    if (references.has(entry.id) && isDeepStrictEqual(priorRefs.get(entry.id), references.get(entry.id)) &&
        !isDeepStrictEqual(prior.organizations, entry.organizations)) {
      console.log(`Cambio en el catálogo: renueva la revisión de fichas/${entry.id}.json.`);
      if (isDeepStrictEqual({ ...prior, organizations: entry.organizations }, entry)) continue;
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

function checkCommit(commit, baseline, proposal, head = false, previous = []) {
  const remaining = new Set(files);
  const initialDrafts = !head && commit === '502e1dffd264acd8dd32e078cecc01cfd2bb2db7';
  if (initialDrafts) remaining.add('guides.mjs');
  const blobs = new Map();
  const cards = [];
  const paths = [];
  const config = { paths: [] };
  for (const entry of git('ls-tree', '-rtz', commit).split('\0').slice(0, -1)) {
    const tab = entry.indexOf('\t');
    const path = entry.slice(tab + 1);
    const [mode, type, id] = entry.slice(0, tab).split(' ');
    if (mode === '040000' && type === 'tree' && path === 'organizaciones') {
      config.directory = true;
      continue;
    }
    if (mode === '040000' && type === 'tree' && (directories.has(path) || (!head && path === 'v3'))) continue;
    if (mode !== '100644' || type !== 'blob') throw new Error();
    if (!head && path === retiredSchema) {
      if (baseline?.blobs.has('cards.mjs')) {
        const changes = git('diff-tree', '--root', '-m', '-r', '--no-commit-id', '--name-only', commit, '--', path);
        if (changes) throw new Error();
      } else if (baseline && id !== originalSchemaBlob) throw new Error();
    } else if (!head && retiredForms.includes(path)) {
      if (baseline && baseline.blobs.get(path) !== id) throw new Error();
    } else if (cardPath.test(path)) cards.push(path);
    else if (organizationPath.test(path)) config.paths.push(path);
    else if (guidePath.test(path)) paths.push(path);
    else if (!optionalFiles.has(path) && path !== v1Path && path !== v1ValidatorPath &&
      path !== guideSchemaPath && path !== guideValidatorPath && !remaining.delete(path)) throw new Error();
    blobs.set(path, id);
  }
  if (!baseline) remaining.delete('AGENTS.md');
  if (!head) {
    for (const path of [editorialSkill, methodology]) {
      if (!baseline?.blobs.has(path)) remaining.delete(path);
    }
  }
  const hasGuides = blobs.has(guideSchemaPath);
  if (hasGuides !== blobs.has(guideValidatorPath) ||
      (!hasGuides && (head || baseline?.blobs.has(guideSchemaPath) || (paths.length && !initialDrafts)))) throw new Error();
  if (hasGuides) {
    const digest = checkGuideSchema(gitBytes('cat-file', 'blob', blobs.get(guideSchemaPath)), !head);
    // An earlier branch may carry the old schema, but no commit may restore it.
    if (baseline && digest === previousGuideDigest &&
        git('diff-tree', '--root', '-m', '-r', '--no-commit-id', '--name-only', commit, '--', guideSchemaPath)) {
      throw new CardError(`Conserva la versión vigente de ${guideSchemaPath}.`);
    }
  }
  const forms = retiredForms.filter((path) => blobs.has(path));
  if (forms.length && forms.length !== retiredForms.length) throw new Error();
  if (!baseline && !cards.length && !paths.length && !blobs.has(retiredSchema) && !blobs.has(v1Path)) {
    remaining.delete('cards.mjs');
  }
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
  if (head) checkAdditions(baseline.blobs, blobs, cards);
  config.enabled = blobs.has(marker);
  const batch = readBlobs(blobs, [...config.paths, ...cards, ...paths]);
  const read = (path) => batch.get(path) ?? gitBytes('cat-file', 'blob', blobs.get(path));
  const requireV1 = head || cards.length || hasGuides || config.enabled || (baseline?.v1 && !initialDrafts);
  const v1 = blobs.has(v1Path) && readV1Schema(read(v1Path), requireV1);
  if (v1 ? !blobs.has(v1ValidatorPath) : requireV1 || blobs.has(v1ValidatorPath)) throw new Error();
  if (!v1 && blobs.has('cards.mjs') && !blobs.has(retiredSchema)) throw new Error();
  const catalog = readCatalog(config, read);
  const guideEntry = (path) => {
    const entry = parseCard(read(path));
    return initialDrafts ? { ...entry, kind: 'situation', dataCategories: [] } : entry;
  };
  if (baseline && !head) {
    const embedded = new Set();
    for (const path of cards) {
      const raw = parseCard(read(path), true);
      v1.checkHistorical(resolveCard(raw, catalog, path, previous, embedded));
    }
    for (const path of paths) {
      if (baseline.blobs.get(path) !== blobs.get(path)) readGuide(path, guideEntry(path));
    }
    return { catalog, embedded };
  }
  const { entries, references, embedded } = collect(cards, read, proposal, v1, catalog, previous);
  const guides = collectGuides(paths, guideEntry);
  if (head && cards.some((path) => !baseline.blobs.has(path))) {
    for (const ids of baseline.references.values()) {
      if (ids.some((id) => !isDeepStrictEqual(baseline.catalog.get(id), catalog?.get(id)))) {
        throw new CardError('Propón la corrección del catálogo que afecta a otras fichas en otra PR.');
      }
    }
  }
  if (head && !proposal) {
    checkVersions(baseline, entries, references);
    checkGuideVersions(baseline.guides, guides);
  }
  return { commit, blobs, entries, references, embedded, catalog, guides, v1: Boolean(v1) };
}

// Compare uncommitted cards with both the tracking branch and any migration at HEAD.
function localHistory(cards, catalog) {
  if (!existsSync(join(root, '.git'))) return [];
  const refs = ['refs/remotes/upstream/main', 'refs/remotes/origin/main'];
  const available = git('for-each-ref', '--format=%(refname)', ...refs).split('\n');
  const official = refs.find((ref) => available.includes(ref));
  const wanted = new Set(cards);
  return [official, 'HEAD'].filter(Boolean).map((ref) => {
    const embedded = new Set();
    const blobs = new Map();
    for (const row of git('ls-tree', '-rz', ref, '--', marker, 'fichas').split('\0')) {
      const [info, path] = row.split('\t');
      if (!catalog && path === marker) throw new CardError(`Conserva ${marker} una vez activado.`);
      if (catalog && wanted.has(path)) blobs.set(path, info.split(' ')[2]);
    }
    for (const [path, bytes] of readBlobs(blobs, [...blobs.keys()])) {
      if (!Object.hasOwn(parseCard(bytes), 'organizationIds')) embedded.add(path);
    }
    return embedded;
  });
}

function verifyHistory(base, proposal, workingCatalog) {
  const head = git('rev-parse', '--verify', 'HEAD').trim();
  if (base.length !== head.length || !/^[a-f0-9]+$/i.test(base)) throw new Error();
  if (git('rev-parse', '--is-shallow-repository').trim() !== 'false') throw new Error();
  if (git('cat-file', '-t', base).trim() !== 'commit') throw new Error();
  git('merge-base', '--is-ancestor', base, head);
  const objects = git('rev-list', '--objects', '--no-object-names', '--missing=print', head);
  if (objects.includes('?')) throw new Error();
  git('fsck', '--full', '--no-reflogs', '--no-dangling', head);
  const baseline = checkCommit(base);
  const embedded = new Map([[base, baseline.embedded]]);
  const enabled = new Set();
  if (baseline.catalog) enabled.add(base);
  for (const line of git('rev-list', '--parents', '--reverse', '--topo-order', `${base}..${head}`).trim().split('\n')) {
    if (!line) continue;
    const [commit, ...parents] = line.split(' ');
    // A merge cannot restore embedded data after migration on either branch.
    const previous = parents.map((parent) => embedded.get(parent) ?? baseline.embedded);
    previous.push(baseline.embedded);
    const state = checkCommit(commit, baseline, proposal, commit === head, previous);
    embedded.set(commit, state.embedded);
    const { catalog } = state;
    if (catalog) enabled.add(commit);
    else if (parents.some((parent) => enabled.has(parent))) throw new CardError(`Conserva ${marker} una vez activado.`);
  }
  if (!workingCatalog && enabled.has(head)) throw new CardError(`Conserva ${marker} una vez activado.`);
  return embedded.get(head);
}

try {
  const args = process.argv.slice(2);
  const proposal = args[0] === '--proposal';
  if (proposal) args.shift();
  if (args.length && (args.length !== 2 || args[0] !== '--history' || !args[1])) throw new Error();
  const { pending } = verify(proposal, args[1]);
  if (proposal) reportProposal(pending);
  else console.log('Registro válido.');
} catch (error) {
  console.error(error instanceof CardError || error instanceof CardV1Error
    ? error.message : 'El repositorio no cumple el contrato del registro.');
  process.exitCode = 1;
}
