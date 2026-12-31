import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { checkCollection, readCard } from './cards.mjs';

const editorialSkill = '.agents/skills/brechas-editorial/SKILL.md';
const card = {
  title: 'Título', summary: 'Resumen', impactInChile: 'Alcance',
  organizations: [{ id: 'org', name: 'Organización' }],
  sources: [{
    id: 'source', title: 'Fuente', publisher: 'Emisor', url: 'https://source.test/',
    publishedOn: '2000-01-01', kind: 'original',
  }],
  facts: ['personal_data_breach', 'impact_in_chile'].map((fact) => ({ fact, sourceId: 'source' })),
  publishedOn: '2000-01-01', recommendedActions: ['Acción'], uncertainty: 'Alcance',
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
    'verify.mjs', 'cards.mjs', 'v3/schema.json', 'manifest.json', 'registry.json', 'schema.json',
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

test('the draft schema is optional in the working tree, base and history', (t) => {
  const { cwd, commit, verify } = repository(t);
  const base = commit({});
  const directory = join(cwd, 'v1');
  const path = join(directory, 'schema.json');
  mkdirSync(directory);
  writeFileSync(path, '{"$schema":"https://json-schema.org/draft/2020-12/schema","type":"object"}\n');
  const withDraft = commit({});
  verify(base);
  rmSync(path);
  commit({});
  verify(base);
  verify(withDraft);
});

for (const [kind, contents] of [['empty', ''], ['malformed', '{"type":']]) {
  test(`rejects ${kind} JSON in the draft schema locally and in history`, (t) => {
    const { cwd, commit, verify } = repository(t);
    const base = commit({});
    const directory = join(cwd, 'v1');
    const path = join(directory, 'schema.json');
    const proposalError = /v1\/schema\.json: debe contener JSON válido/;
    mkdirSync(directory);
    writeFileSync(path, contents);
    verify(base, { proposalError });
    commit({});
    rmSync(path);
    commit({});
    verify(base, { proposalError });
  });
}

test('other files in the draft directory are rejected locally and in history', (t) => {
  const { cwd, commit, verify } = repository(t);
  const base = commit({});
  const directory = join(cwd, 'v1');
  const path = join(directory, 'notes.md');
  mkdirSync(directory);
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
  const read = (id, entry) => readCard(`fichas/${id}.json`, Buffer.from(JSON.stringify(entry)));
  const first = read('a', card);
  for (const field of ['organizations', 'sources']) {
    const item = field === 'organizations' ? { ...card.organizations[0], sector: 'Sin información' }
      : { ...card.sources[0], title: 'Otro título' };
    const second = read('b', { ...card, [field]: [item] });
    assert.throws(() => checkCollection([first, second], false), new RegExp(`Revisa ${field}:`));
  }
});

test('ignorable letters alone do not satisfy a text field in either mode', (t) => {
  const { commit, verify } = repository(t);
  const base = commit({});
  for (const title of ['\u3164', '\u115F']) {
    commit({ a: { ...card, title } });
    verify(base, { proposalError: /ficha\.title/ });
  }
  commit({ a: { ...card, title: 'Á' } });
  verify(base);
  commit({ a: { ...card, title: '1' } });
  verify(base);
});
