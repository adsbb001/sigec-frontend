# Documentación técnica de SIGEC Frontend

## 1. Propósito

SIGEC Frontend es la interfaz web del sistema de gestión de cobranzas de una asociación de comerciantes. Permite administrar la información principal, emitir cargos, registrar pagos y consultar reportes operativos.

El frontend es una aplicación Angular independiente que consume una API REST disponible por defecto en `http://localhost:8080/api`. El backend debe estar iniciado y configurado para aceptar las solicitudes realizadas por el frontend.

## 2. Stack tecnológico

- Angular 22.3 con componentes standalone.
- TypeScript 6.0.
- RxJS 7.8.
- Angular Router.
- HttpClient con un interceptor funcional.
- Formularios reactivos.
- Señales (`signal`) y propiedades `computed`.
- Vitest mediante el unit-test builder de Angular.

El proyecto no utiliza un cliente de API generado ni variables de entorno. Cada servicio contiene su URL base dentro de `src/app/services/`.

## 3. Requisitos y puesta en marcha

Requisitos principales:

- Node.js compatible con Angular 22.
- npm.
- Backend SIGEC iniciado en `http://localhost:8080`.

Instalación y ejecución:

```bash
npm ci
npm start
```

Abra `http://localhost:4200/`. Angular CLI recompila la aplicación al detectar cambios.

Comandos disponibles:

| Comando | Uso |
| --- | --- |
| `npm start` | Servidor de desarrollo con la configuración predeterminada. |
| `npm run build` | Build de producción en `dist/sigec-frontend/browser/`. |
| `npm run watch` | Build de desarrollo continuo. |
| `npm test -- --watch=false` | Ejecuta las pruebas una sola vez. |
| `npm run ng -- generate component nombre` | Crea un componente mediante Angular CLI. |

## 4. Estructura del proyecto

```text
.
├── public/                         Recursos públicos
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── login/              Inicio de sesión
│   │   │   ├── panel/              Resumen operativo
│   │   │   ├── socios-list/        Lista de socios
│   │   │   ├── socio-form/         Formulario de socios
│   │   │   ├── puestos-list/       Lista de puestos
│   │   │   ├── puesto-form/        Formulario de puestos
│   │   │   ├── conceptos-list/     Conceptos de cobro
│   │   │   ├── concepto-form/      Formulario de conceptos
│   │   │   ├── cargos-list/        Cargos emitidos
│   │   │   ├── cargo-form/         Emisión individual
│   │   │   ├── carga-masiva/       Emisión masiva
│   │   │   ├── lotes-list/         Lotes de emisión
│   │   │   ├── caja-cobrar/        Registro y consulta de pagos
│   │   │   ├── reportes/           Reportes y consultas
│   │   │   ├── usuarios-list/      Gestión de usuarios
│   │   │   └── usuario-form/       Formulario de usuarios
│   │   ├── guards/                 Guards de autenticación y roles
│   │   ├── interceptors/           Interceptor de autorización
│   │   ├── models/                 Interfaces del dominio
│   │   ├── services/               Clientes HTTP
│   │   ├── app.ts                  Componente raíz
│   │   ├── app.html                Menú y estructura principal
│   │   ├── app.routes.ts           Configuración de rutas
│   │   └── app.config.ts           Proveedores de Angular
│   ├── main.ts
│   └── styles.css
├── angular.json
├── package.json
├── package-lock.json
├── README.md
└── documentacion.md
```

## 5. Arranque y composición

`src/main.ts` inicia `App` mediante `bootstrapApplication`. `app.config.ts` configura el router, `HttpClient` y `authInterceptor`.

El componente `App` presenta:

- Barra lateral de navegación.
- Barra superior con título y usuario activo.
- Botón de cierre de sesión.
- `RouterOutlet` para las vistas.
- Ocultamiento del marco principal en `/login`.

Las vistas utilizan componentes standalone y mantienen el estado local con señales. Los servicios encapsulan las operaciones HTTP y devuelven observables de RxJS.

## 6. Rutas y permisos

La ruta raíz redirige a `/panel`. Una ruta desconocida también redirige a `/panel`.

| Ruta | Componente | Protección |
| --- | --- | --- |
| `/login` | Login | Solo invitados |
| `/panel` | Panel | Usuario autenticado |
| `/socios` | SociosList | Usuario autenticado |
| `/puestos` | PuestosList | Usuario autenticado |
| `/conceptos` | ConceptosList | Usuario autenticado |
| `/cargos` | CargosList | Usuario autenticado |
| `/carga-masiva` | CargaMasivaComponent | Usuario autenticado |
| `/lotes` | LotesList | Usuario autenticado |
| `/caja` | CajaCobrar | Usuario autenticado |
| `/reportes` | Reportes | Usuario autenticado |
| `/usuarios` | UsuariosList | Usuario autenticado y rol `ADMIN` |

Los guards se encuentran en `src/app/guards/auth.guard.ts`:

- `authGuard`: impide el acceso sin sesión.
- `guestGuard`: impide ingresar a `/login` con una sesión activa.
- `adminGuard`: restringe la administración de usuarios a `ADMIN`.

## 7. Autenticación

`AuthService` realiza `POST /api/auth/login` y conserva la sesión en `localStorage` con la clave `sigec_sesion`.

La sesión contiene:

- Token JWT.
- Datos del usuario.
- Rol activo.

El interceptor:

- Agrega `Authorization: Bearer <token>` a las solicitudes que no sean el inicio de sesión.
- Detecta respuestas HTTP 401 en solicitudes autenticadas.
- Cierra la sesión y redirige a `/login`.

## 8. Servicios y API

Todos los servicios usan `http://localhost:8080/api` como origen base.

| Servicio | Recursos principales |
| --- | --- |
| `AuthService` | Login y cierre de sesión local. |
| `SocioService` | CRUD de socios, búsqueda, paginación y activación. |
| `PuestoService` | CRUD de puestos, búsqueda y paginación. |
| `ConceptoCobroService` | CRUD de conceptos, activos y paginación. |
| `CargoService` | Consulta paginada, creación individual y anulación. |
| `LoteEmisionService` | Previsualización, emisión y anulación de lotes. |
| `PagoService` | Consulta, registro y anulación de pagos. |
| `ReporteService` | Estado de cuenta, recibos, recaudación y morosidad. |
| `UsuarioService` | CRUD de usuarios y cambio de estado. |

Las operaciones de anulación reciben normalmente el motivo y el identificador del usuario que realiza la acción.

## 9. Módulos funcionales

### Socios y puestos

- Los socios contienen documento, nombres, teléfono y estado.
- Los puestos tienen código, sección y tipo de propietario.
- Un puesto puede pertenecer a un socio o a la asociación.
- Cuando el propietario es `SOCIO`, se exige seleccionar un socio activo.

### Conceptos de cobro

- Los conceptos contienen nombre, descripción, monto sugerido y estado.
- Un concepto desactivado no debe aparecer como opción para nuevas emisiones.
- Al seleccionar un concepto en el cargo individual, la interfaz copia su monto sugerido al formulario.

### Cargos

- Cada cargo contiene puesto, concepto, período, monto y estado.
- Los estados utilizados son `PENDIENTE`, `PAGADO` y `ANULADO`.
- El período se representa como `AAAA-MM`.
- Los listados permiten filtrar por estado y período.

### Emisión masiva

La generación masiva permite emitir cargos por estos alcances:

- `TODOS`: todos los puestos elegibles.
- `SECCION`: una sección específica.
- `SOCIO`: los puestos asociados a un socio específico.

Antes de guardar, la interfaz solicita una previsualización con puestos objetivo, cargos nuevos, cargos omitidos y monto estimado. El backend evita generar cargos duplicados.

### Caja y pagos

- Permite seleccionar cargos pendientes y calcular el total.
- Los métodos disponibles son `EFECTIVO`, `YAPE`, `PLIN` y `TRANSFERENCIA`.
- El flujo actual registra el pago por el total seleccionado.
- Puede consultar y anular recibos emitidos.
- Al anular un recibo, el backend debe devolver sus líneas a estado pendiente.

### Reportes

La pantalla tiene dos grupos:

Consultas puntuales:

- Estado de cuenta por socio.
- Consulta de recibos con búsqueda, rango de fechas, método y estado.

Resúmenes:

- Recaudación por período.
- Recaudación por método de pago.
- Recaudación por concepto.
- Morosidad.

Los recibos internos muestran número, fecha, cajero, método, socios asociados, líneas y estado. La descarga utiliza `Blob` y crea un enlace temporal en el navegador.

### Usuarios

Un usuario `ADMIN` puede crear, editar, activar y desactivar cuentas. Los roles admitidos son `ADMIN` y `TESORERO`.

Al editar una cuenta, una contraseña vacía conserva la contraseña actual.

## 10. Modelos principales

Los tipos están en `src/app/models/`:

| Modelo | Uso |
| --- | --- |
| `Socio` | Datos y resumen de deuda de un socio. |
| `Puesto` | Código, sección, propietario y deuda. |
| `ConceptoCobro` | Nombre, descripción y monto sugerido. |
| `Cargo` | Emisión y estado de un cobro. |
| `LoteEmision` | Resumen de una emisión masiva. |
| `Pago` | Recibo y líneas asociadas a un cobro. |
| `Usuario` | Cuenta, rol y estado. |
| `Sesion` | Token y datos del usuario autenticado. |
| `Reporte` | Estado de cuenta, recibos, recaudación y morosidad. |
| `Pagina<T>` | Respuesta paginada del backend. |

## 11. Validaciones de interfaz

- Socio: documento y nombres obligatorios.
- Puesto: código obligatorio de hasta 10 caracteres; sección obligatoria de hasta 60 caracteres; socio obligatorio para propiedad `SOCIO`.
- Concepto: nombre obligatorio de hasta 60 caracteres, descripción de hasta 200 y monto sugerido no negativo.
- Cargo: período válido `AAAA-MM` y monto mayor que cero.
- Emisión masiva: período, monto y alcance válidos.
- Login: usuario y contraseña obligatorios.
- Usuario: nombre de usuario, nombre completo y rol obligatorios. La contraseña es obligatoria al crear la cuenta.

Las validaciones del cliente mejoran la experiencia, pero no sustituyen las reglas del backend.

## 12. Presentación y configuración visual

Los estilos globales están en `src/styles.css`. Cada componente conserva sus reglas propias en archivos CSS junto a su plantilla.

La barra lateral organiza las opciones de operación y muestra **Usuarios** únicamente al administrador.

`angular.json` define:

- Entrada: `src/main.ts`.
- Estilos globales: `src/styles.css`.
- Recursos públicos: `public/`.
- Build de producción por defecto.
- Hashing de archivos en producción.
- Source maps y optimización desactivada en la configuración de desarrollo.

## 13. Pruebas

Las pruebas existentes están cerca de sus componentes:

- `src/app/app.spec.ts`
- `src/app/components/caja-cobrar/caja-cobrar.spec.ts`

Ejecute una sola pasada con:

```bash
npm test -- --watch=false
```
