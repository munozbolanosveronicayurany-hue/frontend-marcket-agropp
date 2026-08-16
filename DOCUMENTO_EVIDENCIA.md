# Evidencia de diseño web y móvil — MarcketAgropp

## Datos generales

| Campo | Información |
| --- | --- |
| Proyecto | MarcketAgropp |
| Elaborado por | **Veronica Yurany Muñoz Bolaños** |
| Tipo de solución | Aplicación web responsive y móvil híbrida |
| Plataforma móvil | Android, mediante Capacitor |
| Evidencia | Diseño de interfaz gráfica del software a desarrollar |

## 1. Descripción del proyecto

MarcketAgropp es una interfaz para la gestión de un mercado de productos agrícolas. Está dirigida a administradores que requieren consultar de forma rápida ventas, órdenes, productos, costos y clientes desde un computador o un dispositivo móvil.

El prototipo incluye los flujos de autenticación, creación de cuenta y panel administrativo. La autenticación es simulada, puesto que esta evidencia se concentra en el diseño y la experiencia de uso; la integración con un backend corresponde a una etapa posterior.

## 2. Necesidad que atiende

Los pequeños mercados agrícolas necesitan centralizar información operativa que suele encontrarse dispersa. La interfaz prioriza información de negocio visible y accionable: ventas del día, órdenes, ingresos, clientes, resumen de productos y costos mensuales.

## 3. Tecnologías y arquitectura

| Tecnología | Uso en el proyecto |
| --- | --- |
| Angular 21 | Estructura de la aplicación, rutas, componentes independientes y formularios reactivos. |
| Ionic 8 | Base de interfaz e interacción orientada a aplicaciones móviles híbridas. |
| Capacitor 8 | Contenedor nativo; configura y sincroniza el proyecto Android. |
| HTML5 y CSS3 | Maquetación semántica, estilos visuales y diseño adaptable. |
| TypeScript | Lógica de validación, navegación y componentes. |

La aplicación usa componentes reutilizables para tarjetas métricas, gráfica de ventas, órdenes recientes, productos, costos y barra de navegación. Las rutas se cargan bajo demanda para Login, Registro y Dashboard.

## 4. Diseño visual

| Elemento | Decisión aplicada | Propósito |
| --- | --- | --- |
| Color principal | Turquesa `#1F7A8C` | Comunica frescura, confianza y relación con el sector agrícola. |
| Fondo | Verde claro `#EEF5F2` y blanco | Reduce la carga visual y separa claramente el contenido. |
| Color de foco | Ámbar `#F2B443` | Hace visible la navegación por teclado y resalta acciones. |
| Tipografía | Inter y fuentes del sistema | Mantiene legibilidad en pantallas de distintos tamaños. |
| Componentes | Tarjetas, paneles, formularios y menú adaptable | Aporta consistencia visual y facilita el aprendizaje. |

## 5. Usabilidad y accesibilidad

- Formularios con etiquetas asociadas a cada campo y validaciones claras.
- Teclado optimizado para correo electrónico y opciones de autocompletado.
- Botones para mostrar u ocultar la contraseña con etiquetas accesibles.
- Mensajes de error con `role="alert"` para informar al usuario de forma oportuna.
- Objetivos táctiles de al menos 48 px para facilitar el uso en celular.
- Indicador de foco visible para quienes navegan con teclado.
- Imágenes con texto alternativo y elementos decorativos identificados correctamente.
- Menú lateral en escritorio que se transforma en navegación horizontal en pantallas pequeñas.

## 6. Mapa de navegación

```text
Inicio
|-- Iniciar sesión --> Dashboard
`-- Crear cuenta ----> Iniciar sesión

Dashboard
|-- Gestión de usuarios
|-- Gestión de productos
|-- Órdenes
|-- Costos
|-- Reportes
|-- Configuración
`-- Cerrar sesión ----> Iniciar sesión
```

Los módulos de gestión que aún no cuentan con una vista detallada muestran una confirmación al usuario y conservan el estado del menú; por tanto, el menú no se percibe como un elemento inactivo.

## 7. Adaptación móvil e híbrida

El diseño se adapta desde 320 px. En móvil, las tarjetas se organizan en una sola columna y el menú se desplaza horizontalmente para no perder opciones de navegación. En escritorio se muestra una barra lateral y un tablero de dos columnas.

El archivo `capacitor.config.ts` identifica la aplicación como `co.marcketagropp.app`. La carpeta `android/` contiene el proyecto nativo generado y sincronizado con Capacitor, por lo cual puede abrirse con Android Studio para crear un APK o probarse en un emulador.

## 8. Archivos principales

| Archivo o carpeta | Contenido |
| --- | --- |
| `src/app/` | Componentes, rutas, formularios y lógica de interfaz. |
| `src/styles.css` | Variables globales de color y estilos base de Ionic. |
| `src/assets/` | Logo y recursos gráficos de la marca. |
| `capacitor.config.ts` | Configuración de la aplicación híbrida. |
| `android/` | Proyecto Android nativo generado por Capacitor. |
| `angular.json` | Configuración de compilación cliente. |

## 9. Ejecución y verificación

1. Instalar las dependencias: `npm.cmd install`.
2. Ejecutar localmente: `npm.cmd start`.
3. Generar el paquete web: `npm.cmd run build`.
4. Sincronizar con Android: `npx.cmd cap sync android`.
5. Abrir la carpeta `android/` en Android Studio para compilar o emular la aplicación.

La compilación de producción y la sincronización Android fueron verificadas satisfactoriamente después de los ajustes.
