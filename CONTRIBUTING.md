# Cómo contribuir al registro

## Tu primer aporte

**Puedes proponer un incidente si hay indicios de que afectó o pudo afectar a personas en Chile.** Basta con una noticia, un aviso público de la organización o un comunicado de una autoridad que dé cuenta de ese vínculo.

Si el incidente es internacional, explica en una frase qué dato apunta a un posible impacto en Chile. Por ejemplo, la fuente puede indicar que la exposición abarca a todos los usuarios de un servicio en América Latina. Si el servicio se usa en Chile, puedes proponer el incidente aunque la fuente no nombre al país. No basta con que la organización opere en Chile ni con citar una cifra mundial.

Elige dónde aportar. Puedes empezar por cualquiera de estas vías:

- **[Discussions](https://github.com/brechas-cl/registro/discussions):** busca la organización y suma antecedentes. Para un hecho nuevo, [inicia una investigación en General](https://github.com/brechas-cl/registro/discussions/new?category=general) con la organización, un enlace público seguro y el indicio de impacto en Chile. Usa Ideas para criterios editoriales y Q&A para preguntas.
- **[Issues](https://github.com/brechas-cl/registro/issues/new):** señala un error concreto o una mejora pendiente. Indica qué cambiar y por qué.
- **[PR](#enviar-una-ficha-por-pr):** propone una ficha, actualización o corrección directamente. Si necesitas ayuda, abre el mismo PR como borrador.

La conversación es pública desde el primer mensaje. Describe categorías de datos, nunca valores individuales. No compartas RUT, nombres de víctimas, capturas, adjuntos, credenciales ni enlaces a filtraciones. **[Revisa el enlace y confirma la privacidad](SECURITY.md)** antes de publicar, también al comentar.

## Enviar una ficha por PR

Propón un incidente por PR. Busca la organización entre [las PR abiertas y cerradas](https://github.com/brechas-cl/registro/pulls?q=is%3Apr). Si encuentras el mismo incidente, actualiza la ficha o colabora en la PR abierta. Antes de subir una rama, corrobora el indicio de impacto local en la fuente y revisa el [destino del enlace](SECURITY.md). Si te ayuda [un agente](AGENTS.md), una persona debe revisar y autorizar cada envío y su contenido exacto.

1. Copia esta plantilla y [crea un archivo en GitHub](https://github.com/brechas-cl/registro/new/main). Si GitHub te ofrece crear una copia del repositorio (*fork*), acepta. No necesitas instalar nada.
2. Escribe `fichas/<id>.json` como ruta. Reemplaza `<id>` por un nombre estable de hasta 100 caracteres con minúsculas sin tildes, números y guiones simples entre palabras. Pega la plantilla y completa los cuatro campos.

```json
{
  "summary": "",
  "impactInChile": "",
  "organizations": [{ "name": "" }],
  "sources": [{ "url": "" }]
}
```

3. Usa «comillas latinas» para citar dentro del texto y evita la coma después del último campo. Revisa el texto, los enlaces, el nombre del archivo y los datos del commit antes de pulsar **Propose changes** o **Commit changes**. Usa una rama nueva. Todo lo que envíes puede quedar en Git para siempre, incluso si se rechaza la PR.
4. Abre la PR hacia `main` de `brechas-cl/registro`. En el menú de **Create pull request**, elige **Create draft pull request** si quieres seguir trabajando. Indica en qué necesitas ayuda. Puedes editar la misma ficha en la rama de la PR y guardar cada cambio ahí.
5. Cuando el texto se entienda y hayas contrastado las fuentes, pulsa **Ready for review**. Si ya está listo, puedes abrir la PR directamente para revisión. Mantenimiento te ayudará a completar las referencias y confirmará la fecha de publicación en esa misma PR.

### Campos de la propuesta

| Campo obligatorio | Contenido |
| --- | --- |
| `summary` | Resumen atribuido que distinga lo informado de lo confirmado. |
| `impactInChile` | Qué indica que el hecho pudo afectar a personas en Chile y quién lo informa. |
| `organizations` | Lista de objetos con `name`, el nombre de cada organización. |
| `sources` | Lista de objetos con `url`, el enlace público seguro. Puede ser una noticia. |

Usa textos sin espacios en los extremos. Copia el enlace HTTPS público y directo desde el navegador, con el dominio en minúsculas y sin `?`, `#`, `;`, `%` ni `&`. Si apunta a la portada, puede terminar con o sin `/`. Si la dirección no cumple estos requisitos, busca otro enlace al mismo documento o pide ayuda en Discussions. Cada archivo admite hasta 64 KiB. Omite los datos que aún no conozcas.

### Completar la ficha

En la pestaña **Checks** de la PR, abre `proposal` de la última versión que guardaste y revisa el resumen:

- **`proposal` pasó:** ya puedes pedir revisión. Si faltan datos, el resumen los enumera. Es normal que GitHub muestre `pendiente` como omitido y que `validate` todavía no aparezca entre las comprobaciones ejecutadas.
- **`proposal` falló:** revisa el mensaje. Para corregir el texto, una fecha, el tipo de fuente o una coma final, edita la ficha en la misma rama y guarda los cambios. GitHub repetirá la comprobación.
- **`validate` se ejecuta** cuando la PR está lista para revisión y contiene los campos necesarios. Comprueba la versión completa. Si falla, corrige lo indicado en la misma PR.

Mantenimiento te ayuda a completar las referencias y confirma `publishedOn`, la fecha de publicación de la ficha. Si trabajas desde un fork, puedes permitir que editen tu rama. Si prefieres editarla tú, pide que te sugieran los cambios en la PR y guárdalos en esa misma rama.

Si el aviso menciona datos restringidos en el historial, detente y sigue [SECURITY.md](SECURITY.md). Corregir la ficha no borra lo que ya se compartió.

### Para quien revisa la ficha

- Completa el [esquema de producción](v3/schema.json) con un `title` neutral de hasta 120 caracteres. El nombre del archivo sin extensión identifica la ficha. Si incluyes `id`, debe coincidir. Usa fechas `AAAA-MM-DD`.
- Agrega `id` a cada organización. `sector`, `country` y `ownership` (`public` o `private`) son opcionales. Para las fuentes añade `id`, `title`, `publisher`, `publishedOn` (fecha del documento) y `kind` (`original`, `secondary` o `information_request`). Una solicitud de antecedentes solo acredita que se pidió información. Usa el mismo formato de identificador que para la ficha. Reutiliza el mismo identificador y los mismos datos cuando varias fichas citen una fuente u organización.
- En `facts` incluye una lista de objetos con `fact` y `sourceId`. Acredita `personal_data_breach` e `impact_in_chile` por separado. Cada referencia debe apuntar a una fuente `original` de la misma ficha. Completa en `impactInChile` el alcance realmente acreditado.
- Puedes dejar `recommendedActions` vacío mientras investigas. Para integrar la ficha, añade al menos una acción respaldada. Usa `uncertainty` para explicar qué se ignora. Es obligatoria si omites `risk` por falta de evidencia.
- Para las categorías conocidas, usa `dataCategories` con `category` y `sourceId`. Para las cifras, usa `figures` con `value` entero, `unit` (`people` o `records`), `scope` (`chile`, `global` o `unknown`), `precision` (`confirmed` o `estimated`) y `sourceId`. Cita originales y omite cifras desconocidas.
- Si corresponde, fundamenta `risk` con `severity` (`limited`, `substantial` o `severe`), `exposure` (`contained`, `possible` o `confirmed`), `explanation`, `harmSourceId` y una lista `exposureSourceIds`. Requiere categorías y fuentes originales. El sitio calcula el nivel.
- Al preparar la integración, Mantenimiento confirma `publishedOn`, la fecha de publicación de esta versión en el registro. No inventes fechas ni agregues nombres de revisores o decisiones internas.

La ficha es el único archivo que debes editar. Cuando `validate` pase, una persona autorizada puede integrar la versión tras la [revisión correspondiente](#de-la-propuesta-a-la-publicación).

## Investigación documental

Puedes participar en cualquier conversación sin postular ni esperar una asignación. Una pregunta, una fuente adicional o una corrección ya ayudan. Distingue lo que informa el medio de lo que está comprobado. Si dos fuentes discrepan, indica quién dice qué y deja abierta la pregunta. Evita atribuir responsabilidades sin evidencia.

### Cómo avanzar entre varias personas

1. Compara fechas y organizaciones. ¿Se trata de un hecho distinto o de información nueva sobre el mismo hecho?
2. Busca los documentos originales. ¿Qué se sabe de la exposición de datos personales? ¿Qué indica que afectó a personas en Chile? La sede de la organización no acredita el impacto local.
3. Identifica quién hizo cada afirmación. El organismo que publica un documento puede estar difundiendo la declaración de un tercero. Una republicación no aporta otra confirmación independiente. Consulta el [catálogo de fuentes](https://github.com/brechas-cl/brechas.cl/blob/main/docs/catalogo-fuentes.md) para conocer el alcance de cada fuente.
4. Contrasta las fechas, unidades, territorios y grados de certeza. Puedes usar la [tabla de contraste](#plantilla-de-contraste-de-fuentes).
5. Propón un párrafo de la [ficha](#plantilla-de-ficha), justifica el riesgo con la [metodología](https://github.com/brechas-cl/brechas.cl/blob/main/docs/metodologia.md) o revisa una redacción anterior. Si cambia la fuente, indica qué afirmaciones deben revisarse otra vez.

Si hay novedades, indica qué cambió y enlaza la nueva fuente pública. Si detectas un error, señala la sección y propón una corrección fundamentada en una Issue o un PR. Si expone a alguien, sigue la [política de seguridad](SECURITY.md#si-encuentras-información-expuesta) sin reproducir el contenido.

También puedes revisar el [catálogo de fuentes](https://github.com/brechas-cl/brechas.cl/blob/main/docs/catalogo-fuentes.md) o comprobar una [recomendación de las guías](https://github.com/brechas-cl/brechas.cl/blob/main/docs/politica-guias.md). Aporta la sección oficial, la fecha de consulta y tu conclusión en la tarea correspondiente de `brechas.cl`, sin incluir casos reales en ese repositorio.

## Pauta de redacción

Escribe para quien acaba de enterarse de una brecha. El comienzo de la ficha debe permitirle responder cinco preguntas:

| Pregunta | Qué debe quedar claro |
| --- | --- |
| ¿Qué ocurrió? | El hecho y las organizaciones involucradas. Distingue la fecha del incidente de la fecha del aviso. |
| ¿Qué datos están involucrados? | Las categorías conocidas y las que aún no se han identificado. Distingue la posibilidad de acceso de un acceso comprobado. |
| ¿Qué se sabe de Chile? | El grupo afectado y la fuente que acredita el impacto local. No infieras que los datos de quien lee la ficha están expuestos. |
| ¿Qué sigue sin confirmarse? | Qué falta por saber y cómo limita la evaluación. Distingue las consecuencias posibles de los daños comprobados. |
| ¿Qué puedo hacer? | El primer paso seguro, para quién sirve y por qué canal oficial. Debe entenderse aunque no haya una guía relacionada. |

**Lenguaje.** Usa español claro de Chile, tus propias palabras y una idea por párrafo. Explica los términos técnicos. Evita el alarmismo y las atribuciones de negligencia sin respaldo. Sigue la [carta fundacional](https://github.com/brechas-cl/brechas.cl/blob/main/docs/fundamentos.md).

**Incertidumbre.** Atribuye cada afirmación a quien pueda respaldarla. Explica qué acredita una actuación oficial sin anticipar su resultado. Si el riesgo es indeterminado, explica por qué, aunque la brecha esté verificada.

**Cifras.** Mantén juntos cantidad, unidad, territorio, grado de certeza y fuente. Distingue personas, cuentas y registros. No sumes grupos que puedan superponerse ni extrapoles una cifra para Chile a partir de una estimación mundial. Una cantidad desconocida no equivale a cero.

**Recomendaciones.** Contrasta cada acción con la [política de las guías](https://github.com/brechas-cl/brechas.cl/blob/main/docs/politica-guias.md#cuándo-admitir-una-recomendación). Si falta respaldo para ese paso en esa situación, omítelo y registra la duda. Si no queda una medida respaldada, deja la ficha pendiente.

## Plantilla de contraste de fuentes

Usa una fila por afirmación y versión del documento. Distingue lo que el emisor acredita de primera mano de lo que atribuye a otra fuente.

| Afirmación | Emisor, título, tipo y enlace al original | Fecha de publicación, versión y fecha de consulta | Sección | Qué respalda o refuta | Contradicciones y límites | Próxima revisión |
| --- | --- | --- | --- | --- | --- | --- |
| | | | | | | |

## Plantilla de ficha

Puedes proponer solo la parte que hayas comprobado. Usa esta pauta para la conversación o para preparar [la ficha en JSON](#enviar-una-ficha-por-pr). No subas notas de trabajo ni archivos adjuntos.

```text
Título y organizaciones involucradas:
Qué ocurrió y a quiénes afecta, en pocas palabras:
Categorías de datos conocidas:
Impacto acreditado en personas en Chile:
Qué sigue sin confirmarse y por qué:
Primer paso, para quién y por qué canal oficial:
Cifras por unidad, territorio, grado de certeza y fuente:
Riesgo: posible daño, evidencia de exposición y límites:
Cronología: hecho, fecha con su precisión y fuente:
Respuesta por organización: anuncio, medida o resultado:
Actuaciones oficiales y estado acreditado:
Referencias públicas que se pueden consultar de forma segura:
Cambio respecto de la versión anterior, fecha y motivo, si corresponde:
Qué queda por revisar:
```

## Revisión de calidad

1. Lee el título y cada frase por separado. Si al quitar el contexto una estimación parece un hecho o una investigación parece una condena, reescribe el texto.
2. Pide a otra persona que responda las cinco preguntas leyendo solo el comienzo de la ficha. Comprueba que identifique el primer paso y el canal.
3. Contrasta cada afirmación con la tabla de fuentes. Si falta un dato, deja constancia del vacío. Revisa los enlaces y omite cualquier detalle que pueda identificar a alguien, incluso al combinarlo con otras publicaciones.

## De la propuesta a la publicación

Para [admitir una ficha](https://github.com/brechas-cl/brechas.cl/blob/main/docs/coleccion-inicial.md), los mantenedores autorizados comprueban por separado la brecha de datos personales y el impacto en personas en Chile. Ambos hechos requieren respaldo público original. Un mismo documento puede acreditar los dos. La noticia que inició la conversación orienta la búsqueda, pero no sustituye esta verificación.

El [procedimiento privado](https://github.com/brechas-cl/brechas.cl/blob/main/docs/investigacion-privada.md) protege los expedientes, permisos, deliberaciones internas y decisiones. Quedan fuera de Git, GitHub, la integración continua y los asistentes. Participar en público no da acceso al expediente.

Antes de integrar, comprueba la habilitación jurídica, la custodia y la rectificación privada. Cada versión requiere, en orden, confirmación de Edición, aprobación de Privacidad y autorización de Publicación sobre el mismo contenido, incluido el permiso expreso de conservación permanente por campo. Si cambia un dato o una fuente, repite la revisión. Ninguna etiqueta, prueba automática o revisión comunitaria equivale a esas decisiones. La integración en `main` puede hacerse desde la primera ficha. La [apertura del sitio](https://github.com/brechas-cl/brechas.cl/blob/main/docs/roadmap.md#condiciones-de-apertura) se decide por separado.

## Correcciones, actualizaciones y retiros

Si un original cambia, aunque conserve la misma dirección, revisa todas las fichas que lo citan y actualiza las afectadas en el mismo PR. El límite de un incidente por PR se aplica a las altas. Una corrección (`correction`) enmienda un error. Una actualización (`update`) incorpora nuevos antecedentes. Edita el archivo vigente, actualiza `publishedOn` y agrega al final de `changes` un objeto con `date` igual a esa fecha, `kind`, `reason` y `scope`. Conserva los cambios anteriores y renueva las tres decisiones por versión.

Ante una exposición personal o la pérdida de autorización, limita el acceso de inmediato. Elimina el archivo y tramita el retiro urgente por separado, aunque la colección quede vacía. Actualiza la revisión del sitio y comprueba las salidas y copias bajo control del proyecto. No reproduzcas lo retirado. El historial puede persistir: sigue [SECURITY.md](SECURITY.md) y la [política de transparencia](https://github.com/brechas-cl/brechas.cl/blob/main/docs/transparencia.md).

Para reincorporar una ficha, usa la misma ruta y solo el texto autorizado de nuevo. Comprueba el control de retiros vigente y renueva las tres decisiones. Usa una fecha de publicación posterior a la anterior. Deja constancia del retiro y del regreso en los respectivos commits de integración, con un motivo apto para difusión. No copies el historial anterior a `changes`. El sitio muestra la ficha vigente como cualquier otra.

## Contribuciones técnicas a este repositorio

Estas instrucciones son para desarrollo local. GitHub ejecuta las comprobaciones para quienes usan el navegador. Con Node.js 24, usa `node verify.mjs --proposal` para el borrador y `node verify.mjs` para la versión completa. Solo si modificas el contrato en `cards.mjs`, actualiza `v3/schema.json` con `node verify.mjs --schema`. Los tres JSON históricos v1 de la raíz se mantienen intactos. V2 corresponde al ensayo del sitio.

`@KroderDev` es el responsable de la revisión técnica indicada en `.github/CODEOWNERS`. Esa revisión y la verificación automática no constituyen aprobación editorial.

### Antes de subir una rama

Trabaja con el historial completo. Revisa archivos, nombres, mensajes y metadatos **antes** de incorporarlos a Git. Actualiza el remoto que apunta a `brechas-cl/registro`: usa `upstream` si `origin` es tu fork. Para un borrador añade `--proposal` inmediatamente después de `verify.mjs` en ambos comandos.

```sh
node verify.mjs
node verify.mjs --history "$(git rev-parse origin/main)"
```

En un fork sustituye `origin/main` por `upstream/main` actualizado. La segunda comprobación recorre los commits posteriores a la base. Cada ficha debe poder interpretarse en UTF-8, pesar como máximo 64 KiB y estar libre de claves duplicadas y escapes redundantes. Solo al revisar versiones intermedias se toleran comas finales y comillas dobles sin escapar alrededor de una frase sencilla dentro de un campo. Si una versión anterior sigue sin poder interpretarse, pide ayuda a Mantenimiento sin copiar el contenido.

El control rechaza cambios en los tres JSON de v1, archivos o campos no admitidos, enlaces restringidos y datos personales que detecte, incluso si se eliminaron después. La última versión debe ser JSON válido y cumplir los requisitos del borrador o de la integración, según corresponda. La verificación automática no evalúa el significado de los textos ni detecta todos los datos personales.

Para migrar, integra primero el productor v3 y verifica su colección vacía. Comprueba la compatibilidad del sitio antes de seleccionar una revisión para la web. Si falla la entrega, suspéndela y genera otra revisión desde el estado vigente. No restaures datos retirados desde una revisión anterior. Consulta el [procedimiento de adquisición](https://github.com/brechas-cl/brechas.cl/blob/main/docs/adquisicion.md).

### Controles del repositorio

`main` requiere PR, rama al día, conversaciones resueltas y `validate` de GitHub Actions. La integración usa *squash*. No se permite borrar `main`, forzar actualizaciones ni mover o borrar etiquetas. Las acciones están fijadas por revisión completa. Para cambiarlas hay que coordinar la lista de acciones permitidas con quien administra el repositorio.

Los agentes deben seguir [AGENTS.md](AGENTS.md). Si intervinieron, indica su alcance y las comprobaciones realizadas. Una instrucción escrita no restringe los permisos de una cuenta: entrega a cada herramienta solo el acceso indispensable y revisa los cambios antes de compartirlos.
