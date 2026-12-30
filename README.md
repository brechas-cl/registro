# Registro público de brechas de seguridad en Chile

Este es el repositorio de datos de [brechas.cl](https://github.com/brechas-cl/brechas.cl), una iniciativa ciudadana independiente y gratuita. Documentamos brechas de datos personales que afectan a personas en Chile, incluso cuando la organización tiene su sede en otro país.

**[Proponer un incidente](CONTRIBUTING.md#tu-primer-aporte)** · [Ver las conversaciones](https://github.com/brechas-cl/registro/issues) · [Ayudar a redactar una ficha](CONTRIBUTING.md#pauta-de-redacción)

¿Viste una noticia sobre un incidente que podría afectar a personas en Chile? **Indica la organización, comparte un enlace público seguro y explica en una frase qué dato apunta a ese vínculo.** Puedes iniciar la conversación sin esperar un comunicado oficial.

La comunidad [investiga en público](CONTRIBUTING.md#investigación-documental). Puedes aportar una fuente, hacer una pregunta, contrastar cifras, discutir las consecuencias o revisar un párrafo. No necesitas saber programar, postular ni completar la investigación por tu cuenta.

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

## Versión 1: preparación

El sitio consulta una [revisión exacta de este repositorio](https://github.com/brechas-cl/brechas.cl/blob/main/docs/adquisicion.md). El contrato v1 solo admite un registro vacío. Para incorporar datos se necesita un contrato de producción aprobado y una decisión humana de apertura conforme a la [hoja de ruta](https://github.com/brechas-cl/brechas.cl/blob/main/docs/roadmap.md#condiciones-de-apertura).

Las conversaciones de GitHub quedan fuera de estos archivos. Consulta la [política de seguridad](SECURITY.md) para saber qué información requiere reserva.

El contrato define tres archivos en la raíz:

- `manifest.json`: indica la versión e incluye las sumas SHA-256 de `registry.json` y `schema.json`.
- `schema.json`: define la única estructura admitida en esta versión: el registro vacío.
- `registry.json`: contiene la versión y las listas vacías de organizaciones, fuentes, incidentes e historial.

Para verificar el repositorio de destino ya integrado, ejecuta desde su raíz con Node.js 24:

```sh
node verify.mjs
```

En Git y en solicitudes de cambio (PR) solo se admiten cambios técnicos y de documentación. No subas casos, ejemplos, adjuntos ni antecedentes privados. Consulta la [guía de contribución](CONTRIBUTING.md#contribuciones-técnicas-a-este-repositorio) y las [restricciones para agentes](AGENTS.md).

## Licencia

[CC BY 4.0](LICENSE) se aplica únicamente a los derechos de brechas.cl sobre la selección y organización de sus propios metadatos. No cubre el software, los textos editoriales, la identidad visual ni el material de terceros.
