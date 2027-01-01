# Registro público de brechas de seguridad en Chile

Este es el repositorio de datos de [brechas.cl](https://github.com/brechas-cl/brechas.cl), una iniciativa ciudadana independiente y gratuita. Documentamos brechas de datos personales que afectan a personas en Chile, incluso cuando la organización tiene su sede en otro país.

## ¿Viste una noticia sobre una posible brecha?

**[Busca la organización en Discussions](https://github.com/brechas-cl/registro/discussions)**, el foro público del registro. Si ya hay una conversación sobre el mismo hecho, comenta con el enlace y explica qué aporta. **Con eso ya contribuiste.**

Si el hecho es nuevo, [usa la plantilla para compartir una noticia](CONTRIBUTING.md#tu-primer-aporte). Basta con el nombre de la organización, un enlace público seguro y una frase que explique por qué el incidente pudo afectar a personas en Chile.

Para participar necesitas una cuenta de GitHub y un navegador. No necesitas saber programar, pedir una asignación ni terminar la investigación por tu cuenta.

**Protege a las personas afectadas.** Habla de categorías de datos. Nunca publiques RUT, nombres de víctimas, datos de contacto, capturas, credenciales, muestras ni enlaces a filtraciones. Revisa la [política de privacidad y moderación](SECURITY.md) antes de compartir un enlace.

## ¿Quieres seguir colaborando?

- **[Investigar con otras personas](CONTRIBUTING.md#investigación-documental).** Busca el aviso original, contrasta cifras o señala qué falta confirmar.
- **[Crear una ficha desde GitHub](CONTRIBUTING.md#enviar-una-ficha-por-pr).** Si ya tienes un resumen, puedes proponerlo directamente para revisión. La guía explica cómo completar cuatro campos y guardar el borrador desde el navegador.
- **[Avisar de un error concreto](https://github.com/brechas-cl/registro/issues/new).** Indica qué habría que corregir y por qué. Si el error expone a alguien, [repórtalo sin reproducirlo](SECURITY.md#si-encuentras-información-expuesta).
- **[Hacer una pregunta](https://github.com/brechas-cl/registro/discussions/categories/q-a).** Si te atascas, cuéntanos en qué paso necesitas ayuda.

## Qué documentamos

Una ficha explica qué ocurrió, qué datos están involucrados, qué impacto se acreditó en Chile, qué sigue sin saberse y qué puede hacer una persona potencialmente afectada. Documentar una brecha no permite confirmar si los datos de una persona en particular quedaron expuestos.

Para la colección inicial priorizamos incidentes ocurridos en **2025 y 2026**. Importa cuándo ocurrió el hecho, no cuándo se anunció. Si el año sigue en duda y puede cambiar la selección, dejamos la ficha pendiente. Solo consideramos incidentes de 2024 si hay evidencia sólida de la brecha y del impacto en Chile, y un seguimiento posterior que aclare ese impacto o las medidas que pueden tomar las personas.

La cobertura depende de las fuentes públicas disponibles. El registro es parcial: que una organización no aparezca no significa que nunca haya tenido una brecha. Tampoco se puede deducir cuántas brechas ocurrieron en el país a partir de esta colección.

## Cómo interpretar una ficha

- **Hechos.** Exigimos respaldo público original para dos afirmaciones por separado: hubo una brecha de datos personales y afectó a personas en Chile. Un mismo documento puede acreditar ambas. La sede de una organización no prueba el impacto local.
- **Alcance.** Indicamos la fuente de cada cifra, qué se cuenta, a qué territorio corresponde y si es una estimación o una cantidad confirmada. Si se desconoce el territorio, lo señalamos. Una cantidad desconocida no equivale a cero.
- **Riesgo.** Evaluamos el daño posible y la evidencia de exposición. Una brecha verificada puede tener riesgo indeterminado. En ese caso explicamos qué falta aclarar.

Consulta cómo tratamos las [correcciones, actualizaciones y retiros](CONTRIBUTING.md#correcciones-actualizaciones-y-retiros).

## Dónde se mantienen los criterios de investigación

La [metodología](docs/metodologia.md) explica cómo verificamos los hechos y evaluamos el riesgo. La [guía de contribución](CONTRIBUTING.md#investigación-documental) indica cómo contrastar fuentes y proponer una ficha. Ambas se actualizan en este repositorio.

El [hito de la colección inicial](https://github.com/brechas-cl/brechas.cl/milestone/13) reúne las tareas de [selección de incidentes](https://github.com/brechas-cl/brechas.cl/issues/132), [seguimiento de fuentes](https://github.com/brechas-cl/brechas.cl/issues/133) y [custodia privada](https://github.com/brechas-cl/brechas.cl/issues/134).

## Colección oficial

**Una ficha es un archivo. Se propone mediante una solicitud de cambio (*pull request* o PR). El registro oficial es `main`. El historial es Git.**

Solo las fichas que las personas responsables integran en [la rama principal del registro (`main`)](https://github.com/brechas-cl/registro/tree/main) forman parte de la colección oficial. La carpeta `fichas/` aparecerá con la primera. Las conversaciones y las propuestas abiertas no cuentan como fichas. La [publicación en el sitio](CONTRIBUTING.md#de-la-propuesta-a-la-publicación) se decide por separado.

El registro también reúne [guías prácticas](guias/). Solo las que tienen el estado `published` se muestran en el sitio.

Consulta la [guía de contribución](CONTRIBUTING.md) y las [instrucciones para agentes](AGENTS.md).

## Licencia

[CC BY 4.0](LICENSE) se aplica únicamente a los derechos de brechas.cl sobre la selección y organización de sus propios metadatos. No cubre el software, los textos editoriales, la identidad visual ni el material de terceros.
