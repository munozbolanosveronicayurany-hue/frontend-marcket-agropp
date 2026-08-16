# Análisis técnico — MarcketAgropp

## Estado actual

Es una SPA Angular 21 con componentes *standalone*, Ionic 8 y Capacitor Android. Tiene dos experiencias: cliente (`/app`) y panel administrativo (`/dashboard`). La interfaz es responsive y usa formularios reactivos, `signals` y carga diferida de rutas.

El modelo ya contemplaba usuarios, roles, categorías, productos, fotos, órdenes, detalles, descuentos y transacciones. Antes de esta entrega el servicio de autenticación era el único cliente HTTP definido, pero las pantallas no lo invocaban: autenticación, registro, productos, órdenes y checkout se resolvían con datos estáticos o navegación local.

## Integración entregada

`backend/app.py` expone una API Flask JSON con PostgreSQL, CORS y JWT:

| Recurso | Operaciones disponibles |
| --- | --- |
| Autenticación | registro, login, renovación de token |
| Catálogo | listar productos activos y categorías |
| Órdenes | listar las propias y crear una orden con descuento transaccional de stock |

Angular ahora agrega el token a cada petición API, ejecuta login/registro reales, recupera el catálogo al cargar el servicio, lista órdenes del usuario y persiste el checkout. El proxy de desarrollo evita CORS en `ng serve`.

## Brechas pendientes

- El dashboard sigue siendo una maqueta: métricas, reportes, costos y operaciones administrativas requieren endpoints y vistas CRUD.
- Carrito, dirección y método de pago no se persisten; para producción debe agregarse una tabla de direcciones y un proveedor de pagos. No se deben almacenar tarjetas.
- Falta recuperación de contraseña, renovación automática de tokens, cierre de sesión revocable, fotos en almacenamiento externo, paginación/búsqueda desde servidor y pruebas automatizadas.
- En móvil Capacitor `/api` no apunta al proxy de Angular. Debe definirse una URL base HTTPS por entorno para la app empaquetada.

## Seguridad y despliegue

Las contraseñas se almacenan con bcrypt y las órdenes bloquean filas de inventario al confirmar. Configure un `JWT_SECRET_KEY` único, elimine el usuario demo, restrinja `CORS_ORIGINS`, use HTTPS y mantenga la cadena de PostgreSQL fuera del repositorio. La autorización administrativa para CRUD se debe implementar antes de exponer esos endpoints.
