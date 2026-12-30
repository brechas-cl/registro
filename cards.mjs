import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';

const id = { type: 'string', pattern: '^[a-z0-9]+(-[a-z0-9]+)*$', maxLength: 100 };
const text = { type: 'string', minLength: 1, maxLength: 2000 };
const date = { type: 'string', format: 'date' };
const choice = (...values) => ({ enum: values });
const list = (items, minItems = 0) => ({ type: 'array', items, minItems, uniqueItems: true });
const object = (properties, required = Object.keys(properties)) => ({
  type: 'object', additionalProperties: false, required, properties,
});
const organization = object({
  id, name: text, sector: text, ownership: choice('public', 'private'), country: text,
});
const source = object({
  id, title: text, publisher: text, url: { ...text, format: 'uri', pattern: '^https://' },
  publishedOn: date, kind: choice('original', 'secondary', 'information_request'),
});
const card = object({
  id, title: { ...text, maxLength: 120 }, summary: text, impactInChile: text,
  organizations: list(organization, 1), sources: list(source, 1),
  facts: list(object({ fact: choice('personal_data_breach', 'impact_in_chile'), sourceId: id })),
  uncertainty: text, recommendedActions: list(text, 1), publishedOn: date,
  dataCategories: list(object({
    category: choice('identity', 'contact', 'account', 'financial', 'health', 'biometric', 'location', 'other'),
    sourceId: id,
  })),
  figures: list(object({
    unit: choice('people', 'records'), value: { type: 'integer', minimum: 0 },
    precision: choice('confirmed', 'estimated'), scope: choice('chile', 'global', 'unknown'), sourceId: id,
  })),
  risk: object({
    severity: choice('limited', 'substantial', 'severe'), exposure: choice('contained', 'possible', 'confirmed'),
    explanation: text, harmSourceId: id, exposureSourceIds: list(id, 1),
  }),
  changes: list(object({ date, kind: choice('correction', 'update'), reason: text, scope: text })),
}, ['id', 'title', 'summary', 'impactInChile', 'organizations', 'sources']);
const draft = object({
  ...card.properties,
  organizations: list(object(organization.properties, ['name']), 1),
  sources: list(object(source.properties, ['url']), 1),
}, ['summary', 'impactInChile', 'organizations', 'sources']);

export const schema = { $schema: 'https://json-schema.org/draft/2020-12/schema', ...card };
export const canonical = (value) => Buffer.from(JSON.stringify(value, null, 2) + '\n');
export const cardPath = /^fichas\/[a-z0-9]+(-[a-z0-9]+)*\.json$/;
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
export class CardError extends Error {}

function requireValid(ok, message) {
  if (!ok) throw new CardError(message);
}

function checkString(value, rule) {
  if (typeof value !== 'string' || value !== value.trim() || !/[\p{L}\p{N}]/u.test(value) ||
      /[\p{Cc}\p{Cf}<>@]|\b\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]\b/u.test(value)) return false;
  if (value.length > rule.maxLength || (rule.pattern && !new RegExp(rule.pattern).test(value))) return false;
  if (rule.format === 'date') {
    const day = new Date(value);
    return /^[1-9]\d{3}-\d\d-\d\d$/.test(value) && !isNaN(day) &&
      day.toISOString().startsWith(value) && day <= new Date();
  }
  if (rule.format === 'uri') {
    const url = URL.parse(value);
    return url && url.href === value && /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(url.hostname) &&
      !url.username && !url.password && !url.port && !/[?#;%]/.test(value);
  }
  return !value.includes('://');
}

function validate(rule, value, field) {
  const message = `Revisa ${field}: valor ausente, no permitido o repetido.`;
  if (rule.enum) return requireValid(rule.enum.includes(value), message);
  switch (rule.type) {
    case 'string': return requireValid(checkString(value, rule), message);
    case 'integer': return requireValid(Number.isSafeInteger(value) && value >= rule.minimum, message);
    case 'array':
      requireValid(Array.isArray(value) && value.length >= rule.minItems, message);
      for (const [index, item] of value.entries()) {
        validate(rule.items, item, `${field}[${index}]`);
        requireValid(!value.slice(0, index).some((prev) => isDeepStrictEqual(prev, item)), message);
      }
      return;
    case 'object':
      requireValid(value && typeof value === 'object' && !Array.isArray(value) &&
        Object.keys(value).every((key) => Object.hasOwn(rule.properties, key)), message);
      for (const [key, child] of Object.entries(rule.properties)) {
        if (rule.required.includes(key) || Object.hasOwn(value, key)) validate(child, value[key], `${field}.${key}`);
      }
      return;
    default: throw new Error();
  }
}

export function readCard(path, bytes) {
  try {
    requireValid(bytes.length <= 65536, 'La ficha supera 64 KiB.');
    const raw = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const entry = JSON.parse(raw);
    const compact = raw.replace(/"(?:[^"\\]|\\.)*"|\s+/g, (part) => part.startsWith('"') ? part : '');
    requireValid(compact === JSON.stringify(entry), 'Usa JSON sin claves duplicadas ni escapes redundantes.');
    validate(draft, entry, 'ficha');
    const filename = path.slice('fichas/'.length, -'.json'.length);
    requireValid(checkString(filename, id) && (!entry.id || entry.id === filename),
      'Usa un nombre de archivo válido que coincida con id si está presente.');
    return entry;
  } catch (error) {
    if (error instanceof CardError) throw error;
    throw new CardError('Revisa la sintaxis y la codificación UTF-8 de la ficha.');
  }
}

export function checkCollection(entries, proposal) {
  const organizations = new Map();
  const sources = new Map();
  const urls = new Map();
  for (const entry of entries) {
    if (!proposal) validate(card, entry, 'ficha');
    for (const [items, known] of [[entry.organizations, organizations], [entry.sources, sources]]) {
      const seen = new Set();
      for (const item of items) {
        if (!item.id) continue;
        requireValid(!seen.has(item.id) && (proposal || !known.has(item.id) || isDeepStrictEqual(known.get(item.id), item)),
          'Los identificadores deben ser únicos en cada ficha y coherentes entre fichas.');
        seen.add(item.id);
        known.set(item.id, item);
      }
    }
    for (const source of entry.sources) {
      if (!source.id) continue;
      requireValid(!urls.has(source.url) || urls.get(source.url) === source.id, 'Usa un solo id por URL.');
      urls.set(source.url, source.id);
    }
    const originals = new Set(entry.sources.filter((s) => s.id && s.kind === 'original').map((s) => s.id));
    const { facts = [], dataCategories = [], figures = [], changes = [], risk, publishedOn } = entry;
    for (const item of [...facts, ...dataCategories, ...figures]) {
      requireValid(originals.has(item.sourceId), 'Cada hecho, categoría y cifra debe citar un original de la ficha.');
    }
    for (const figure of figures) {
      requireValid(!(figure.scope === 'chile' && figure.unit === 'people' &&
        figure.precision === 'confirmed' && figure.value === 0), 'Cero personas contradice el impacto en Chile.');
    }
    if (risk) requireValid(dataCategories.length && [risk.harmSourceId, ...risk.exposureSourceIds].every((id) => originals.has(id)),
      'El riesgo requiere categorías y fuentes originales del daño y la exposición.');
    if (proposal) continue;
    for (const fact of ['personal_data_breach', 'impact_in_chile']) {
      requireValid(facts.some((item) => item.fact === fact), `Falta acreditar ${fact} con un original.`);
    }
    requireValid(publishedOn && entry.recommendedActions && (risk || entry.uncertainty),
      'Faltan publishedOn, recommendedActions o la explicación del riesgo indeterminado en uncertainty.');
    requireValid(entry.sources.every((s) => s.publishedOn <= publishedOn) &&
      changes.every((c) => c.date <= publishedOn), 'La publicación no puede ser anterior a las fuentes o los cambios.');
  }
}

export function artifacts(entries) {
  const output = new Map([
    ['v3/registry.json', canonical({ version: 3, entries })],
    ['v3/schema.json', canonical(schema)],
  ]);
  const files = {};
  for (const [path, bytes] of output) files[path.slice(3)] = sha256(bytes);
  output.set('v3/manifest.json', canonical({ version: 3, files }));
  return output;
}
