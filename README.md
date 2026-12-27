# brechas-cl/registro

Este es el repositorio de datos del registro público de brechas de seguridad en Chile. Es parte de brechas.cl, una iniciativa independiente y gratuita que busca documentar, verificar y divulgar brechas que comprometan datos personales en Chile, con información pública, accesible y sustentada en evidencia.

El registro público está separado del repositorio de software `brechas-cl/brechas.cl`. El expediente privado, que puede contener evidencia y otros antecedentes que no se publican, se mantiene fuera de Git, incluso de repositorios privados.

## Versión 1: preparación

El contrato solo admite un registro vacío. En esta etapa no se publican casos y no hay ningún canal habilitado para recibir denuncias, antecedentes, solicitudes de rectificación o retiro ni reportes de seguridad.

El contrato define tres archivos en la raíz:

- `manifest.json`: indica la versión e incluye las sumas SHA-256 de `registry.json` y `schema.json`.
- `schema.json`: define la única estructura admitida en esta versión: el registro vacío.
- `registry.json`: contiene la versión y las listas vacías de organizaciones, fuentes, incidentes e historial.

Para verificar el repositorio de destino ya integrado, ejecuta desde su raíz con Node.js 24:

```sh
node verify.mjs
```

No subas datos reales, ejemplos (ni siquiera ficticios), adjuntos, datos personales ni antecedentes privados. Esta regla también se aplica a las solicitudes de cambio (PR). Consulta la [guía de contribución](CONTRIBUTING.md), la [política de seguridad](SECURITY.md) y las [restricciones para agentes](AGENTS.md).

## Licencia

[CC BY 4.0](LICENSE) se aplica únicamente a los derechos de brechas.cl sobre la selección y organización de sus propios metadatos. No cubre el software, los textos editoriales, la identidad visual ni el material de terceros.
