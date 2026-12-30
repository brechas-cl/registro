# Cómo contribuir al registro

## Tu primer aporte

**Puedes proponer un incidente si hay indicios de que afectó o pudo afectar a personas en Chile.** Basta con una noticia, un aviso público de la organización o un comunicado de una autoridad que dé cuenta de ese vínculo.

Si el incidente es internacional, explica en una frase qué dato apunta a un posible impacto en Chile. Por ejemplo, la fuente puede indicar que la exposición abarca a todos los usuarios de un servicio en América Latina. Si el servicio se usa en Chile, puedes proponer el incidente aunque la fuente no nombre al país. No basta con que la organización opere en Chile ni con citar una cifra mundial.

Busca la organización en las [conversaciones de registro](https://github.com/brechas-cl/registro/issues). Si ya se investiga el mismo hecho, comenta ahí. Si es nuevo, [abre una propuesta](https://github.com/brechas-cl/registro/issues/new?title=%5BPropuesta%5D%20&body=Organizaci%C3%B3n%3A%0AEnlace%20a%20una%20fuente%20p%C3%BAblica%20segura%3A%0A%C2%BFQu%C3%A9%20relaci%C3%B3n%20tiene%20el%20incidente%20con%20Chile%3F%0A%C2%BFQu%C3%A9%20sabemos%20del%20incidente%3F%20%28opcional%29%0A%0A-%20%5B%20%5D%20Revis%C3%A9%20el%20t%C3%ADtulo%2C%20el%20texto%20y%20el%20enlace.%20No%20expongo%20datos%20personales%20ni%20doy%20acceso%20a%20filtraciones.). Usa un título neutral y completa lo siguiente:

```text
Organización:
Enlace a una fuente pública segura:
¿Qué relación tiene el incidente con Chile?
¿Qué sabemos del incidente? (opcional)

- [ ] Revisé el título, el texto y el enlace. No expongo datos personales ni doy acceso a filtraciones.
```

No necesitas conseguir el documento original ni conocer fechas o cifras para empezar. La comunidad puede buscar los originales y comprobar a quiénes afectó el incidente. Distingue lo que la fuente confirma de lo que aún falta verificar.

La conversación es pública desde el primer mensaje. Describe categorías de datos, nunca valores individuales. No compartas RUT, nombres de víctimas, capturas, adjuntos, credenciales ni enlaces a filtraciones. **[Revisa el enlace y confirma la privacidad](SECURITY.md)** antes de publicar, también al comentar.

## Enviar una ficha por PR

Puedes abrir una solicitud de cambio (PR) directamente. Busca primero si ya existe una ficha o propuesta sobre el mismo hecho. Si existe, trabaja sobre ella. Puedes usar un agente para investigar fuentes públicas y preparar el cambio según [AGENTS.md](AGENTS.md). Una persona debe revisar y autorizar el envío antes de compartir la rama.

1. Clona el repositorio con el historial completo, crea una rama desde `main` actualizada y ejecuta `node verify.mjs` con Node.js 24. Si trabajas desde un fork, sincronízalo primero con `main` de `brechas-cl/registro`. No necesitas instalar dependencias.
2. Crea la carpeta `fichas/` si hace falta. Escribe **un archivo por incidente** en `fichas/<id>.json`, en UTF-8. Puedes asociar [v3/schema.json](v3/schema.json) a esa carpeta en tu editor, sin agregar claves al archivo. Mantén el identificador al corregirlo.
3. Ejecuta `node verify.mjs --proposal`. Corrige los errores y revisa el diff, incluidos los archivos nuevos. Una rama pública ya divulga lo que contiene, aunque el PR se rechace. Comprueba que se pueda conservar permanentemente cada campo y enlace, y revisa también nombres, mensajes y metadatos de Git. Ante dudas usa la conversación pública para pedir orientación general sin exponer el material.
4. Prepara el commit y ejecuta `node verify.mjs --proposal --history "$(git rev-parse origin/main)"`. Sube la rama a tu fork y abre el PR hacia `main` de registro. Atribuye cada afirmación, señala qué falta comprobar y pide aportes concretos. No necesitas esperar la apertura del sitio ni llenar los campos pendientes con suposiciones.

### Campos de la propuesta

| Campo obligatorio | Contenido |
| --- | --- |
| `id` | Identificador estable igual al nombre del archivo sin extensión. Usa minúsculas sin tildes, números y guiones simples entre palabras, hasta 100 caracteres. Aplica la misma regla a los identificadores de fuentes y organizaciones. |
| `title` | Título neutral, hasta 120 caracteres. |
| `summary` | Resumen atribuido que distinga lo informado de lo confirmado. |
| `impactInChile` | Qué indica que el hecho pudo afectar a personas en Chile y quién lo informa. |
| `organizations` | Lista de una o más organizaciones, cada una con `id`, `name`, `sector`, `country` y `ownership` (`public` o `private`). |
| `sources` | Lista de una o más fuentes con `id`, `title`, `publisher`, `url`, `publishedOn` y `kind` (`original` o `secondary`). La fecha es la de publicación del documento. Una noticia puede ser la única fuente inicial. |

Usa fechas `AAAA-MM-DD`, textos sin espacios en los extremos y enlaces HTTPS públicos en su forma canónica, sin parámetros, fragmentos ni secuencias con `%`. Si no hay una URL estable y segura o falta la fecha, empieza por una conversación. No alteres una dirección si cambia el documento. Cada archivo admite hasta 64 KiB. Reutiliza el mismo identificador y los mismos datos para una fuente u organización compartida.

### Completar la ficha

El paso **Comprobar la propuesta y su historial** de la CI permite revisar el borrador. Mientras falte evidencia o la colección no esté regenerada, **Comprobar requisitos de integración** fallará y el control obligatorio `validate` quedará en rojo. Puedes discutir y completar la ficha en la misma rama. Solo se puede integrar cuando ambos pasos pasen.

- En `facts` incluye una lista de objetos con `fact` y `sourceId`. Acredita `personal_data_breach` e `impact_in_chile` por separado. Cada referencia debe apuntar a una fuente `original` de la misma ficha. Completa en `impactInChile` el alcance realmente acreditado.
- Añade `recommendedActions` con al menos una acción respaldada. Usa `uncertainty` para explicar qué se ignora. Es obligatoria si omites `risk` por falta de evidencia.
- Para las categorías conocidas, usa `dataCategories` con `category` y `sourceId`. Para las cifras, usa `figures` con `value` entero, `unit` (`people` o `records`), `scope` (`chile`, `global` o `unknown`), `precision` (`confirmed` o `estimated`) y `sourceId`. Cita originales y omite cifras desconocidas.
- Si corresponde, fundamenta `risk` con `severity` (`limited`, `substantial` o `severe`), `exposure` (`contained`, `possible` o `confirmed`), `explanation`, `harmSourceId` y una lista `exposureSourceIds`. Requiere categorías y fuentes originales. El sitio calcula el nivel.
- Al preparar la integración, Mantenimiento confirma `publishedOn`, la fecha de publicación de esta versión en el registro. No inventes fechas ni agregues nombres de revisores o decisiones internas.

Con la ficha completa, ejecuta `node verify.mjs --generate` para generar `v3/`, revisa el resultado e incluye los cambios generados en la rama. No edites a mano los consolidados ni los tres JSON de la raíz. Repite los [controles de integración](#antes-de-subir-una-rama). Solo una persona autorizada puede integrar la versión tras la [revisión correspondiente](#de-la-propuesta-a-la-publicación).

## Investigación documental

Puedes participar en cualquier conversación sin postular ni esperar una asignación. Una pregunta, una fuente adicional o una corrección ya ayudan. Distingue lo que informa el medio de lo que está comprobado. Si dos fuentes discrepan, indica quién dice qué y deja abierta la pregunta. Evita atribuir responsabilidades sin evidencia.

### Cómo avanzar entre varias personas

1. Compara fechas y organizaciones. ¿Se trata de un hecho distinto o de información nueva sobre el mismo hecho?
2. Busca los documentos originales. ¿Qué se sabe de la exposición de datos personales? ¿Qué indica que afectó a personas en Chile? La sede de la organización no acredita el impacto local.
3. Identifica quién hizo cada afirmación. El organismo que publica un documento puede estar difundiendo la declaración de un tercero. Una republicación no aporta otra confirmación independiente. Consulta el [catálogo de fuentes](https://github.com/brechas-cl/brechas.cl/blob/main/docs/catalogo-fuentes.md) para conocer el alcance de cada fuente.
4. Contrasta las fechas, unidades, territorios y grados de certeza. Puedes usar la [tabla de contraste](#plantilla-de-contraste-de-fuentes).
5. Propón un párrafo de la [ficha](#plantilla-de-ficha), justifica el riesgo con la [metodología](https://github.com/brechas-cl/brechas.cl/blob/main/docs/metodologia.md) o revisa una redacción anterior. Si cambia la fuente, indica qué afirmaciones deben revisarse otra vez.

Si hay novedades, indica qué cambió y enlaza la nueva fuente pública. Si detectas un error, señala la sección y propón una corrección fundamentada. Cuando el hilo ya esté cerrado, abre una `[Actualización]` o `[Corrección]` con la referencia pública vigente. Si expone a alguien, sigue la [política de seguridad](SECURITY.md#si-encuentras-información-expuesta) sin reproducir el contenido.

También puedes revisar el [catálogo de fuentes](https://github.com/brechas-cl/brechas.cl/blob/main/docs/catalogo-fuentes.md) o comprobar una [recomendación de las guías](https://github.com/brechas-cl/brechas.cl/blob/main/docs/politica-guias.md). Aporta la sección oficial, la fecha de consulta y tu conclusión en la tarea correspondiente de `brechas.cl`, sin incluir casos reales en ese repositorio.

### Organización del trabajo

Quienes mantienen el registro indican en la conversación el próximo paso y actualizan las etiquetas según lo que falte. `good first issue` señala una comprobación acotada; `help wanted`, trabajo disponible. Puedes aportar sin tener permisos para cambiar etiquetas.

| Etiqueta prevista | Próximo paso |
| --- | --- |
| `needs:sources` | Localizar el original que falta para respaldar un punto. |
| `needs:verification` | Contrastar un dato, una contradicción o la vigencia de la fuente. |
| `needs:writing` | Redactar lo comprobado y explicar las incertidumbres. |
| `needs:review` | Revisar la propuesta de otra persona con la pauta de calidad. |
| `ready:editorial` | Entregar la propuesta a quienes mantienen el registro para su validación. |

Si queda una discrepancia, los mantenedores explican qué falta, resuelven con respaldo o dejan el punto pendiente. Una propuesta duplicada se remite a la conversación original si sigue siendo seguro hacerlo. Si se descarta, se explica el motivo sin repetir información retirada. La validación oficial puede esperar aunque la revisión comunitaria esté completa.

Quien modera aplica las [reglas de privacidad y retiro](SECURITY.md#moderación) desde la primera intervención. Las propuestas y los comentarios se pueden escribir directamente en GitHub sin esperar un formulario.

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

Si un original cambia, aunque conserve la misma dirección, revisa todas las fichas que lo citan. Una corrección (`correction`) enmienda un error. Una actualización (`update`) incorpora nuevos antecedentes. Edita el archivo vigente, actualiza `publishedOn` y agrega al final de `changes` un objeto con `date` igual a esa fecha, `kind`, `reason` y `scope`. Conserva los cambios anteriores y renueva las tres decisiones por versión.

Ante una exposición personal o la pérdida de autorización, limita el acceso de inmediato. Para retirar una ficha elimina su archivo, ejecuta `node verify.mjs --generate` y tramita la integración urgente, aunque la colección quede vacía. Actualiza la revisión del sitio y comprueba las salidas y copias bajo control del proyecto. No reproduzcas lo retirado. El historial puede persistir: sigue [SECURITY.md](SECURITY.md) y la [política de transparencia](https://github.com/brechas-cl/brechas.cl/blob/main/docs/transparencia.md).

## Contribuciones técnicas a este repositorio

Antes de abrir una solicitud de cambio (PR), revisa los archivos, el historial de la rama y el texto que vas a publicar. Ejecuta `node verify.mjs` desde la raíz del repositorio integrado con Node.js 24.

`@KroderDev` es el responsable de la revisión técnica indicada en `.github/CODEOWNERS`. Esa revisión y la verificación automática no constituyen aprobación editorial.

### Antes de subir una rama

Trabaja desde `main` actualizada, con el historial completo. Inspecciona los cambios **antes** de incorporarlos a Git. Una vez preparados los commits, comprueba el árbol y el historial local con Node.js 24:

```sh
node verify.mjs
node verify.mjs --history "$(git rev-parse origin/main)"
```

La segunda comprobación recorre los commits posteriores a la base. Admite propuestas intermedias y exige la colección completa al final. Rechaza cambios en los tres JSON de la versión 1, archivos fuera de la lista permitida y tipos de archivo no admitidos, incluso si se corrigieron después. Si aparece material restringido, detente y sigue [SECURITY.md](SECURITY.md). Borrar un archivo en otro commit no impide divulgarlo al subir la rama. La verificación automática no evalúa el significado de los textos ni detecta todos los datos personales.

Los formularios de [propuesta](.github/editorial/propuesta.yml), [actualización](.github/editorial/actualizacion.yml) y [corrección](.github/editorial/correccion.yml) son borradores. La base anterior puede carecer de los tres. Desde el primer commit posterior a esa base, deben estar juntos en `.github/editorial/`. El control rechaza una incorporación parcial y las rutas que activarían los formularios. Para activarlos, los mantenedores deberán revisar las rutas permitidas y la configuración de GitHub.

### Controles del repositorio

`main` requiere PR, rama al día, conversaciones resueltas y `validate` de GitHub Actions. La integración usa *squash*. No se permite borrar `main`, forzar actualizaciones ni mover o borrar etiquetas. Las acciones están fijadas por revisión completa. Para cambiarlas hay que coordinar la lista de acciones permitidas con quien administra el repositorio.

Los agentes deben seguir [AGENTS.md](AGENTS.md). Si intervinieron, indica su alcance y las comprobaciones realizadas. Una instrucción escrita no restringe los permisos de una cuenta: entrega a cada herramienta solo el acceso indispensable y revisa los cambios antes de compartirlos.
