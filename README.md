# Registro público de brechas de seguridad en Chile

Este es el repositorio de datos de [brechas.cl](https://github.com/brechas-cl/brechas.cl), una iniciativa ciudadana independiente y gratuita. Documentamos brechas de datos personales que afectan a personas en Chile, incluso cuando la organización tiene su sede en otro país.

**[Iniciar una investigación](https://github.com/brechas-cl/registro/discussions/new?category=general)** · [Ver las conversaciones](https://github.com/brechas-cl/registro/discussions) · **[Enviar una ficha por PR](CONTRIBUTING.md#enviar-una-ficha-por-pr)**

¿Viste una noticia sobre un incidente que podría afectar a personas en Chile? **Indica la organización, comparte un enlace público seguro y explica en una frase qué dato apunta a ese vínculo.** Puedes iniciar la conversación sin esperar un comunicado oficial.

La comunidad [investiga en público](CONTRIBUTING.md#investigación-documental). Puedes aportar una fuente, hacer una pregunta, contrastar cifras, discutir las consecuencias o revisar un párrafo. No necesitas saber programar, postular ni completar la investigación por tu cuenta.

Si prefieres ir directo al **PR**, basta con un resumen, el nombre de la organización, la URL de la fuente y el posible impacto en Chile. Puedes abrirlo como borrador y completarlo con ayuda. Si detectas un error concreto, [abre una Issue](https://github.com/brechas-cl/registro/issues/new) o envía la corrección directamente.

**Protege a las personas afectadas.** Habla de categorías de datos. Nunca publiques RUT, nombres de víctimas, datos de contacto, capturas, credenciales, muestras ni enlaces a filtraciones. Revisa la [política de privacidad y moderación](SECURITY.md) antes de compartir un enlace.

## Qué documentamos

Una ficha explica qué ocurrió, qué datos están involucrados, qué impacto se acreditó en Chile, qué sigue sin saberse y qué puede hacer una persona potencialmente afectada. Documentar una brecha no permite confirmar si los datos de una persona en particular quedaron expuestos.

Priorizamos los incidentes ocurridos en **2025 y 2026**. También puedes aportar antecedentes históricos. Los [criterios de la colección inicial](https://github.com/brechas-cl/brechas.cl/blob/main/docs/coleccion-inicial.md) se aplican al seleccionar fichas para publicar. Una propuesta en discusión no cuenta como una brecha verificada.

La cobertura depende de las fuentes públicas disponibles. El registro es parcial: que una organización no aparezca no significa que nunca haya tenido una brecha. Tampoco se puede deducir cuántas brechas ocurrieron en el país a partir de esta colección.

## Cómo interpretar una ficha

- **Hechos.** Exigimos respaldo público original para dos afirmaciones por separado: hubo una brecha de datos personales y afectó a personas en Chile. Un mismo documento puede acreditar ambas. La sede de una organización no prueba el impacto local.
- **Alcance.** Indicamos la fuente de cada cifra, qué se cuenta, a qué territorio corresponde y si es una estimación o una cantidad confirmada. Si se desconoce el territorio, lo señalamos. Una cantidad desconocida no equivale a cero.
- **Riesgo.** Evaluamos el daño posible y la evidencia de exposición. Una brecha verificada puede tener riesgo indeterminado. En ese caso explicamos qué falta aclarar.

Consulta la [metodología de verificación y riesgo](https://github.com/brechas-cl/brechas.cl/blob/main/docs/metodologia.md) y cómo tratamos las [correcciones, actualizaciones y retiros](CONTRIBUTING.md#correcciones-actualizaciones-y-retiros).

## Colección oficial

La [colección v3](v3/registry.json) de `main` reúne las fichas aceptadas individualmente tras su revisión humana. Puede crecer mientras el sitio sigue en preparación. Las propuestas abiertas quedan fuera de la colección. El sitio usa una [revisión exacta autorizada](https://github.com/brechas-cl/brechas.cl/blob/main/docs/adquisicion.md).

En `v3/` se generan la colección, el [esquema de cada ficha](v3/schema.json) y el [manifiesto con las sumas SHA-256](v3/manifest.json). Los tres JSON de la raíz conservan la versión histórica v1 vacía. El intercambio v2 pertenece a un ensayo separado del software.

Para verificar la colección desde la raíz con Node.js 24:

```sh
node verify.mjs
```

Consulta la [guía de contribución](CONTRIBUTING.md) y las [instrucciones para agentes](AGENTS.md).

## Licencia

[CC BY 4.0](LICENSE) se aplica únicamente a los derechos de brechas.cl sobre la selección y organización de sus propios metadatos. No cubre el software, los textos editoriales, la identidad visual ni el material de terceros.
