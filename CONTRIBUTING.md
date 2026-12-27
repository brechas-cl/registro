# Cómo contribuir

En la versión 1 de preparación, solo se admiten cambios técnicos o de documentación que mantengan el contrato descrito en el [README](README.md) y el registro vacío. Antes de abrir una solicitud de cambio (PR), revisa los archivos, el historial de la rama y el texto que vas a publicar. Ejecuta `node verify.mjs` desde la raíz del repositorio integrado con Node.js 24.

No incluyas datos reales, ejemplos, adjuntos, datos personales, credenciales ni antecedentes privados. La prohibición rige para los archivos, el historial de Git, las incidencias, las solicitudes de cambio y sus comentarios. Tampoco incluyas enlaces que den acceso a filtraciones o expedientes. Las solicitudes sobre casos o personas no se tramitan por Git: no hay recepción habilitada en esta etapa. Revisa la [política de seguridad](SECURITY.md).

`@KroderDev` es el responsable de la revisión técnica indicada en `.github/CODEOWNERS`. Esa revisión y la verificación automática no constituyen aprobación editorial. Toda publicación de casos en una etapa futura requerirá revisión humana y autorización editorial, además de una revisión de privacidad.

## Antes de subir una rama

Trabaja desde `main` actualizada, con el historial completo. Inspecciona los cambios **antes** de incorporarlos a Git. Una vez preparados los commits, comprueba el árbol y el historial local con Node.js 24:

```sh
node verify.mjs
node verify.mjs --history "$(git rev-parse origin/main)"
```

La segunda comprobación recorre los commits posteriores a la base. Rechaza cambios en los tres JSON de la versión 1, archivos fuera de la lista permitida y tipos de archivo no admitidos, incluso si se corrigieron después. Si aparece material restringido, detente y sigue [SECURITY.md](SECURITY.md). Borrar un archivo en otro commit no impide divulgarlo al subir la rama. La verificación automática no evalúa el significado de los textos ni detecta todos los datos personales.

## Controles del repositorio

`main` requiere PR, rama al día, conversaciones resueltas y `validate` de GitHub Actions. La integración usa *squash*. No se permite borrar `main`, forzar actualizaciones ni mover o borrar etiquetas. Las acciones están fijadas por revisión completa. Para cambiarlas hay que coordinar la lista de acciones permitidas con quien administra el repositorio.

Los agentes deben seguir [AGENTS.md](AGENTS.md). Si intervinieron, indica su alcance y las comprobaciones realizadas. Una instrucción escrita no restringe los permisos de una cuenta: entrega a cada herramienta solo el acceso indispensable y revisa los cambios antes de compartirlos.
