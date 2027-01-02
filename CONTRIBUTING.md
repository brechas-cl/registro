# Cómo contribuir al registro

## Tu primer aporte

¿Encontraste una noticia, un aviso de una organización o un comunicado de una autoridad? **Puedes aportar el enlace aunque todavía falten fechas, cifras o documentos originales.** Solo necesitas una cuenta de GitHub y un navegador.

1. [Busca la organización en Discussions](https://github.com/brechas-cl/registro/discussions), el foro del registro. Compara las fechas y lo ocurrido: una organización puede tener más de un incidente.
2. **Si ya se habla del mismo hecho**, comenta en esa conversación. Pega el enlace y explica qué confirma, qué contradice o qué pregunta deja abierta. Con eso basta.
3. **Si el hecho es nuevo**, [abre una conversación en General](https://github.com/brechas-cl/registro/discussions/new?category=general). Escribe un título neutral con el nombre de la organización y completa estas tres líneas en el mensaje:

```text
Organización:
Enlace a la fuente pública:
¿Qué dice la fuente que indica que el incidente pudo afectar a personas en Chile?
```

Si la noticia es internacional, identifica al grupo que podría incluir a personas en Chile. Por ejemplo, si la fuente señala que la exposición abarca a todos los usuarios de un servicio en América Latina y el servicio se usa en Chile, explica ese vínculo. La presencia comercial de la organización o una cifra mundial por sí solas no bastan.

**Antes de publicar, [revisa el texto y el destino del enlace](SECURITY.md#qué-puedes-discutir-en-público).** La conversación es pública. Describe categorías de datos. No compartas RUT, nombres de víctimas, capturas, adjuntos, credenciales, relatos personales ni enlaces a filtraciones.

Puedes dejarlo aquí, [seguir investigando con la comunidad](#investigación-documental) o [redactar una ficha](#enviar-una-ficha-por-pr). Para pedir ayuda usa [Q&A](https://github.com/brechas-cl/registro/discussions/categories/q-a). Para debatir criterios editoriales usa [Ideas](https://github.com/brechas-cl/registro/discussions/categories/ideas). Reserva las [Issues](https://github.com/brechas-cl/registro/issues/new) para errores concretos o mejoras. Si encuentras información personal expuesta, [repórtala sin copiarla](SECURITY.md#si-encuentras-información-expuesta).

## Enviar una ficha por PR

Una **ficha** resume un incidente y cita sus fuentes. Una **PR** (*pull request*) es una solicitud para incorporar tu propuesta al registro. Puedes abrirla directamente, sin pasar por Discussions ni por Issues. No necesitas instalar nada.

> Si estás leyendo una propuesta de esta guía, comprueba que la [portada de `main`](https://github.com/brechas-cl/registro/tree/main) ya ofrezca **Crear una ficha desde GitHub**. Mientras esa opción no aparezca, [comparte tu aporte en Discussions](#tu-primer-aporte).

Busca la organización entre [las PR abiertas y cerradas](https://github.com/brechas-cl/registro/pulls?q=is%3Apr). Si hay una PR abierta sobre el mismo hecho, colabora allí. Si la ficha ya está en `main`, [actualiza el archivo existente](#correcciones-actualizaciones-y-retiros). Para un incidente nuevo, usa una PR por incidente.

### Campos de la propuesta

Antes de crear la ficha, busca cada organización en el [catálogo](organizaciones/). Comprueba que sea la entidad correcta y copia su `id`. Si falta o tienes dudas, [pide ayuda en Discussions](#tu-primer-aporte) y espera a que esté en el catálogo. No inventes un identificador.

Copia este bloque completo. Es una plantilla en formato JSON: escribe **solo entre las comillas vacías**, sin borrar los signos que las rodean.

```json
{
  "summary": "",
  "impactInChile": "",
  "organizationIds": [""],
  "sources": [{ "url": "" }]
}
```

| Dónde escribir | Qué escribir |
| --- | --- |
| `summary` | ¿Qué ocurrió según la fuente? Distingue lo confirmado de lo que aún se investiga. |
| `impactInChile` | ¿Qué indica un posible impacto en personas en Chile? Señala quién lo informó. |
| `organizationIds` | Identificador del catálogo. Si hay varias organizaciones, separa los identificadores con comas, cada uno entre comillas. |
| `url` dentro de `sources` | Enlace público directo a la noticia o al documento. |

Cada texto debe incluir al menos una letra o un número visible. Usa «comillas latinas» para citar dentro del texto y evita espacios al principio o al final. Copia el enlace HTTPS desde el navegador, con el dominio en minúsculas y sin `?`, `#`, `;`, `%` ni `&`. Si no cumple esos requisitos, busca otro enlace al mismo documento o pide ayuda en Discussions. No recortes la dirección si eso cambia el destino.

### Guardar el borrador en GitHub

1. [Crea un archivo](https://github.com/brechas-cl/registro/new/main). Si GitHub te ofrece crear un *fork*, acepta. Es una copia del repositorio en tu cuenta donde puedes trabajar sin cambiar el registro oficial. Si no aparece el editor, [crea tu copia](https://github.com/brechas-cl/registro/fork) o abre la que ya tienes y elige **Add file → Create new file**.
2. En el nombre del archivo escribe `fichas/<id>.json`. Sustituye `<id>` por un nombre breve que distinga el incidente, de hasta 100 caracteres. Usa letras minúsculas sin tildes, números y guiones simples entre palabras. Escribe también `fichas/` aunque la carpeta aún no exista. Pega y completa la plantilla.
3. **Revisa antes de guardar.** Comprueba el vínculo con Chile, [los enlaces y el texto](SECURITY.md), el nombre del archivo y los datos de autoría. Incluso un borrador o una copia descartada pueden quedar públicos para siempre. Si usas [un agente](AGENTS.md), revisa y autoriza cada envío y su contenido exacto.
4. Pulsa **Commit changes** o **Propose changes**. Elige una rama nueva si GitHub te lo pregunta. La rama es el espacio donde guardarás los cambios de esta propuesta. Cada versión guardada se llama *commit*.
5. Abre la solicitud hacia `main` de `brechas-cl/registro`. Si vuelves a la portada de tu copia, selecciona la rama donde guardaste el archivo y usa **Contribute → Open pull request**. En el menú junto a **Create pull request**, elige **Create draft pull request**. Un borrador permite recibir comentarios mientras sigues trabajando. Indica en la descripción qué falta o en qué necesitas ayuda.

Cuando el texto se entienda y hayas contrastado las fuentes, pulsa **Ready for review** para pedir revisión. Si ya llegaste a ese punto, puedes elegir **Create pull request** directamente. **No necesitas completar la ficha a solas ni inventar una fecha de publicación.**

### Completar la ficha

En la pestaña **Checks** de la PR, abre `proposal` de la última versión que guardaste y revisa el resumen. Para hacer cambios, abre el archivo en la rama de tu propuesta, pulsa el lápiz y guarda en **esa misma rama**. La PR se actualiza sola.

- **`proposal` pasó:** la propuesta se puede revisar. El resumen indica qué falta. Mientras falten campos o la PR sea un borrador, es normal que `pendiente` aparezca como omitido y `validate` aún no se ejecute.
- **`proposal` falló:** revisa el mensaje. Puedes corregir el texto, una fecha, el tipo de fuente o una coma final. Al guardar, GitHub repetirá la comprobación.
- **`validate` se ejecuta** cuando la PR está lista para revisión y contiene los campos necesarios. Si falla, corrige lo indicado en la misma PR. Si pasa, los mantenedores autorizados [deciden si integran la ficha](#de-la-propuesta-a-la-publicación).

Mantenimiento te ayuda a completar las referencias y confirma `publishedOn`, la fecha de publicación de la ficha. Si trabajas desde un fork, puedes permitir que editen tu rama. Si prefieres editarla tú, pide que te sugieran los cambios en la PR y guárdalos en esa misma rama.

Si el aviso menciona datos restringidos en el historial, detente y sigue [SECURITY.md](SECURITY.md). Corregir la ficha no borra lo que ya se compartió.

### Para quien revisa la ficha

- Completa el [contrato v1 de fichas](v1/schema.json) con un `title` neutral de hasta 120 caracteres. El nombre del archivo sin extensión identifica la ficha. Si incluyes `id`, debe coincidir. Usa fechas `AAAA-MM-DD` salvo cuando el esquema admita una fecha parcial.
- Comprueba cada referencia al [catálogo](#catálogo-de-organizaciones). Para las fuentes añade `id`, `title`, `publisher`, `publishedOn` (fecha del documento) y `kind` (`original`, `secondary` o `information_request`). Una solicitud de antecedentes solo acredita que se pidió información. Usa el mismo formato de identificador que para la ficha. Reutiliza el mismo identificador y los mismos datos cuando varias fichas citen una fuente. `accessedOn` es opcional y puede variar entre fichas.
- En `facts` incluye una lista de objetos con `fact` y `sourceId`. Acredita `personal_data_breach` e `impact_in_chile` por separado. Cada referencia debe apuntar a una fuente `original` de la misma ficha. Completa en `impactInChile` el alcance realmente acreditado.
- Puedes dejar `recommendedActions` vacío mientras investigas. Para integrar la ficha, añade al menos un objeto con `action` y `sourceId`. Indica en `action` para quién sirve la medida. Usa `uncertainty` para explicar qué se ignora. Es obligatoria si omites `risk` por falta de evidencia.
- Para las categorías documentadas, usa `dataCategories` con `category`, `sourceId` y `status` (`confirmed`, `possible` o `ruled_out`). Para las cifras, usa `figures` con `value` entero, `unit` (`people`, `records` o `accounts`), `scope`, `precision` (`confirmed` o `estimated`) y `sourceId`. Usa `chile` para todo Chile y `territory` con un nombre para otros territorios. Cita originales y omite cifras desconocidas.
- Si corresponde, fundamenta `risk` con `severity` (`limited`, `substantial` o `severe`), `exposure` (`contained`, `possible` o `confirmed`), `explanation`, `harmSourceId` y una lista `exposureSourceIds`. El grupo o la organización que indiques debe tener al menos una categoría confirmada o posible en ese mismo alcance. El sitio calcula el nivel.
- Al preparar la integración, Mantenimiento confirma `publishedOn`, la fecha de publicación de esta versión en el registro. No inventes fechas ni agregues nombres de revisores o decisiones internas.

Cada archivo admite hasta 64 KiB. Para un alta, edita solo la ficha nueva, sin historial previo en `changes`. Si necesitas corregir o retirar otra ficha, hazlo en una PR aparte. Omite los datos opcionales desconocidos. No tienes que generar otros archivos.

### Guías prácticas

Propón los cambios a una [guía práctica](guias/) en una PR aparte. Explica qué cambia y por qué. Pide una revisión humana de cada versión según la [política editorial](https://github.com/brechas-cl/brechas.cl/blob/main/docs/politica-guias.md). Git conserva el historial. No copies la bitácora ni la gestión editorial al JSON.

Usa el [esquema v1 de guías](v1/guide.schema.json). En cada paso cita la sección de la fuente oficial e indica en `checkedOn` cuándo la consultaste. Solo las guías `published` se muestran en el sitio y solo pueden enlazar otras guías publicadas en `relatedPaths`. Para retirar una guía publicada, conserva su ruta, usa `withdrawn` y actualiza los enlaces desde otras guías. No vuelvas a marcarla como borrador (`draft`).

### Catálogo de organizaciones

Toda ficha nueva o reincorporada requiere `organizationIds` desde el primer borrador. Incluye al menos un identificador, sin repeticiones y en el orden en que deben aparecer las organizaciones. Por ejemplo, si el archivo fuera `organizaciones/entidad-ejemplo.json`, escribirías `"organizationIds": ["entidad-ejemplo"]`. No copies los datos de la organización a la ficha.

Si una ficha histórica todavía usa `organizations`, puedes conservar ese campo al corregirla o sustituirlo por `organizationIds` cuando todas las entidades estén en el catálogo. Nunca combines ambos campos ni vuelvas a `organizations` después de la migración.

Cada archivo `organizaciones/<id>.json` admite hasta 64 KiB. Incluye `id` igual al nombre del archivo sin extensión y `name`. Conserva el identificador aunque cambie el nombre de la organización. Los únicos campos opcionales son `sector`, `ownership` y `country` (país de la sede). Elige el sector entre los valores del [esquema de organizaciones](v1/organization.schema.json) y omite los datos desconocidos. Si una ficha incluye directamente una organización del catálogo con el mismo `id`, todos los campos y valores deben coincidir. Ante un aviso de posible alias, comprueba si se trata de la misma entidad. Dos organizaciones pueden tener el mismo nombre.

Antes de corregir el catálogo, compara el resultado con la última publicación confirmada. Identifica todas las fichas afectadas, incluso si solo cambia el nombre que muestra el sitio para distinguir organizaciones homónimas. Renueva las tres decisiones para cada ficha afectada. El verificador avisa de cambios directos en los datos compartidos, pero no detecta todos los cambios de presentación.

Conserva las referencias sin copiar los datos del catálogo. Si corriges un dato que cambia el sentido de una ficha, registra la fecha y el motivo en `changes` según el procedimiento de [correcciones](#correcciones-actualizaciones-y-retiros). Separa esas correcciones de las altas. Antes de retirar una organización, comprueba que ninguna ficha siga haciendo referencia a su identificador.

## Investigación documental

Puedes participar en cualquier conversación sin postular ni esperar una asignación. Una pregunta, una fuente adicional o una corrección ya ayudan. Investiga también cuando la organización no haya respondido o niegue el incidente. Busca documentos de primera mano, incluidas investigaciones independientes. Si dos fuentes discrepan, indica quién dice qué y deja abierta la pregunta. Evita atribuir responsabilidades sin evidencia.

**Que no puedas publicar una fuente no anula lo que aporta a la investigación.** Puede cambiar qué necesitas comprobar o alertarte de que una afirmación es demasiado categórica. Si contiene información expuesta, sigue [SECURITY.md](SECURITY.md#si-encuentras-información-expuesta). Continúa el contraste sin compartir el material ni instrucciones para encontrarlo. Si es el único antecedente, la pregunta sigue abierta: no presentes el hecho como confirmado ni como refutado. Sin un enlace seguro, espera antes de abrir una propuesta pública.

### Cómo avanzar entre varias personas

1. Compara el período, el origen y los sistemas afectados. Si varias organizaciones participaron en un mismo incidente, prepara una sola ficha. Un oficio, una demanda o una actualización no bastan para contar otro incidente.
2. Busca los documentos originales. ¿Qué se sabe de la exposición de datos personales? ¿Qué indica que afectó a personas en Chile? La sede de la organización no acredita el impacto local.
3. Identifica [qué comprobó cada fuente](docs/metodologia.md#identidad-de-las-fuentes). Un organismo puede publicar la declaración de un tercero sin confirmarla. Revisa la versión vigente, las rectificaciones y las condiciones de uso del original. Si hay dudas sobre el permiso para reutilizarlo, pide una revisión jurídica antes de hacerlo.
4. Contrasta las fechas, unidades, territorios y grados de certeza. Puedes usar la [tabla de contraste](#plantilla-de-contraste-de-fuentes).
5. Propón un párrafo de la [ficha](#plantilla-de-ficha), justifica el riesgo con la [metodología](docs/metodologia.md) o revisa una redacción anterior. Si cambia la fuente, indica qué afirmaciones deben revisarse otra vez.

Si hay novedades, indica qué cambió y enlaza la nueva fuente pública en la misma conversación. Si detectas un error, señala la sección y propón una corrección fundamentada en una Issue o una PR. Si expone a alguien, sigue la [política de seguridad](SECURITY.md#si-encuentras-información-expuesta) sin reproducir el contenido.

Propón aquí las mejoras a los [criterios de investigación](docs/metodologia.md#independencia-de-la-investigación). Para comprobar una [recomendación de las guías](https://github.com/brechas-cl/brechas.cl/blob/main/docs/politica-guias.md), aporta la sección oficial, la fecha de consulta y tu conclusión. Los cambios de software se proponen en `brechas.cl`, sin incluir casos reales.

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

**Incertidumbre.** Atribuye cada afirmación a quien pueda respaldarla. Distingue «la organización no informó la cifra», «no pudimos corroborarla» y «las fuentes discrepan». Explica qué acredita una actuación oficial sin anticipar su resultado. Si el riesgo es indeterminado, explica por qué, aunque la brecha esté verificada.

**Cifras.** Mantén juntos cantidad, unidad, territorio, grado de certeza y fuente. Distingue personas, cuentas y registros. No sumes grupos que puedan superponerse ni extrapoles una cifra para Chile a partir de una estimación mundial. Una cantidad desconocida no equivale a cero.

**Recomendaciones.** Contrasta cada acción con la [política de las guías](https://github.com/brechas-cl/brechas.cl/blob/main/docs/politica-guias.md#cuándo-admitir-una-recomendación). Si falta respaldo para ese paso en esa situación, omítelo y registra la duda. Si no queda una medida respaldada, deja la ficha pendiente.

## Plantilla de contraste de fuentes

Usa una fila por afirmación y versión del documento. Distingue lo que el emisor acredita de primera mano de lo que atribuye a otra fuente. En público, incluye solo referencias seguras. No registres aquí material reservado ni pistas para localizarlo.

| Afirmación | Emisor, título, tipo y enlace al original | Fecha de publicación, versión y fecha de consulta | Sección | Qué respalda o refuta | Contradicciones y límites | Próxima revisión |
| --- | --- | --- | --- | --- | --- | --- |
| | | | | | | |

## Plantilla de ficha

Esta pauta sirve para ordenar la investigación. Puedes aportar un párrafo en la conversación. Para crear el archivo usa [la plantilla JSON de cuatro campos](#campos-de-la-propuesta). No pegues esta lista en el archivo ni subas notas de trabajo o adjuntos.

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
2. Pide una segunda lectura del comienzo de la ficha. Comprueba que quien lo lea pueda responder las cinco preguntas e identificar el primer paso y el canal sin consultar el resto.
3. Contrasta cada afirmación con la tabla de fuentes. Si falta un dato, deja constancia del vacío. Revisa los enlaces y omite cualquier detalle que pueda identificar a alguien, incluso al combinarlo con otras publicaciones.

## De la propuesta a la publicación

Para admitir una ficha, los mantenedores autorizados [comprueban por separado la brecha de datos personales y el impacto en personas en Chile](docs/metodologia.md#qué-casos-consideramos-en-chile). Ambos hechos requieren respaldo público original. Un mismo documento puede acreditar los dos. Una investigación de primera mano puede ser original aunque no provenga de la organización afectada. Una noticia que solo reproduce declaraciones ajenas no sustituye esa verificación.

La [verificación editorial propia](docs/metodologia.md#verificación-editorial-propia) y la custodia privada se ensayan solo con datos ficticios. No está habilitada la apertura de expedientes reales. Los expedientes, permisos, deliberaciones internas y decisiones quedan fuera de Git, GitHub, la integración continua y los asistentes. Participar en público no da acceso al expediente.

Antes de integrar, comprueba la habilitación jurídica, la custodia y la rectificación privada. Cada versión requiere, en orden, confirmación de Edición, aprobación de Privacidad y autorización de Publicación sobre el mismo contenido, incluido el permiso expreso de conservación permanente por campo. Si cambia un dato o una fuente, repite la revisión. Ninguna etiqueta, prueba automática o revisión comunitaria equivale a esas decisiones. La integración en `main` puede hacerse desde la primera ficha.

## Correcciones, actualizaciones y retiros

Si detectas un error o encuentras nuevos antecedentes, puedes [avisar en una Issue](https://github.com/brechas-cl/registro/issues/new) con la fuente pública. Si prefieres proponer el cambio, abre la ficha vigente, pulsa el lápiz y conserva el nombre del archivo. Guarda tus cambios en una rama nueva y sigue el [paso 5 para abrir la PR](#guardar-el-borrador-en-github).

Una corrección (`correction`) enmienda un error. Una actualización (`update`) incorpora nuevos antecedentes. Si un original cambia, aunque conserve la misma dirección, revisa todas las fichas que lo citan y actualiza las afectadas en la misma PR. El límite de un incidente por PR se aplica a las altas.

Antes de integrar, Mantenimiento confirma `publishedOn` para esta versión. Conserva las entradas anteriores de `changes` y agrega al final un objeto por cambio con `date` igual a esa fecha, `kind`, `reason` y `scope`. Renueva las tres decisiones por versión.

Ante una exposición personal o la pérdida de autorización, limita el acceso de inmediato. Elimina el archivo y tramita el retiro urgente por separado, aunque la colección quede vacía. Actualiza la revisión del sitio y comprueba las salidas y copias bajo control del proyecto. No reproduzcas lo retirado. El historial puede persistir: sigue [SECURITY.md](SECURITY.md) y la [política de transparencia](https://github.com/brechas-cl/brechas.cl/blob/main/docs/transparencia.md).

Para reincorporar una ficha, usa la misma ruta y solo el texto autorizado de nuevo. Comprueba el control de retiros vigente y renueva las tres decisiones. Usa una fecha de publicación posterior a la anterior. Deja constancia del retiro y del regreso en los respectivos commits de integración, con un motivo apto para difusión. No copies el historial anterior a `changes`. El sitio muestra la ficha vigente como cualquier otra.

## Contribuciones técnicas a este repositorio

Estas instrucciones son para desarrollo local. GitHub ejecuta las comprobaciones para quienes usan el navegador. Con Node.js 24, usa `node verify.mjs --proposal` para el borrador y `node verify.mjs` para la versión completa. El verificador comprueba los bytes de `v1/schema.json` y aplica sus reglas con `v1/validation.mts`.

El [ADR 0014](https://github.com/brechas-cl/brechas.cl/blob/main/docs/architecture/decisions/0014-organization-catalog.md) define cómo comparten el catálogo el registro y el sitio. Ambos deben reconocer la misma huella SHA-256 de [v1/organization.schema.json](v1/organization.schema.json): `3624853aa773c58c492ceed8a79d1f708077ef385216254841a28b0999e93722`. Este archivo activa el catálogo solo con v1. Sin él, no se admiten la carpeta ni las referencias nuevas. Una vez activado, el marcador debe conservarse. Las fichas v1 clásicas siguen siendo válidas.

El verificador valida todas las organizaciones, incluso las que no tienen ficha, y resuelve las referencias antes de aplicar las reglas de v1. El lector debe mostrar solo las organizaciones vinculadas a fichas. Ensaya la transición y las correcciones compartidas con datos sintéticos antes de integrar.

Para probar el validador, ejecuta `node --test verify.test.mjs` con Node.js 24 y Git. Las pruebas usan datos sintéticos y repositorios temporales para comprobar altas, correcciones, retiros, historial, referencias compartidas y textos Unicode. Funcionan con la colección vacía, sin instalar dependencias ni descargar el sitio. GitHub Actions ejecuta el mismo comando en cada PR y al integrar en `main`.

`@KroderDev` es el responsable de la revisión técnica indicada en `.github/CODEOWNERS`. Esa revisión y la verificación automática no constituyen aprobación editorial.

### Antes de subir una rama

Trabaja con el historial completo. Revisa archivos, nombres, mensajes y metadatos **antes** de incorporarlos a Git. Actualiza el remoto que apunta a `brechas-cl/registro`: usa `upstream` si `origin` es tu fork. Para un borrador añade `--proposal` inmediatamente después de `verify.mjs` en ambos comandos.

```sh
node verify.mjs
node verify.mjs --history "$(git rev-parse origin/main)"
```

Antes del commit, la primera comprobación contrasta el uso de `organizationIds` con `HEAD` y, si existe, `upstream/main` u `origin/main`, en ese orden. Sin Git solo valida la instantánea v1. En un fork sustituye `origin/main` por `upstream/main` actualizado en el segundo comando. Esta comprobación recorre los commits posteriores a la base y también rechaza altas con `organizations` o retrocesos en versiones intermedias con catálogo.

Cada ficha debe poder interpretarse en UTF-8, pesar como máximo 64 KiB y estar libre de claves duplicadas y escapes redundantes. Solo al revisar versiones intermedias se toleran comas finales y comillas dobles sin escapar alrededor de una frase sencilla dentro de un campo. Si una versión anterior sigue sin poder interpretarse, pide ayuda a Mantenimiento sin copiar el contenido.

El control rechaza cambios en los tres JSON históricos de la raíz, archivos o campos no admitidos, referencias al catálogo sin destino, enlaces restringidos y datos personales que detecte, incluso si se eliminaron después. La última versión debe ser JSON válido y cumplir los requisitos del borrador o de la integración, según corresponda. La comparación histórica llega hasta `HEAD`: los cambios sin confirmar solo se comprueban como árbol de trabajo. La verificación automática no evalúa el significado de los textos ni detecta todos los datos personales.

### Actualización del sitio

Cuando `validate` confirma un cambio integrado en `main`, `refresh` envía a la CI del sitio solo el SHA del commit. La vista previa (`preview.brechas.cl`) usa el código de `main` del sitio. Producción (`brechas.cl`) mantiene la portada «En preparación» hasta la primera versión estable a partir de `v1.0.0`; desde entonces usa la última versión estable compatible.

### Controles del repositorio

`main` requiere PR, rama al día, conversaciones resueltas y `validate` de GitHub Actions. La integración usa *squash*. No se permite borrar `main`, forzar actualizaciones ni mover o borrar etiquetas. Las acciones están fijadas por revisión completa. Para cambiarlas hay que coordinar la lista de acciones permitidas con quien administra el repositorio.

Los agentes deben seguir [AGENTS.md](AGENTS.md). Si intervinieron, indica su alcance y las comprobaciones realizadas. Una instrucción escrita no restringe los permisos de una cuenta: entrega a cada herramienta solo el acceso indispensable y revisa los cambios antes de compartirlos.
