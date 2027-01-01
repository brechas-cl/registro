import { isDeepStrictEqual } from 'node:util';
import { CardV1Error, schemaValidation } from './validation.mts';
import schema from './guide.schema.json' with { type: 'json' };

export const guidePath = /^guias\/[a-z0-9]+(-[a-z0-9]+)*\.json$/;
const validation = schemaValidation(schema, 'guía.review.nextReviewOn');
type Guide = {
  status: 'draft' | 'published' | 'withdrawn';
  path: string;
  relatedPaths: string[];
  review?: { ownerRole: string; backupRole: string; nextReviewOn: string };
  situations: { id: string; steps: { appliesTo: string; primarySources: {
    url: string; inlineLabel?: string; checkedOn: string;
  }[] }[] }[];
};
type Reviewed = Guide & {
  status: 'published' | 'withdrawn';
  review: NonNullable<Guide['review']>;
  publishedOn: string;
  lastReviewedOn: string;
  changes: { date: string; reason: string; scope: string }[];
};
type Entry = (Guide & { status: 'draft' }) | Reviewed;

function requireValid(ok: unknown, message: string): asserts ok {
  if (!ok) throw new CardV1Error(message);
}

function checkDates({ publishedOn, lastReviewedOn, changes, review }: Reviewed) {
  const deadline = new Date(lastReviewedOn);
  const day = deadline.getUTCDate();
  deadline.setUTCMonth(deadline.getUTCMonth() + 4, 0);
  deadline.setUTCDate(Math.min(day, deadline.getUTCDate()));
  requireValid(publishedOn <= lastReviewedOn && lastReviewedOn < review.nextReviewOn &&
    new Date(review.nextReviewOn) <= deadline, 'Programa la próxima revisión dentro de los tres meses siguientes a la última.');
  let previous = publishedOn;
  for (const { date } of changes) {
    requireValid(date >= previous && date <= lastReviewedOn, 'Ordena los cambios entre la publicación y la última revisión.');
    previous = date;
  }
}

export function readGuide(path: string, entry: unknown) {
  const issue = validation.issue(schema, entry, 'guía');
  requireValid(!issue, `Revisa ${issue}: valor ausente, no permitido o repetido.`);
  validation.inspect(entry, schema, false);
  const guide = entry as Entry;
  requireValid(!JSON.stringify(guide).includes('__ASTRO_IMAGE_'), 'Revisa el texto de la guía: contiene una marca reservada del sitio.');
  requireValid(`${guide.path.slice(1, -1)}.json` === path, 'La ruta de la guía debe coincidir con el nombre del archivo.');
  const { situations, review } = guide;
  const lastReviewedOn = guide.status === 'draft' ? undefined : guide.lastReviewedOn;
  if (review) requireValid(review.ownerRole !== review.backupRole, 'Asigna dos roles distintos para la revisión.');
  if (guide.status !== 'draft') checkDates(guide);
  requireValid(new Set(situations.map(({ id }) => id)).size === situations.length, 'Hay una situación con id repetido.');
  for (const { steps } of situations) {
    for (const { appliesTo, primarySources } of steps) {
      const documents = new Set();
      let linked = false;
      for (const { url, inlineLabel, checkedOn } of primarySources) {
        const document = new URL(url).href;
        requireValid(!documents.has(document), 'Cita cada documento una sola vez por paso.');
        documents.add(document);
        requireValid((!review || checkedOn < review.nextReviewOn) && (!lastReviewedOn || checkedOn <= lastReviewedOn),
          'Revisa la fecha de comprobación de la fuente.');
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
  const guides = new Map<string, Entry>();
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

export function checkGuideVersions(previous: Map<string, Entry>, current: Map<string, Entry>) {
  for (const [path, before] of previous) {
    if (before.status === 'draft') continue;
    const after = current.get(path);
    requireValid(after && after.status !== 'draft', 'Para retirar una guía, conserva su ruta e historial y usa withdrawn.');
    if (isDeepStrictEqual(before, after)) continue;
    const count = before.changes.length;
    requireValid(before.publishedOn === after.publishedOn && before.lastReviewedOn <= after.lastReviewedOn &&
      isDeepStrictEqual(before.changes, after.changes.slice(0, count)) &&
      after.changes.slice(count).every(({ date }) => date >= before.lastReviewedOn),
      'Conserva la fecha de publicación y el historial de la guía.');
    const visible = ({ review, lastReviewedOn, changes, ...content }: Reviewed) => content;
    requireValid(after.changes.length > count || isDeepStrictEqual(visible(before), visible(after)),
      'Registra el motivo y alcance del cambio de la guía en changes.');
  }
  for (const [path, guide] of current) {
    const before = previous.get(path);
    if (guide.status === 'draft' || (before && before.status !== 'draft')) continue;
    requireValid(guide.status === 'published' && !guide.changes.length, 'La primera publicación de una guía comienza con changes vacío.');
  }
}
