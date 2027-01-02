import { CardV1Error, schemaValidation } from './validation.mts';
import schema from './guide.schema.json' with { type: 'json' };

export const guidePath = /^guias\/[a-z0-9]+(-[a-z0-9]+)*\.json$/;
const validation = schemaValidation(schema);
type Guide = {
  status: 'draft' | 'published' | 'withdrawn';
  path: string;
  relatedPaths: string[];
  situations: { id: string; steps: { appliesTo: string; primarySources: {
    url: string; inlineLabel?: string; checkedOn: string;
  }[] }[] }[];
};

function requireValid(ok: unknown, message: string): asserts ok {
  if (!ok) throw new CardV1Error(message);
}

export function readGuide(path: string, entry: unknown) {
  const issue = validation.issue(schema, entry, 'guía');
  requireValid(!issue, `Revisa ${issue}: valor ausente, no permitido o repetido.`);
  validation.inspect(entry, schema, false);
  const guide = entry as Guide;
  requireValid(!JSON.stringify(guide).includes('__ASTRO_IMAGE_'), 'Revisa el texto de la guía: contiene una marca reservada del sitio.');
  requireValid(`${guide.path.slice(1, -1)}.json` === path, 'La ruta de la guía debe coincidir con el nombre del archivo.');
  const { situations } = guide;
  requireValid(new Set(situations.map(({ id }) => id)).size === situations.length, 'Hay una situación con id repetido.');
  for (const { steps } of situations) {
    for (const { appliesTo, primarySources } of steps) {
      const documents = new Set();
      let linked = false;
      for (const { url, inlineLabel } of primarySources) {
        const document = new URL(url).href;
        requireValid(!documents.has(document), 'Cita cada documento una sola vez por paso.');
        documents.add(document);
        if (!inlineLabel) continue;
        requireValid(!linked && appliesTo.includes(inlineLabel) && appliesTo.indexOf(inlineLabel) === appliesTo.lastIndexOf(inlineLabel),
          'Usa una sola cita en línea por paso y escribe su frase una sola vez en appliesTo.');
        linked = true;
      }
    }
  }
  return guide;
}

export function collectGuides(paths: Iterable<string>, read: (path: string) => unknown) {
  const guides = new Map<string, Guide>();
  for (const path of paths) {
    const guide = readGuide(path, read(path));
    guides.set(guide.path, guide);
  }
  for (const { path, status, relatedPaths } of guides.values()) {
    for (const target of relatedPaths) {
      requireValid(path !== target && guides.has(target) && (status !== 'published' || guides.get(target)?.status === 'published'),
        'Revisa relatedPaths: enlaza otras guías existentes y, si publicas, solo guías publicadas.');
    }
  }
  return guides;
}

export function checkGuideVersions(previous: Map<string, Guide>, current: Map<string, Guide>) {
  for (const [path, before] of previous) {
    if (before.status === 'draft') continue;
    const after = current.get(path);
    requireValid(after && after.status !== 'draft', 'Para retirar una guía, conserva su ruta y usa withdrawn.');
  }
  for (const [path, guide] of current) {
    const before = previous.get(path);
    if (guide.status === 'withdrawn') {
      requireValid(before && before.status !== 'draft', 'Solo se puede retirar una guía ya publicada.');
    }
  }
}
