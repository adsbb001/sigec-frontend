# SIGEC Frontend

Interfaz web de **SIGEC** (Sistema de Gestión de Cobranzas), desarrollada con Angular para administrar socios, puestos, conceptos de cobro, cargos, pagos y reportes de una asociación de comerciantes.

## Funcionalidades

- Inicio de sesión con autenticación por token JWT.
- Panel general con indicadores operativos y alertas.
- Gestión de socios y puestos.
- Gestión de conceptos de cobro.
- Emisión individual y masiva de cargos.
- Historial y anulación de lotes de emisión.
- Registro de pagos, recibos internos y cobros parciales del día.
- Consulta de estado de cuenta, recibos, recaudación y morosidad.
- Administración de usuarios con roles `ADMIN` y `TESORERO`.
- Rutas protegidas y cierre automático de sesión ante respuestas HTTP 401.

## Tecnologías

- Angular 22.3
- TypeScript 6
- RxJS 7
- Angular Router
- Angular HTTP Client e interceptores funcionales
- Señales y propiedades computadas de Angular
- Formularios reactivos
- Vitest a través de Angular CLI

## Requisitos

- Node.js compatible con Angular 22.
- npm.
- Backend SIGEC disponible en `http://localhost:8080`.

La dirección del backend está configurada directamente en los servicios HTTP de `src/app/services/`. Actualmente se usa:

```text
http://localhost:8080/api
```

## Instalación

Desde la raíz del proyecto:

```bash
npm ci
npm start
```

La aplicación de desarrollo queda disponible en `http://localhost:4200/`.

Para iniciar con una configuración distinta a la predeterminada:

```bash
npm run ng -- serve
```

## Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm start` | Ejecuta el servidor de desarrollo. |
| `npm run build` | Genera el build de producción en `dist/sigec-frontend/browser/`. |
| `npm run watch` | Genera el build de desarrollo y continúa observando cambios. |
| `npm test -- --watch=false` | Ejecuta las pruebas unitarias una sola vez. |
| `npm run ng -- <comando>` | Ejecuta cualquier comando del Angular CLI. |

## Acceso y permisos

- Todas las pantallas operativas exigen una sesión activa.
- `/login` solo está disponible para usuarios no autenticados.
- `/usuarios` exige el rol `ADMIN`.
- El token recibido en el inicio de sesión se conserva en `localStorage` y se agrega automáticamente a las solicitudes HTTP.
- Ante un error 401 en una solicitud autenticada, la sesión se elimina y la aplicación redirige a `/login`.

## Rutas principales

| Ruta | Pantalla |
| --- | --- |
| `/login` | Inicio de sesión |
| `/panel` | Panel general |
| `/socios` | Gestión de socios |
| `/puestos` | Gestión de puestos |
| `/conceptos` | Conceptos de cobro |
| `/cargos` | Cargos emitidos |
| `/carga-masiva` | Generación masiva de cargos |
| `/lotes` | Lotes de emisión |
| `/caja` | Caja y registro de pagos |
| `/reportes` | Estado de cuenta y reportes |
| `/usuarios` | Gestión de usuarios |

## Reportes disponibles

- Estado de cuenta de un socio.
- Consulta de recibos con filtros.
- Recaudación agrupada por período.
- Recaudación agrupada por método de pago.
- Recaudación agrupada por concepto.
- Resumen de morosidad.
- Descarga del PDF de un recibo.

## Estructura resumida

```text
src/
├── app/
│   ├── components/     Pantallas y componentes standalone
│   ├── guards/         Protección de rutas
│   ├── interceptors/   Autenticación HTTP
│   ├── models/         Tipos del dominio
│   └── services/       Clientes HTTP del backend
├── main.ts
└── styles.css
```

## Desarrollo

Los componentes siguen una estructura por funcionalidad. Cada vista puede incluir sus archivos TypeScript, HTML y CSS, y las pruebas correspondientes se colocan junto al componente.

Ejemplo para crear una nueva pantalla:

```bash
npm run ng -- generate component components/nombre-componente
```

## Documentación técnica

La descripción detallada de rutas, servicios, modelos, validaciones y arquitectura se encuentra en [documentacion.md](./documentacion.md).
