import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { collectGuides, readGuide } from './v1/guide.validation.mts';
import guideSchema from './v1/guide.schema.json' with { type: 'json' };
import { cardV1Validation, checkV1Collection } from './v1/validation.mts';
import schema from './v1/schema.json' with { type: 'json' };

const editorialSkill = '.agents/skills/brechas-editorial/SKILL.md';
const methodology = 'docs/metodologia.md';
const card = {
  title: 'Título', summary: 'Resumen', impactInChile: 'Alcance',
  organizations: [{ id: 'org', name: 'Organización' }],
  sources: [{
    id: 'source', title: 'Fuente', publisher: 'Emisor', url: 'https://source.test/',
    publishedOn: '2000-01-01', kind: 'original',
  }],
  facts: ['personal_data_breach', 'impact_in_chile'].map((fact) => ({ fact, sourceId: 'source' })),
  publishedOn: '2000-01-01', recommendedActions: [{ action: 'Acción', sourceId: 'source' }], uncertainty: 'Alcance',
};
const correction = { date: '2000-01-02', kind: 'correction', reason: 'Errata', scope: 'Título' };
const corrected = { ...card, title: 'Título corregido', publishedOn: correction.date, changes: [correction] };

function repository(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'registry-test-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const env = { PATH: process.env.PATH, HOME: cwd, GIT_CONFIG_NOSYSTEM: '1' };
  const git = (...args) => execFileSync('git', [
    '-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', ...args,
  ], { cwd, env, encoding: 'utf8' }).trim();
  git('init', '-q');
  for (const path of [
    'v1/guide.schema.json', 'v1/guide.validation.mts',
    'verify.mjs', 'cards.mjs', 'v1/schema.json', 'v1/validation.mts',
    'manifest.json', 'registry.json', 'schema.json',
    'AGENTS.md', editorialSkill, methodology, 'CONTRIBUTING.md', 'LICENSE', 'README.md', 'SECURITY.md', '.github/CODEOWNERS',
    '.github/pull_request_template.md', '.github/workflows/validate.yml',
  ]) {
    mkdirSync(join(cwd, dirname(path)), { recursive: true });
    copyFileSync(join(import.meta.dirname, path), join(cwd, path));
  }
  mkdirSync(join(cwd, 'fichas'));

  function commit(cards) {
    for (const [id, entry] of Object.entries(cards)) {
      const path = join(cwd, 'fichas', `${id}.json`);
      if (entry === null) rmSync(path);
      else writeFileSync(path, JSON.stringify(entry));
    }
    git('add', '.');
    git('commit', '-qm', 'test: synthetic revision');
    return git('rev-parse', 'HEAD');
  }

  function verify(base, { proposalError, integrationError = proposalError, notice } = {}) {
    for (const [flags, error] of [[['--proposal'], proposalError], [[], integrationError]]) {
      const history = base ? ['--history', base] : [];
      const { status, stderr, stdout } = spawnSync(process.execPath, ['verify.mjs', ...flags, ...history],
        { cwd, env, encoding: 'utf8' });
      assert.equal(status, error ? 1 : 0, stderr || `Unexpected result for ${flags.join(' ')} --history`);
      if (error) assert.match(stderr, error);
      if (!flags.length && notice) assert.match(stdout + stderr, notice);
    }
  }
  return { cwd, git, commit, verify };
}

const marker = 'v1/organization.schema.json';
const org = card.organizations[0];
const linked = { ...card, organizations: undefined, organizationIds: ['org'] };

function catalogRepository(t) {
  const repo = repository(t);
  const file = join(repo.cwd, marker);
  const activate = () => copyFileSync(join(import.meta.dirname, marker), file);
  activate();
  mkdirSync(join(repo.cwd, 'organizaciones'));
  const path = join(repo.cwd, 'organizaciones/org.json');
  const save = (value) => writeFileSync(path, JSON.stringify(value));
  save(org);
  return { ...repo, activate, file, path, save };
}

test('catalog history resolves a large ordered card across multiple batches', (t) => {
  const { cwd, commit, verify } = catalogRepository(t);
  const base = commit({});
  const organizationIds = Array.from({ length: 1000 }, (_, n) => `entidad-${n}`);
  for (const id of organizationIds) {
    const value = { id, name: `Organización ${id}` };
    writeFileSync(join(cwd, 'organizaciones', `${id}.json`), JSON.stringify(value, null, 2));
  }
  commit({ sample: { ...linked, organizationIds } });
  verify(base);
});

test('catalog validates unused entries, warns about aliases and keeps minimal drafts', (t) => {
  const { cwd, path, save, commit, verify } = catalogRepository(t);
  const base = commit({});
  for (const fields of [
    { id: 'other' }, { name: '' }, { country: ' ' }, { name: 'A\u200b' }, { country: 'A'.repeat(2001) },
    { ownership: null }, { sector: 'otro' }, { extra: true },
  ]) {
    save({ ...org, ...fields });
    verify(base, { proposalError: /organización|texto/ });
  }
  writeFileSync(path, ' '.repeat(65536) + '{}');
  verify(base, { proposalError: /64 KiB/ });
  save(org);
  writeFileSync(join(cwd, 'organizaciones/other.json'), JSON.stringify({ id: 'other', name: 'ORGANIZA-CION' }));
  verify(base, { notice: /alias/ });
  const draft = { summary: 'Resumen', impactInChile: 'Chile', sources: [{ url: 'https://source.test/' }] };
  writeFileSync(join(cwd, 'fichas/a.json'), JSON.stringify({ ...draft, organizations: [{ name: 'Entidad' }] }));
  verify(base, { proposalError: /organizationIds/ });
  commit({ a: { ...draft, organizationIds: ['org'] } });
  verify(base, { integrationError: /ficha/ });
});

test('catalog additions require references before commit, at HEAD and in intermediate history', (t) => {
  const { git, cwd, commit, verify } = catalogRepository(t);
  const base = commit({});
  git('update-ref', 'refs/remotes/origin/main', base);
  const error = { proposalError: /organizationIds/ };
  writeFileSync(join(cwd, 'fichas/a.json'), JSON.stringify(card));
  verify(undefined, error);
  verify(base, error);
  const fork = commit({ a: card });
  verify(undefined, error);
  verify(base, error);
  git('update-ref', 'refs/remotes/origin/main', fork);
  git('update-ref', 'refs/remotes/upstream/main', base);
  verify(undefined, error);
  commit({ a: linked });
  verify(undefined);
  verify(base, error);
});

test('embedded snapshots allow correction and migration but never a return to embedded data', (t) => {
  const { cwd, git, commit, verify, save } = catalogRepository(t);
  const base = commit({ a: card });
  git('update-ref', 'refs/remotes/origin/main', base);
  verify(undefined);
  save({ ...org, sector: 'salud' });
  verify(base, { proposalError: /coincidir con el catálogo/ });
  save(org);
  commit({ a: corrected });
  verify(base);
  verify(undefined);
  const migrated = { ...corrected, organizations: undefined, organizationIds: ['org'] };
  const linkedBase = commit({ a: migrated });
  verify(base);
  writeFileSync(join(cwd, 'fichas/a.json'), JSON.stringify(corrected));
  const error = { proposalError: /organizationIds/ };
  verify(undefined, error);
  verify(base, error);
  commit({ a: corrected });
  verify(linkedBase, error);
  commit({ a: migrated });
  verify(base, error);
});

test('references are exclusive, ordered, unique, local to each card and checked against raw metadata', (t) => {
  const { cwd, commit, save, verify } = catalogRepository(t);
  save({ ...org, sector: 'salud' });
  writeFileSync(join(cwd, 'organizaciones/z.json'), JSON.stringify({ id: 'z', name: 'Otra' }));
  const base = commit({ a: { ...linked, organizationIds: ['z', 'org'] } });
  const write = (entry) => writeFileSync(join(cwd, 'fichas/a.json'), JSON.stringify(entry));
  for (const organizationIds of [null, [], 'org', [1], ['org', 'org'], ['missing'], ['ORG']]) {
    write({ ...linked, organizationIds });
    verify(base, { proposalError: /organizationIds/ });
  }
  for (const entry of [{ ...card, organizationIds: null }, { ...linked, organizations: null }, { ...card, organizationIds: ['org'] }]) {
    write(entry);
    verify(base, { proposalError: /organizationIds/ });
  }
  write(card);
  verify(base, { proposalError: /organizationIds/ });
  write({ ...linked, recommendedActions: [{ ...card.recommendedActions[0], organizationId: 'z' }] });
  verify(base, { proposalError: /organizationId/ });
  commit({ a: { ...linked, organizationIds: ['org', 'z'] } });
  verify(base, { integrationError: /changes/ });
});

test('catalog changes flag every affected card, without waiving changes or mixing corrections with additions', (t) => {
  const { save, commit, verify } = catalogRepository(t);
  const base = commit({ a: linked, b: linked });
  save({ ...org, ownership: 'public' });
  const updated = commit({});
  verify(base, { notice: /fichas\/a.json.*fichas\/b.json/s });
  commit({ a: { ...linked, title: 'Otro' } });
  verify(base, { integrationError: /changes/ });
  commit({ a: { ...corrected, organizations: undefined, organizationIds: ['org'] } });
  verify(base);
  commit({ a: linked, c: linked });
  verify(base, { proposalError: /otra PR/ });
  verify(updated);
});

test('history rechecks unchanged references after catalog deletion, even if restored', (t) => {
  const { path, save, commit, verify } = catalogRepository(t);
  const base = commit({ a: linked });
  rmSync(path);
  commit({});
  save(org);
  commit({});
  verify(base, { proposalError: /organizationIds/ });
});

test('withdrawal can leave an orphan but reinstatement still requires a later date and fresh history', (t) => {
  const { commit, verify } = catalogRepository(t);
  const base = commit({ a: linked });
  const removed = commit({ a: null });
  verify(base);
  commit({ a: linked });
  verify(removed, { integrationError: /posterior/ });
  const renewed = { ...linked, publishedOn: correction.date };
  commit({ a: { ...renewed, changes: [correction] } });
  verify(removed, { integrationError: /historial/ });
  commit({ a: renewed });
  verify(removed);
});

test('classic v1 requires the pinned marker before using either new path or references', (t) => {
  const { file, cwd, activate, commit, verify } = catalogRepository(t);
  rmSync(file);
  const base = commit({ a: card });
  verify(base, { proposalError: /Falta/ });
  rmSync(join(cwd, 'organizaciones'), { recursive: true });
  const classic = commit({});
  verify(classic);
  writeFileSync(join(cwd, 'fichas/a.json'), JSON.stringify(linked));
  verify(classic, { proposalError: /organizationIds/ });
  activate();
  const active = commit({ a: card });
  verify(classic);
  rmSync(file);
  commit({});
  activate();
  commit({});
  for (const start of [classic, active]) verify(start, { proposalError: /Conserva/ });
});

test('a modified marker fails even in an intermediate revision', (t) => {
  const { file, activate, commit, verify } = catalogRepository(t);
  const base = commit({});
  writeFileSync(file, '{}');
  commit({});
  activate();
  commit({});
  verify(base, { proposalError: /contrato incorrecto/ });
});

const citation = {
  authority: 'Organización', title: 'Manual', section: 'Inicio', checkedOn: '2000-01-31', url: 'https://source.test/',
};
const step = { action: 'Acción', appliesTo: 'Simulacro', primarySources: [citation] };
const draftGuide = {
  kind: 'situation', dataCategories: [],
  path: '/guias/test/', title: 'Práctica', status: 'draft', scope: 'Ejercicio', relatedPaths: [],
  situations: [{ id: 'inicio', title: 'Inicio', steps: [step] }],
};
const guide = { ...draftGuide, status: 'published' };

test('guide selectors use the v1 category and subtype pairs', () => {
  const topics = guideSchema.$defs.dataCategory;
  const evidence = schema.properties.dataCategories.items;
  assert.deepEqual(topics.properties.category, evidence.properties.category);
  assert.deepEqual(topics.allOf, evidence.allOf.map(({ if: condition, then }) => ({ if: { properties: condition.properties }, then })));
  const data = { ...draftGuide, kind: 'data', label: 'Tarjeta', dataCategories: [{ category: 'financial', type: 'payment_card' }] };
  assert.deepEqual(readGuide('guias/test.json', data), data);
  for (const fields of [
    { kind: 'other' }, { kind: 'situation' }, { label: '' }, { dataCategories: [] },
    { dataCategories: [{ category: 'contact', type: 'payment_card' }] },
    { dataCategories: [{ category: 'other', type: 'unknown' }] },
    { dataCategories: [{ category: 'undefined' }] },
  ]) assert.throws(() => readGuide('guias/test.json', { ...data, ...fields }));
});

test('guides reject editorial metadata in every state', () => {
  for (const status of ['draft', 'published', 'withdrawn']) {
    const entry = { ...guide, status };
    assert.deepEqual(readGuide('guias/test.json', entry), entry);
    for (const fields of [{ review: {} }, { publishedOn: citation.checkedOn }, { lastReviewedOn: citation.checkedOn }, { changes: [] }]) {
      assert.throws(() => readGuide('guias/test.json', { ...entry, ...fields }));
    }
  }
});

test('guides require a matching path and dated primary sources', () => {
  const read = (entry) => readGuide('guias/test.json', entry);
  for (const fields of [
    { path: '/guias/other/' }, { status: 'unknown' }, { other: 'field' },
    { situations: [...guide.situations, { ...guide.situations[0], title: 'Otra' }] },
  ]) assert.throws(() => read({ ...guide, ...fields }));
  for (const primarySources of [
    [], [citation, { ...citation, section: 'Otro' }], [{ ...citation, checkedOn: undefined }],
    [{ ...citation, checkedOn: '2000-02-30' }], [{ ...citation, checkedOn: '9999-01-01' }],
    [{ ...citation, url: 'https://source.test/?id=1' }], [{ ...citation, inlineLabel: 'Otra' }],
  ]) {
    const situations = [{ ...guide.situations[0], steps: [{ ...step, primarySources }] }];
    assert.throws(() => read({ ...guide, situations }));
  }
});

test('published guides cannot link to drafts, withdrawn guides, themselves or missing guides', () => {
  const target = '/guias/target/';
  function collect(link, other) {
    const entries = new Map([['guias/test.json', { ...guide, relatedPaths: [link] }]]);
    if (other) entries.set('guias/target.json', { ...other, path: target });
    return collectGuides(entries.keys(), (path) => entries.get(path));
  }
  assert.equal(collect(target, guide).size, 2);
  assert.throws(() => collect(guide.path), /relatedPaths/);
  for (const other of [undefined, draftGuide, { ...guide, status: 'withdrawn' }]) {
    assert.throws(() => collect(target, other), /relatedPaths/);
  }
});

test('published guides can be edited, withdrawn and restored at the same path', (t) => {
  const { cwd, commit, verify } = repository(t);
  const files = ['v1/guide.schema.json', 'v1/guide.validation.mts'];
  for (const file of files) rmSync(join(cwd, file));
  const old = commit({});
  for (const file of files) copyFileSync(join(import.meta.dirname, file), join(cwd, file));
  mkdirSync(join(cwd, 'guias'));
  const path = join(cwd, 'guias/test.json');
  const save = (entry) => {
    writeFileSync(path, JSON.stringify(entry));
    return commit({});
  };
  const draft = save(draftGuide);
  verify(old);
  const published = save(guide);
  verify(draft);
  save({ ...guide, title: 'Otro título' });
  verify(published);
  const withdrawn = save({ ...guide, status: 'withdrawn' });
  verify(draft, { integrationError: /ya publicada/ });
  verify(published);
  save(guide);
  verify(withdrawn);
  save(draftGuide);
  verify(published, { integrationError: /withdrawn/ });
  rmSync(path);
  commit({});
  verify(published, { integrationError: /withdrawn/ });
});

test('intermediate guide versions cannot contain disallowed fields', (t) => {
  const { cwd, commit, verify } = repository(t);
  const base = commit({});
  mkdirSync(join(cwd, 'guias'));
  const path = join(cwd, 'guias/test.json');
  writeFileSync(path, JSON.stringify({ ...draftGuide, extra: 'Test' }));
  commit({});
  rmSync(path);
  commit({});
  verify(base, { proposalError: /Revisa guía/ });
});

test('the previous guide contract can migrate but cannot return even temporarily', (t) => {
  const { cwd, commit, verify } = repository(t);
  const file = 'v1/guide.schema.json';
  const path = join(cwd, file);
  const previous = execFileSync('git', ['show', `b4650a200ae3b70085c1f8ccd5790502dd879440:${file}`],
    { cwd: import.meta.dirname });
  writeFileSync(path, previous);
  const base = commit({});
  mkdirSync(join(cwd, 'guias'));
  writeFileSync(join(cwd, 'guias/test.json'), JSON.stringify(draftGuide));
  commit({});
  copyFileSync(join(import.meta.dirname, file), path);
  verify(base, { proposalError: /guide\.schema\.json/ });
  commit({});
  verify(base);
  writeFileSync(path, previous);
  commit({});
  copyFileSync(join(import.meta.dirname, file), path);
  commit({});
  verify(base, { proposalError: /guide\.schema\.json/ });
});

test('the v1 guide schema must match even in intermediate revisions', (t) => {
  const { cwd, commit, verify } = repository(t);
  const base = commit({});
  const path = join(cwd, 'v1/guide.schema.json');
  writeFileSync(path, '{}');
  commit({});
  copyFileSync(join(import.meta.dirname, 'v1/guide.schema.json'), path);
  commit({});
  verify(base, { proposalError: /guide\.schema\.json/ });
});

for (const file of [editorialSkill, methodology]) {
  test(`${file} can be introduced after the base but must be present at HEAD`, (t) => {
    const { cwd, commit, verify } = repository(t);
    const path = join(cwd, file);
    rmSync(path);
    const base = commit({});
    commit({ a: card });
    copyFileSync(join(import.meta.dirname, file), path);
    verify(base, { proposalError: /no cumple el contrato/ });
    commit({});
    verify(base);
  });

  test(`unexpected files alongside ${file} are rejected locally and in earlier commits`, (t) => {
    const { cwd, commit, verify } = repository(t);
    const base = commit({});
    const path = join(cwd, dirname(file), 'notes.md');
    writeFileSync(path, 'Notes');
    verify(base, { proposalError: /no cumple el contrato/ });
    commit({});
    rmSync(path);
    commit({});
    verify(base, { proposalError: /no cumple el contrato/ });
  });

  test(`${file} must remain present and nonempty after its introduction`, (t) => {
    const { cwd, commit, verify } = repository(t);
    const base = commit({});
    const path = join(cwd, file);
    rmSync(path);
    verify(base, { proposalError: /no cumple el contrato/ });
    writeFileSync(path, ' \n');
    commit({});
    verify(base, { proposalError: /no cumple el contrato/ });
    copyFileSync(join(import.meta.dirname, file), path);
    commit({});
    verify(base, { proposalError: /no cumple el contrato/ });
  });
}

test('accepts the transition from an empty v3 registry to v1 and the first v1 card', (t) => {
  const { cwd, commit, verify } = repository(t);
  mkdirSync(join(cwd, 'v3'));
  writeFileSync(join(cwd, 'v3/schema.json'), '{}');
  const paths = ['v1/schema.json', 'v1/validation.mts', 'v1/guide.schema.json', 'v1/guide.validation.mts'];
  for (const path of paths) rmSync(join(cwd, path));
  const base = commit({});
  writeFileSync(join(cwd, paths[0]), '{"type":"object"}\n');
  const withDraft = commit({});
  for (const path of paths) copyFileSync(join(import.meta.dirname, path), join(cwd, path));
  const active = commit({});
  rmSync(join(cwd, 'v3'), { recursive: true });
  const retired = commit({});
  verify(base);
  verify(withDraft);
  verify(active);
  commit({ a: card });
  verify(retired);
  verify(withDraft);
});

test('a branch can inherit v3 until it merges the retirement, but cannot keep it in the merge', (t) => {
  const { cwd, git, commit, verify } = repository(t);
  const directory = join(cwd, 'v3');
  mkdirSync(directory);
  writeFileSync(join(directory, 'schema.json'), '{}');
  const fork = commit({});
  rmSync(directory, { recursive: true });
  const base = commit({});

  git('checkout', '-qb', 'topic', fork);
  const topic = commit({ a: card });
  git('merge', '-q', '--no-edit', base);
  verify(base);

  git('checkout', '-qb', 'stale', topic);
  git('merge', '-q', '--no-edit', '-s', 'ours', base);
  rmSync(directory, { recursive: true });
  commit({});
  verify(base, { proposalError: /no cumple el contrato/ });
});

test('rejects the retired schema in the working tree, at HEAD and in new history', (t) => {
  const { cwd, commit, verify } = repository(t);
  const base = commit({});
  const directory = join(cwd, 'v3');
  const proposalError = /no cumple el contrato/;
  mkdirSync(directory);
  writeFileSync(join(directory, 'schema.json'), '{}');
  verify(base, { proposalError });
  commit({});
  rmSync(directory, { recursive: true });
  verify(base, { proposalError });
  commit({});
  verify(base, { proposalError });
});

test('rejects changes to the retired schema before its removal', (t) => {
  const { cwd, commit, verify } = repository(t);
  const directory = join(cwd, 'v3');
  mkdirSync(directory);
  writeFileSync(join(directory, 'schema.json'), '{}');
  const base = commit({});
  writeFileSync(join(directory, 'schema.json'), '[]');
  commit({});
  rmSync(directory, { recursive: true });
  commit({});
  verify(base, { proposalError: /no cumple el contrato/ });
});

for (const [kind, contents] of [['empty', ''], ['malformed', '{"type":']]) {
  test(`rejects ${kind} v1 schema locally and in history`, (t) => {
    const { cwd, commit, verify } = repository(t);
    const base = commit({});
    const path = join(cwd, 'v1/schema.json');
    const proposalError = /v1\/schema\.json: no coincide/;
    writeFileSync(path, contents);
    verify(base, { proposalError });
    commit({});
    copyFileSync(join(import.meta.dirname, 'v1/schema.json'), path);
    commit({});
    verify(base, { proposalError });
  });
}

test('unrecognized files in v1 are rejected locally and in history', (t) => {
  const { cwd, commit, verify } = repository(t);
  const base = commit({});
  const path = join(cwd, 'v1', 'notes.md');
  writeFileSync(path, '');
  verify(base, { proposalError: /no cumple el contrato/ });
  commit({});
  rmSync(path);
  commit({});
  verify(base, { proposalError: /no cumple el contrato/ });
});

test('an addition cannot include an otherwise valid correction', (t) => {
  const { commit, verify } = repository(t);
  const base = commit({ a: card });
  commit({ a: corrected });
  verify(base);
  commit({ b: card });
  verify(base, { proposalError: /solo la ficha nueva/ });
});

test('an addition must leave all existing cards byte-for-byte identical', (t) => {
  const { commit, verify } = repository(t);
  const base = commit({ a: card });
  commit({ b: card });
  verify(base);
  commit({ a: { ...card, id: 'a' } });
  verify(base, { proposalError: /solo la ficha nueva/ });
});

test('a proposal cannot add two cards or combine an addition with a withdrawal', (t) => {
  const { commit, verify } = repository(t);
  const base = commit({ a: card });
  commit({ b: card, c: card });
  verify(base, { proposalError: /un solo incidente/ });
  commit({ a: null, c: null });
  verify(base, { proposalError: /retiros por separado/ });
  commit({ b: null });
  verify(base);
});

test('a shared source can change on both cards if their prior changes are preserved', (t) => {
  const { commit, verify } = repository(t);
  const base = commit({ a: corrected, b: corrected });
  const update = { date: '2000-01-03', kind: 'update', reason: 'Revisión', scope: 'Fuente' };
  const updated = {
    ...corrected, sources: [{ ...card.sources[0], title: 'Fuente actualizada' }],
    publishedOn: update.date, changes: [correction, update],
  };
  commit({ a: updated, b: updated });
  verify(base);
  commit({ a: { ...updated, changes: [{ ...correction, reason: 'Otro motivo' }, update] } });
  verify(base, { integrationError: /corrección o actualización a changes/ });
});

test('integration rejects conflicting data for a shared organization or source', () => {
  const validation = cardV1Validation(schema);
  const read = (id, entry) => validation.read(`fichas/${id}.json`, entry, false);
  const first = read('a', card);
  for (const field of ['organizations', 'sources']) {
    const item = field === 'organizations' ? { ...card.organizations[0], sector: 'Sin información' }
      : { ...card.sources[0], title: 'Otro título' };
    const second = read('b', { ...card, [field]: [item] });
    assert.throws(() => checkV1Collection([first, second], false), new RegExp(`Revisa ${field}:`));
  }
});

test('v1 shares source identity while preserving the consultation date per card', () => {
  const validation = cardV1Validation(schema);
  const entries = ['2000-01-02', '2000-01-03'].map((accessedOn, i) =>
    validation.read(`fichas/test-${i}.json`, { ...card, sources: [{ ...card.sources[0], accessedOn }] }, false));
  assert.deepEqual(checkV1Collection(entries, false), []);
  assert.deepEqual(entries.map((entry) => entry.sources[0].accessedOn), ['2000-01-02', '2000-01-03']);
});

test('v1 requires evidence for the same group and excludes ruled-out evidence', () => {
  const validation = cardV1Validation(schema);
  const scoped = {
    ...card,
    affectedGroups: ['a', 'b'].map((id) => ({ id, group: 'customers', sourceId: 'source', organizationId: 'org' })),
    risk: {
      severity: 'limited', exposure: 'possible', explanation: 'Riesgo', harmSourceId: 'source',
      exposureSourceIds: ['source'], groupId: 'a', organizationId: 'org',
    },
    dataCategories: [{ category: 'identity', status: 'possible', sourceId: 'source', groupId: 'b' }],
  };
  const check = (entry) => checkV1Collection([validation.read('fichas/a.json', entry, false)], false);
  assert.throws(() => check(scoped), /ese mismo alcance/);
  scoped.dataCategories[0].groupId = 'a';
  assert.deepEqual(check(scoped), []);
  scoped.dataCategories[0].status = 'ruled_out';
  assert.throws(() => check(scoped), /ficha.dataCategories/);
});

test('v1 rejects normalized aliases for all of Chile as a territory', () => {
  const validation = cardV1Validation(schema);
  const check = (territory) => checkV1Collection([validation.read('fichas/a.json', {
    ...card, figures: [{ scope: 'territory', territory, precision: 'estimated', unit: 'accounts', value: 20, sourceId: 'source' }],
  }, false)], false);
  for (const value of ['C.L.', 'República-de-Chile', 'chl']) assert.throws(() => check(value), /scope: chile/);
  assert.deepEqual(check('Región del Biobío'), []);
});

test('ignorable letters alone do not satisfy a text field in either mode', (t) => {
  const { commit, verify } = repository(t);
  const base = commit({});
  for (const title of ['\u3164', '\u115F']) {
    commit({ a: { ...card, title } });
    verify(base, { proposalError: /texto o un enlace no permitido/ });
  }
  commit({ a: { ...card, title: 'Á' } });
  verify(base);
  commit({ a: { ...card, title: '1' } });
  verify(base);
});
