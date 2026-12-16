# Documentación de SIGEC Frontend

## 1. Propósito y alcance

SIGEC Frontend es una aplicación web para la gestión de socios, puestos, conceptos de cobro, cargos y pagos de una asociación de comerciantes. Incluye un panel con indicadores y flujos para emitir cargos individual o masivamente y registrar cobros.

Este repositorio contiene la interfaz de usuario de SIGEC y se integra con el backend del sistema, mantenido en un proyecto separado. La aplicación consume su API REST mediante el origen `http://localhost:8080`.

## 2. Tecnologías

- Angular 22.3, con componentes standalone y configuración de aplicación mediante `ApplicationConfig`.
- TypeScript 6.0.
- RxJS para solicitudes HTTP y composición de cargas del panel.
- Formularios reactivos de Angular para altas y operaciones.
- Signals y `computed` para estado reactivo de vistas.
- Angular Router para navegación.
- Vitest como runner de pruebas unitarias, configurado a través de Angular CLI.
- npm 11.19.1 aparece como `packageManager` del proyecto.

## 3. Requisitos y puesta en marcha

Se necesita Node.js compatible con las dependencias del proyecto y npm. Para trabajar con datos reales, se utiliza el backend SIGEC del proyecto separado.

Desde la raíz del proyecto:

```bash
npm ci
npm start
```

La aplicación de desarrollo queda disponible normalmente en `http://localhost:4200`. Para compilar:

```bash
npm run build
```

Otros comandos definidos en `package.json`:

| Comando | Resultado |
| --- | --- |
| `npm start` | Ejecuta `ng serve` para desarrollo. |
| `npm run build` | Genera la compilación de producción en `dist/sigec-frontend`. |
| `npm run watch` | Recompila continuamente con configuración de desarrollo. |
| `npm test -- --watch=false` | Ejecuta las pruebas una vez, sin modo watch. |
| `npm run ng -- <comando>` | Expone el CLI de Angular para otros comandos, por ejemplo `npm run ng -- generate component nombre`. |

Las pruebas unitarias se ejecutan con Vitest mediante Angular CLI.

## 4. Estructura del proyecto

```text
.
├── public/                         Recursos estáticos copiados a la aplicación
├── src/
│   ├── app/
│   │   ├── app.ts / app.html       Marco principal, usuario y navegación
│   │   ├── app.config.ts           Proveedores e interceptor HTTP
│   │   ├── app.routes.ts           Rutas y guards de acceso
│   │   ├── components/
│   │   │   ├── login/              Inicio de sesión
│   │   │   ├── panel/              Indicadores y alertas
│   │   │   ├── socios-list/        Listado y administración de socios
│   │   │   ├── socio-form/         Formulario de socios
│   │   │   ├── puestos-list/       Listado y administración de puestos
│   │   │   ├── puesto-form/        Formulario de puestos
│   │   │   ├── conceptos-list/     Catálogo de conceptos de cobro
│   │   │   ├── concepto-form/      Formulario de conceptos
│   │   │   ├── cargos-list/        Consulta y gestión de cargos
│   │   │   ├── cargo-form/         Emisión de cargo individual
│   │   │   ├── carga-masiva/       Previsualización y emisión en lote
│   │   │   ├── lotes-list/         Historial de lotes
│   │   │   ├── caja-cobrar/        Registro y consulta de pagos
│   │   │   ├── reportes/           Reportes y definiciones
│   │   │   ├── usuarios-list/      Administración de usuarios
│   │   │   ├── usuario-form/       Formulario de usuarios
│   │   │   └── placeholder/        Componente auxiliar de presentación
│   │   ├── guards/                 Protección de rutas
│   │   ├── interceptors/           Envío del token y manejo de sesión
│   │   ├── models/                 Interfaces y tipos del dominio
│   │   └── services/               Acceso HTTP al backend
│   ├── index.html                  Documento HTML de entrada
│   ├── main.ts                     Bootstrap de Angular
│   └── styles.css                  Estilos globales
├── angular.json                    Configuración de build, serve y test
├── package.json                    Dependencias y scripts npm
├── package-lock.json               Versiones bloqueadas de dependencias
├── README.md                       Información inicial del proyecto
├── .gitignore                      Exclusiones de Git
├── tsconfig*.json                  Configuración de TypeScript
├── .vscode/                        Tareas, depuración y extensiones sugeridas
├── .idea/                          Configuración del proyecto para IDE
├── .editorconfig                   Reglas de edición
├── .prettierrc                     Formato de TypeScript y plantillas Angular
└── documentacion.md                Este documento
```

Los componentes de interfaz se organizan por funcionalidad y, cuando corresponde, incluyen TypeScript, plantilla HTML, estilos CSS y pruebas. Los formularios de socios, puestos, conceptos, cargos y usuarios se reutilizan desde sus vistas contenedoras.

## 5. Navegación y módulos

La ruta vacía redirige a `/panel`; las rutas no reconocidas también redirigen al panel. Las páginas operativas requieren una sesión y `/usuarios` requiere el rol `ADMIN`. La ruta `/login` es para usuarios sin sesión. La navegación está definida en `src/app/app.routes.ts` y se presenta en el menú lateral.

| Ruta | Pantalla | Función actual |
| --- | --- | --- |
| `/login` | Acceso al sistema | Inicio de sesión para usuarios con rol administrador o tesorero. |
| `/panel` | Panel general | Indicadores de puestos, socios, deuda pendiente, cobros del día, alertas, recaudación de seis meses y principales deudores. |
| `/socios` | Socios | Lista paginada y buscable; alta, edición, activación y desactivación. |
| `/puestos` | Puestos | Lista paginada y buscable; alta y edición de puestos, asignados a un socio o a la asociación. |
| `/conceptos` | Conceptos de cobro | Lista, creación, edición, activación y desactivación de conceptos. |
| `/cargos` | Cargos emitidos | Consulta con filtros de estado y período, búsqueda local, alta individual y anulación. Permite abrir el flujo masivo. |
| `/carga-masiva` | Generación masiva | Emite cargos por alcance total, sección o socio, con previsualización y confirmación. |
| `/lotes` | Lotes de emisión | Historial de lotes y anulación de lotes. |
| `/caja` | Caja / Cobrar | Selección de deudas, cálculo del total, registro de pago y consulta/anulación de recibos del día. |
| `/reportes` | Reportes | Consulta de seis reportes, filtros, resúmenes y vista o descarga en PDF. |
| `/usuarios` | Gestión de usuarios | Administración de cuentas y roles; acceso para administradores. |

### Flujos principales

1. **Socios y puestos:** crear y mantener los registros base. Un puesto puede pertenecer a un socio (`SOCIO`) o a la asociación (`ASOCIACION`). Para puestos de socio se exige seleccionar un socio activo.
2. **Conceptos:** mantener los tipos de cobro y su monto sugerido. El monto sugerido se copia al formulario de cargo cuando se elige un concepto; se puede ajustar antes de guardar.
3. **Cargo individual:** seleccionar puesto y concepto, indicar período `AAAA-MM` y monto positivo. Solo se cargan puestos y conceptos activos en los selectores.
4. **Emisión por lote:** elegir concepto, período, monto y alcance. La previsualización informa puestos objetivo, cargos a crear, omitidos y monto total. El servidor omite cargos que ya existan. Al completar la emisión, se navega a `/cargos`.
5. **Cobro:** filtrar cargos pendientes por dueño, seleccionar uno o más cargos completos, elegir método de pago y confirmar el total. La interfaz indica que no se admiten pagos parciales. Si se anula un recibo, se espera que el backend devuelva sus ítems a estado pendiente.
6. **Reportes:** seleccionar socios, puestos, conceptos, cargos, lotes o caja; cambiar los filtros para consultar los datos y sus totales; abrir o descargar el resultado en PDF.
7. **Usuarios:** un administrador crea y edita cuentas, asigna el rol `ADMIN` o `TESORERO`, y activa o desactiva usuarios.

## 6. Arquitectura y estado

`src/main.ts` arranca el componente `App` con `bootstrapApplication`. `app.config.ts` registra el router, `HttpClient` y los listeners globales de errores. `App` contiene el menú y el `RouterOutlet`; actualiza el título de la barra superior al cambiar la ruta.

Las pantallas son componentes standalone y usan señales (`signal`) para almacenar el estado local, además de `computed` para valores derivados. Los servicios inyectables encapsulan llamadas `HttpClient` y devuelven `Observable`.

### Autenticación y permisos

`AuthService` envía las credenciales a `POST /api/auth/login` y mantiene los datos de sesión (`token`, usuario y rol) en una señal y en `localStorage` bajo la clave `sigec_sesion`. El interceptor `authInterceptor` agrega el token como `Authorization: Bearer …` a las llamadas autenticadas, y ante una respuesta `401` cierra la sesión y redirige a `/login`.

Las rutas de trabajo requieren sesión (`authGuard`). La ruta `/login` está destinada a visitantes (`guestGuard`); la ruta `/usuarios` requiere además el rol `ADMIN` (`adminGuard`). La interfaz principal presenta el nombre y rol del usuario y permite cerrar sesión.

## 7. Modelos del dominio

Los modelos están en `src/app/models/` y reflejan los objetos JSON esperados del backend.

| Modelo | Contenido principal |
| --- | --- |
| `Socio` / `SocioForm` | Documento, nombre, teléfono, estado, fechas y totales de puestos/deuda; el formulario envía documento, nombre y teléfono. |
| `Puesto` / `PuestoForm` | Código, sección, propietario (`SOCIO` o `ASOCIACION`), socio asociado, estado y deuda. |
| `ConceptoCobro` / `ConceptoCobroForm` | Nombre, descripción, monto sugerido y estado. |
| `Cargo` / `CargoForm` | Puesto, concepto, período, monto, estado (`PENDIENTE`, `PAGADO`, `ANULADO`) y datos de anulación. |
| `LoteEmision` | Resumen de emisión, alcance (`TODOS`, `SECCION`, `SOCIO`), conteos, totales y estado (`ACTIVO`, `ANULADO`). |
| `PrevisualizacionEmision` | Puestos objetivo, cargos nuevos, omitidos y monto total estimado. |
| `Pago` / `PagoForm` | Recibo, método (`EFECTIVO`, `YAPE`, `PLIN`, `TRANSFERENCIA`), total, estado y detalles de cargos. |
| `Usuario` / `UsuarioForm` | Nombre de usuario, nombre completo, rol (`ADMIN` o `TESORERO`), estado y datos para crear o actualizar la cuenta. |
| `Sesion` / `Rol` | Token de autenticación, identificador y nombre del usuario y rol vigente. |
| `Reporte` / `FilaReporte` | Título, filtros aplicados, fecha de generación, resumen numérico y filas de resultados. |
| `DefinicionReporte` | Clave, descripción, filtros, columnas y métricas de resumen para presentar cada tipo de reporte. |
| `Pagina<T>` | Respuesta paginada: `content` y metadatos (`size`, `number`, `totalElements`, `totalPages`). |

Los modelos no validan por sí mismos la respuesta del servidor; expresan los tipos que la interfaz espera recibir.

## 8. Servicios y API consumida

Todos los servicios utilizan `http://localhost:8080/api` como origen base para comunicarse con el backend.

| Servicio | URL base | Operaciones destacadas |
| --- | --- | --- |
| `AuthService` | `/auth` | `POST /login` con usuario y contraseña; guarda la sesión recibida y permite cerrar sesión. |
| `SocioService` | `/socios` | `GET` listado, consulta por ID y `/paginado`; `GET` con búsqueda; `POST` crear; `PUT /{id}` actualizar; `DELETE /{id}` desactivar; `PUT /{id}/activar`. |
| `PuestoService` | `/puestos` | `GET` listado, consulta por ID y `/paginado`; `GET` con búsqueda; `POST` crear; `PUT /{id}` actualizar; `DELETE /{id}` eliminar. |
| `ConceptoCobroService` | `/conceptos-cobro` | `GET` listado, `/activos` y `/paginado`; `POST` crear; `PUT /{id}` actualizar; `DELETE /{id}` desactivar; `PATCH /{id}/activar`. |
| `CargoService` | `/cargos` | `GET` listado y `/paginado` con filtros opcionales `estado` y `periodo`; `POST` crear; `PATCH /{id}/anular`. |
| `LoteEmisionService` | `/lotes-emision` | `GET` listado; `POST /previsualizar`; `POST` emitir; `PATCH /{id}/anular`. |
| `PagoService` | `/pagos` | `GET` listado o filtro por `fecha`; `POST` registrar y `POST /{id}/anular`. |
| `ReporteService` | `/reportes` | `GET /{clave}` con filtros; `GET /{clave}/pdf` para generar PDF. |
| `UsuarioService` | `/usuarios` | `GET` listado; `POST` crear; `PUT /{id}` actualizar; `DELETE /{id}` desactivar; `PUT /{id}/activar`. |

Las operaciones de anulación de cargos, lotes y pagos envían un motivo y el identificador de usuario en el cuerpo de la solicitud. Los filtros y datos se transportan como parámetros HTTP cuando corresponde.

### Reportes disponibles

Las definiciones de `src/app/components/reportes/definiciones.ts` determinan las columnas, filtros y resúmenes de cada reporte:

| Reporte | Filtros de consulta | Información presentada |
| --- | --- | --- |
| Socios | Estado y presencia de deuda | Documento, socio, teléfono, estado, puestos y deuda pendiente. |
| Puestos | Sección, tipo de dueño y estado | Código, sección, dueño, estado y deuda pendiente. |
| Conceptos | Estado | Monto sugerido, cantidad y montos emitidos, cobrados y pendientes. |
| Cargos | Estado, período y concepto | Puesto, dueño, concepto, fecha de emisión, estado y monto. |
| Lotes | Período y estado | Concepto, alcance, conteos, total, usuario emisor y fecha. |
| Caja | Rango de fechas y método de pago | Recibos, cajero, ítems, estado y totales desglosados por método. |

Al seleccionar o modificar filtros se solicita el reporte. Las acciones **Ver PDF** y **Exportar PDF** solicitan el mismo reporte en formato PDF para abrirlo en otra pestaña o descargarlo.

## 9. Validaciones relevantes de interfaz

- Socio: documento y nombres obligatorios.
- Puesto: código obligatorio, hasta 10 caracteres alfanuméricos separados opcionalmente por guiones; sección obligatoria de hasta 60 caracteres; socio obligatorio cuando el propietario es un socio.
- Concepto: nombre obligatorio de hasta 60 caracteres; descripción de hasta 200; monto sugerido no negativo.
- Cargo y emisión masiva: período con formato de año y mes válido (`AAAA-MM`) y monto mayor que cero. La emisión por sección o socio exige el valor correspondiente.
- Inicio de sesión: nombre de usuario y contraseña obligatorios.
- Usuario: nombre de usuario (hasta 40 caracteres), nombre completo (hasta 120) y rol obligatorio; al crear, se requiere contraseña. Al editar, dejar la contraseña vacía conserva la existente.
- Formularios muestran errores de validación tras tocar los campos; los errores del servidor se presentan en la pantalla cuando están disponibles.

Las validaciones del cliente mejoran la interacción, pero el backend debe aplicar sus propias reglas.

## 10. Configuración de build

`angular.json` define `src/main.ts` como punto de entrada, `src/styles.css` como hoja global y `public/` como carpeta de recursos estáticos. La configuración de producción es la predeterminada para `ng build`, aplica hashing de archivos y limita el tamaño inicial a 500 kB para advertencia y 1 MB para error; el límite de estilos por componente es 4 kB para advertencia y 8 kB para error. La configuración de desarrollo desactiva optimización y extracción de licencias y habilita source maps.

TypeScript tiene activadas opciones como `noImplicitReturns`, `noFallthroughCasesInSwitch` y verificaciones estrictas de inyección y entradas de Angular.

## 11. Pruebas

El proyecto utiliza Vitest a través de Angular CLI. Las pruebas existentes están en `src/app/app.spec.ts` y `src/app/components/caja-cobrar/caja-cobrar.spec.ts`. Para ejecutarlas una sola vez:

```bash
npm test -- --watch=false
```

## 12. Presentación y navegación

El marco principal está compuesto por una barra lateral, una barra superior y el área de contenido del router. La barra lateral agrupa los módulos de operación y presenta la opción **Usuarios** para el rol administrador. Al iniciar sesión, la barra superior muestra el nombre y rol de la cuenta y ofrece la acción **Cerrar sesión**. La pantalla de acceso se presenta sin el marco principal.

Los listados muestran tablas con estados, acciones y controles de paginación cuando aplica. Socios y puestos permiten ajustar el tamaño de página entre 5, 10 y 20 registros; conceptos y cargos usan un tamaño inicial de 10. En cargos, el texto de búsqueda refina los registros de la página cargada, mientras que estado y período se envían como filtros de consulta.

Los estilos generales se encuentran en `src/styles.css`; cada vista mantiene sus reglas visuales junto a su componente en archivos CSS.
