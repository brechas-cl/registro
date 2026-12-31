# Registro público de brechas de seguridad en Chile

Este es el repositorio de datos de [brechas.cl](https://github.com/brechas-cl/brechas.cl), una iniciativa ciudadana independiente y gratuita. Documentamos brechas de datos personales que afectan a personas en Chile, incluso cuando la organización tiene su sede en otro país.

**[Buscar conversaciones](https://github.com/brechas-cl/registro/discussions)** · **[Crear una ficha desde GitHub](CONTRIBUTING.md#enviar-una-ficha-por-pr)**

¿Viste una noticia sobre un incidente que podría afectar a personas en Chile? Busca primero la organización en Discussions. Si ya se investiga el mismo hecho, **basta con comentar allí para aportar una fuente**. Si es nuevo, [comparte la noticia en General](https://github.com/brechas-cl/registro/discussions/new?category=general). Indica la organización, comparte un enlace público seguro y explica en una frase qué dato apunta a ese vínculo.

La comunidad [investiga en público](CONTRIBUTING.md#investigación-documental). Puedes aportar una fuente, hacer una pregunta, contrastar cifras, discutir las consecuencias o revisar un párrafo. No necesitas saber programar, postular ni completar la investigación por tu cuenta.

Para empezar una ficha, [copia la plantilla](CONTRIBUTING.md#enviar-una-ficha-por-pr) y completa cuatro campos en el navegador. Abre una PR como borrador y, cuando el texto esté listo, pulsa **Ready for review**. Puedes ir directo a la PR sin abrir una discusión ni una Issue. Si detectas un error concreto, [abre una Issue](https://github.com/brechas-cl/registro/issues/new) o envía la corrección directamente.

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

**Una ficha es un archivo. Una contribución es una PR. El registro oficial es `main`. El historial es Git.**

Cada archivo `fichas/<id>.json` en `main` es una ficha aceptada. La carpeta aparecerá con la primera. El sitio lee las fichas de una [revisión exacta autorizada](https://github.com/brechas-cl/brechas.cl/blob/main/docs/adquisicion.md) y genera las descargas. Las propuestas abiertas quedan fuera del registro oficial.

Consulta la [guía de contribución](CONTRIBUTING.md) y las [instrucciones para agentes](AGENTS.md).

## Licencia

[CC BY 4.0](LICENSE) se aplica únicamente a los derechos de brechas.cl sobre la selección y organización de sus propios metadatos. No cubre el software, los textos editoriales, la identidad visual ni el material de terceros.
