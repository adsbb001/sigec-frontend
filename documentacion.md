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
│   │   ├── app.ts                  Componente raíz y título según ruta
│   │   ├── app.html                Navegación lateral, barra superior y router outlet
│   │   ├── app.config.ts           Proveedores globales
│   │   ├── app.routes.ts           Rutas de la aplicación
│   │   ├── components/             Vistas y formularios de cada módulo
│   │   ├── models/                 Interfaces y tipos de dominio
│   │   └── services/               Acceso HTTP al backend
│   ├── index.html                  Documento HTML de entrada
│   ├── main.ts                     Bootstrap de Angular
│   └── styles.css                  Estilos globales
├── angular.json                    Configuración de build, serve y test
├── package.json                    Dependencias y scripts npm
├── package-lock.json               Versiones bloqueadas de dependencias
├── tsconfig*.json                  Configuración de TypeScript
└── documentacion.md                Este documento
```

Cada componente de vista suele tener un archivo TypeScript, una plantilla HTML y una hoja CSS con el mismo nombre. Los componentes de formularios se reutilizan desde sus vistas contenedoras.

## 5. Navegación y módulos

La ruta vacía redirige a `/panel`; las rutas no reconocidas también redirigen al panel. La navegación está definida en `src/app/app.routes.ts` y se presenta en el menú lateral.

| Ruta | Pantalla | Función actual |
| --- | --- | --- |
| `/panel` | Panel general | Indicadores de puestos, socios, deuda pendiente, cobros del día, alertas, recaudación de seis meses y principales deudores. |
| `/socios` | Socios | Lista paginada y buscable; alta, edición, activación y desactivación. |
| `/puestos` | Puestos | Lista paginada y buscable; alta y edición de puestos, asignados a un socio o a la asociación. |
| `/conceptos` | Conceptos de cobro | Lista, creación, edición, activación y desactivación de conceptos. |
| `/cargos` | Cargos emitidos | Consulta con filtros de estado y período, búsqueda local, alta individual y anulación. Permite abrir el flujo masivo. |
| `/carga-masiva` | Generación masiva | Emite cargos por alcance total, sección o socio, con previsualización y confirmación. |
| `/lotes` | Lotes de emisión | Historial de lotes y anulación de lotes. |
| `/caja` | Caja / Cobrar | Selección de deudas, cálculo del total, registro de pago y consulta/anulación de recibos del día. |
| `/reportes` | Reportes | Pantalla informativa del módulo de reportes. |

### Flujos principales

1. **Socios y puestos:** crear y mantener los registros base. Un puesto puede pertenecer a un socio (`SOCIO`) o a la asociación (`ASOCIACION`). Para puestos de socio se exige seleccionar un socio activo.
2. **Conceptos:** mantener los tipos de cobro y su monto sugerido. El monto sugerido se copia al formulario de cargo cuando se elige un concepto; se puede ajustar antes de guardar.
3. **Cargo individual:** seleccionar puesto y concepto, indicar período `AAAA-MM` y monto positivo. Solo se cargan puestos y conceptos activos en los selectores.
4. **Emisión por lote:** elegir concepto, período, monto y alcance. La previsualización informa puestos objetivo, cargos a crear, omitidos y monto total. El servidor omite cargos que ya existan. Al completar la emisión, se navega a `/cargos`.
5. **Cobro:** filtrar cargos pendientes por dueño, seleccionar uno o más cargos completos, elegir método de pago y confirmar el total. La interfaz indica que no se admiten pagos parciales. Si se anula un recibo, se espera que el backend devuelva sus ítems a estado pendiente.

## 6. Arquitectura y estado

`src/main.ts` arranca el componente `App` con `bootstrapApplication`. `app.config.ts` registra el router, `HttpClient` y los listeners globales de errores. `App` contiene el menú y el `RouterOutlet`; actualiza el título de la barra superior al cambiar la ruta.

Las pantallas son componentes standalone y usan señales (`signal`) para almacenar el estado local, además de `computed` para valores derivados. Los servicios inyectables encapsulan llamadas `HttpClient` y devuelven `Observable`.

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
| `Pagina<T>` | Forma de respuesta paginada: `content` y metadatos de página (`size`, `number`, `totalElements`, `totalPages`). |

Los modelos no validan por sí mismos la respuesta del servidor; expresan los tipos que la interfaz espera recibir.

## 8. Servicios y API consumida

Todos los servicios utilizan `http://localhost:8080/api` como origen base para comunicarse con el backend.

| Servicio | URL base | Operaciones destacadas |
| --- | --- | --- |
| `SocioService` | `/socios` | `GET` listado y consulta por ID; búsqueda; `GET /paginado`; `POST` crear; `PUT /{id}` actualizar; `DELETE /{id}` desactivar; `PUT /{id}/activar`. |
| `PuestoService` | `/puestos` | `GET` listado y consulta por ID; búsqueda; `GET /paginado`; `POST` crear; `PUT /{id}` actualizar; `DELETE /{id}` eliminar. |
| `ConceptoCobroService` | `/conceptos-cobro` | `GET` listado y `/activos`; `POST` crear; `PUT /{id}` actualizar; `DELETE /{id}` desactivar; `PATCH /{id}/activar`. |
| `CargoService` | `/cargos` | `GET` con filtros opcionales `estado` y `periodo`; cargos pendientes con `estado=PENDIENTE`; `POST` crear; `PATCH /{id}/anular`. |
| `LoteEmisionService` | `/lotes-emision` | `GET` listado; `POST /previsualizar`; `POST` emitir; `PATCH /{id}/anular`. |
| `PagoService` | `/pagos` | `GET` listado o filtro `fecha`; `POST` registrar y también `POST /{id}/anular`. |

Las operaciones de anulación de cargo y lote envían `motivo` y `usuarioId` en el cuerpo. Los endpoints y verbos anteriores describen lo observado en el frontend; deben mantenerse coordinados con la implementación del backend.

## 9. Validaciones relevantes de interfaz

- Socio: documento y nombres obligatorios.
- Puesto: código obligatorio, hasta 10 caracteres alfanuméricos separados opcionalmente por guiones; sección obligatoria de hasta 60 caracteres; socio obligatorio cuando el propietario es un socio.
- Concepto: nombre obligatorio de hasta 60 caracteres; descripción de hasta 200; monto sugerido no negativo.
- Cargo y emisión masiva: período con formato de año y mes válido (`AAAA-MM`) y monto mayor que cero. La emisión por sección o socio exige el valor correspondiente.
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

## 12. Estado de los módulos

La ruta `/reportes` muestra una pantalla informativa del módulo. Los módulos de socios, puestos, conceptos, cargos, lotes y caja proporcionan las operaciones de gestión descritas en esta documentación.
