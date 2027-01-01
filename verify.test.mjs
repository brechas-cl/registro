import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { cardV1Validation, checkV1Collection } from './v1/validation.mts';
import schema from './v1/schema.json' with { type: 'json' };

const editorialSkill = '.agents/skills/brechas-editorial/SKILL.md';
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
    'verify.mjs', 'cards.mjs', 'v1/schema.json', 'v1/validation.mts', 'v3/schema.json',
    'manifest.json', 'registry.json', 'schema.json',
    'AGENTS.md', editorialSkill, 'CONTRIBUTING.md', 'LICENSE', 'README.md', 'SECURITY.md', '.github/CODEOWNERS',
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

  function verify(base, { proposalError, integrationError = proposalError } = {}) {
    for (const [flags, error] of [[['--proposal'], proposalError], [[], integrationError]]) {
      const { status, stderr } = spawnSync(process.execPath, ['verify.mjs', ...flags, '--history', base],
        { cwd, env, encoding: 'utf8' });
      assert.equal(status, error ? 1 : 0, stderr || `Unexpected result for ${flags.join(' ')} --history`);
      if (error) assert.match(stderr, error);
    }
  }
  return { cwd, commit, verify };
}

test('the editorial skill can be introduced after earlier commits on the same branch', (t) => {
  const { cwd, commit, verify } = repository(t);
  const path = join(cwd, editorialSkill);
  rmSync(path);
  const base = commit({});
  commit({ a: card });
  copyFileSync(join(import.meta.dirname, editorialSkill), path);
  commit({});
  verify(base);
});

test('files next to the editorial skill are rejected locally and in earlier commits', (t) => {
  const { cwd, commit, verify } = repository(t);
  const base = commit({});
  const path = join(cwd, dirname(editorialSkill), 'notes.md');
  writeFileSync(path, 'Notes');
  verify(base, { proposalError: /no cumple el contrato/ });
  commit({});
  rmSync(path);
  commit({});
  verify(base, { proposalError: /no cumple el contrato/ });
});

test('the editorial skill must remain present and nonempty after its introduction', (t) => {
  const { cwd, commit, verify } = repository(t);
  const base = commit({});
  const path = join(cwd, editorialSkill);
  rmSync(path);
  verify(base, { proposalError: /no cumple el contrato/ });
  writeFileSync(path, ' \n');
  commit({});
  verify(base, { proposalError: /no cumple el contrato/ });
  copyFileSync(join(import.meta.dirname, editorialSkill), path);
  commit({});
  verify(base, { proposalError: /no cumple el contrato/ });
});

test('activates v1 from a v3 base and accepts the first v1 card', (t) => {
  const { cwd, commit, verify } = repository(t);
  const paths = ['v1/schema.json', 'v1/validation.mts'];
  for (const path of paths) rmSync(join(cwd, path));
  const base = commit({});
  writeFileSync(join(cwd, paths[0]), '{"type":"object"}\n');
  const withDraft = commit({});
  for (const path of paths) copyFileSync(join(import.meta.dirname, path), join(cwd, path));
  const active = commit({});
  verify(base);
  verify(withDraft);
  commit({ a: card });
  verify(active);
  verify(withDraft);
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
