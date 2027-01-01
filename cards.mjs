export const cardPath = /^fichas\/[a-z0-9]+(-[a-z0-9]+)*\.json$/;
export class CardError extends Error {}

function historicalPunctuation(raw) {
  const tokens = /(:\s*"(?:[^"\\,{}\[\]:\r\n]|,(?= ))*(?:: +)?)"([\p{L}\p{N}][\p{L}\p{N} .-]*)"((?:[^"\\,{}\[\]:\r\n]|,(?= ))*")(?=\s*[,}])|"(?:[^"\\]|\\.)*"|,(?=\s*[}\]])/gu;
  return raw.replace(tokens, (token, start, words, end) => {
    if (start) return `${start}\\"${words}\\"${end}`;
    return token === ',' ? '' : token;
  });
}

export function parseCard(bytes, historical = false) {
  try {
    if (bytes.length > 65536) throw new CardError('La ficha supera 64 KiB.');
    const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const raw = historical ? historicalPunctuation(decoded) : decoded;
    const entry = JSON.parse(raw);
    const compact = raw.replace(/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|\s+/g,
      (part) => part.trim().replace(/\.0+$/, ''));
    if (compact !== JSON.stringify(entry)) {
      throw new CardError('Usa JSON sin claves duplicadas, números no canónicos ni escapes redundantes.');
    }
    return entry;
  } catch (error) {
    if (error instanceof CardError) throw error;
    throw new CardError(historical
      ? 'No se pudo comprobar una versión anterior de la ficha. Pide ayuda a Mantenimiento sin copiar su contenido.'
      : 'Revisa el JSON en UTF-8. Quita las comas finales y usa « » para citar dentro del texto.');
  }
}
