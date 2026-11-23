#  Freshia Backend

**Versión:** Beta 1.0

Bienvenido al repositorio oficial del backend del proyecto **Freshia**. Este sistema está siendo diseñado bajo una **Arquitectura de Microservicios** para garantizar escalabilidad y un alto rendimiento.

##  Estado Actual del Proyecto

Se ha completado la fase inicial de la infraestructura. Actualmente contamos con:

* **API Gateway:** Configurado y operando como el punto de entrada centralizado para futuras peticiones.
* **Documentación Interactiva (Swagger):** Implementada y lista para visualizar las rutas de la API de forma gráfica.
* **Sistema de Monitoreo (Logs):** Registro de eventos en tiempo real con `Pino` y `Morgan`, incluyendo rotación automática de archivos diarios.
* **Creacion Microservio Autenticacion:** Se creo el servicio de autenticacion.
* **Conexion por proxy:** Por proxy se conecto el Api Gateway al microservicio de Autenticacion.

## Tecnologías Principales

* **Entorno:** Node.js + Express
* **Lenguaje:** TypeScript estricto (ES Modules)
* **Gestor de Paquetes:** pnpm
* **Herramientas:** Pino, Morgan, Swagger UI

# Versión 3.5.0 (Estable) — 13/10/2026 FINAL-PROYECTO

- **Microservicio de Autenticación (`auth-service`)**
  * **Integración con Google OAuth 2.0:** Incorporación de `google-auth-library` (`OAuth2Client`) para la verificación criptográfica y validación del `idToken` contra el `GOOGLE_WEB_CLIENT_ID`.
  * **Nuevo Endpoint de Autenticación:** Implementación de la ruta `POST /auth/google` en `AuthRouter` y su respectivo controlador `loginWithGoogle` en `AuthController`.
  * **Trazabilidad y Seguridad:** Inclusión de encabezados `X-Freshia-User-Id` para rastreo en logs de peticiones y control exhaustivo de excepciones mediante `HttpError`.
  * **Emisión Unificada de Sesiones:** Generación de JWTs de sesión propios de Freshia con la misma estructura y vigencia que el flujo de autenticación tradicional.

- **Capa de Persistencia y Lógica de Negocio (Prisma / PostgreSQL)**
  * **Aprovisionamiento Automático de Cuentas:** Detección de usuarios existentes por correo electrónico o registro automático en caso de primer ingreso.
  * **Compatibilidad de Esquema Relacional:** Generación de contraseñas seguras aleatorias con `bcrypt` y derivación de `username`, `firstName` y `lastName` para cumplir con las restricciones no nulables y límites `@db.VarChar(50)` de la tabla `users`.
  * **Manejo Seguro de Campos Opcionales:** Ajuste en el tipado de `CreateAccount` para permitir `phoneNumber: null` sin comprometer restricciones de unicidad en la base de datos.
  * **Sanitización de Respuestas:** Exclusión estricta del campo `password` en el retorno de datos tanto para usuarios existentes como de nuevo ingreso.

- **Arquitectura Basada en Eventos (Redis)**
  * **Publicación de Ciclo de Vida de Usuario:** Emisión automática del evento `USER_CREATED` con payload `{ id_user }` en el canal `freshia.events` al completar registros federados, manteniendo la consistencia con los microservicios de inventario y notificaciones.

- **API Gateway y Especificación Técnica**
  * **Enrutamiento Centralizado:** Exposición y mapeo del endpoint `/freshia/auth/google` hacia el microservicio de autenticación (puerto 4001).
  * **Documentación OpenAPI / Swagger:** Integración completa del esquema de petición (`idToken`), respuestas de éxito (`200`) y códigos de error (`400`, `401`, `500`) en la documentación interactiva del Gateway.

## Versión 3.6.0 (Estable) — 23/11/2026
### Reconstrucción del módulo de IA
#### Características Principales

- **Migración del motor de recetas a Groq:** Se sustituyó Gemini por Groq (`openai/gpt-oss-20b`) como proveedor predeterminado para generar recetas estructuradas en JSON con menor latencia y respuestas más consistentes, manteniendo a Gemini disponible como respaldo configurable.
- **Mejora del motor de reconocimiento visual:** Ampliación del catálogo de visión por computadora (YOLO-World + CLIP) superando los 30 productos alimenticios reconocibles.
- **Refactorización del módulo LLM (Patrón Provider / Factory):** Se encapsuló la comunicación con los modelos en `app/services/llm/` bajo la interfaz `LLMProvider`, permitiendo cambiar de proveedor (`groq` o `gemini`) o de modelo directamente desde el archivo `.env` sin modificar la lógica de negocio ni las rutas.
- **Arquitectura limpia con Inyección de Dependencias:** Servicios desacoplados (`RecipeService`, `YouTubeService`, `LLMProvider` y `VisionIAService`) inicializados en el `lifespan` de FastAPI y gestionados de forma centralizada para facilitar el mantenimiento, el manejo genérico de excepciones, las pruebas unitarias y los *mocks*.

# Versión 3.2.0 (Estable) — 11/10/2026
# Módulo de Generación de Recetas Inteligentes (`service-ia`)
## Características Principales

* **Generación Heurística Basada en Inventario:** Consume el listado de alimentos disponibles junto con sus fechas de vencimiento.
* **Algoritmo Anti-Desperdicio (Zero-Waste Priority):** Clasifica automáticamente los alimentos con caducidad crítica ($\le 2$ días) y obliga al modelo a construir las recetas en torno a ellos.
* **Inferencia Estructurada con Google Gemini:** Integración con el SDK oficial `google-genai` utilizando validación estricta de esquemas JSON con Pydantic.
* **Enriquecimiento Multimedia (YouTube Data API v3):** Búsqueda asíncrona automatizada que enlaza cada receta con el identificador oficial de un tutorial en video (`youtubeVideoId`) para su reproducción directa en la aplicación móvil.
* **Tolerancia a Fallos y Degradación Elegante:** Si la cuota de YouTube se agota o la red falla, la receta se entrega íntegra con `youtubeVideoId: null`, evitando interrupciones en la experiencia de usuario.
* **Arquitectura Limpia con Inyección de Dependencias:** Servicios desacoplados (`RecipeService`, `YouTubeService`, `genai.Client`) gestionados de forma centralizada para facilitar pruebas unitarias y mocks.

# Versión 3.0.0 (Estable) — 10/10/2026
### Novedades Principales

- **1. Creación del Microservicio de Notificaciones (`service-notifications`)**
  * Inicialización de la arquitectura base del nuevo microservicio: configuración de entorno, servidor Express, logging estructurado (`pino`), endpoint de monitoreo (`GET /freshia/notifications/health`) y ciclo de vida de aplicación con *Graceful Shutdown*.
  * Integración con el motor de notificaciones push móviles mediante `expo-server-sdk` (`NotificationService`), habilitando el empaquetado y despacho por lotes con `chunkPushNotifications`.
  * Implementación de almacenamiento y resolución de tokens push y preferencias de usuario mediante Hashes de Redis (`notifications:user:{userId}`).
  * Desacoplamiento de clientes de Redis en `App.ts`: instancia dedicada a la lectura bloqueante de streams y cliente secundario para operaciones transaccionales y pipelines.

- **2. Consumidor de Redis Streams y Despacho Contextual**
  * Creación del worker reactivo `RedisNotificationWorker` conectado al stream `freshia.events` mediante Consumer Groups (`XREADGROUP` con bloqueos temporizados y confirmación transaccional `XACK`).
  * Optimización de rendimiento mediante `Redis Pipeline` en `RedisNotificationHandler`: consulta masiva de Hashes de 100 usuarios en un único viaje de red (`pipeline.hgetall`) para verificar tokens válidos y usuarios activos (`enabled === "true"`).
  * Lógica de redacción contextual según horario (`timeOfDay`): mensajes matutinos enfocados en planeación de comidas del día y mensajes vespertinos orientados al aprovechamiento de ingredientes para la cena.

- **3. Módulo de Inventario: Tarea Programada de Caducidades (`InventoryExpiryJob`)**
  * Implementación de cron jobs automatizados con `node-cron` con doble frecuencia diaria: 08:00 AM (preventivo a 3 días) y 04:00 PM (urgente a 1 día).
  * Optimización de consultas en Prisma (`productUserRepository`) con filtrado por rangos normalizados (`gte` y `lte`) y agregación en memoria (`Map<string, ExpirationProduct[]>`) para agrupar alimentos por usuario.
  * Cálculo estandarizado de `daysLeft` normalizado a días enteros para desacoplar zonas horarias del consumidor.
  * Particionamiento de usuarios en lotes de 100 elementos mediante `chunkArray` y publicación asíncrona hacia Redis Streams bajo el evento `INVENTORY_PRODUCTS_EXPIRING_BATCH`.
  * Integración con el ciclo de vida de `service-inventory` (`App.ts`), permitiendo arranque sincronizado y detención controlada (`stopInventoryExpiryCron`).

## Versión 2.0.0 (Estable) — 5/10/2026
### Novedades Principales

* **1. Módulo BFF: Escaneo de Imágenes y Resolución de Catálogo**
  * Nuevo Endpoint Orquestado: POST `/freshia/bff/scanProduct`
  * Recibe imágenes en formato binario (multipart/form-data) mediante multer (procesamiento en memoria).
  * Se comunica de forma síncrona con el Microservicio de IA (Visión) enviando la imagen para inferencia y detección de objetos.
  * Implementa lógica de agregación mediante Map<string, number> para consolidar y totalizar las cantidades detectadas por cada tipo de alimento identificado.
  * Cruza las detecciones contra el Microservicio de Inventario (Catálogo Maestro), recuperando metadatos como ID, días de caducidad y categoría, vinculándolos a la cantidad detectada (detectedQuantity).

* **2 Reestructuración y Estabilidad de Proxies Inversos (http-proxy-middleware)**
   * Solución a Bloqueos HTTP (ECONNRESET):
   * Corrección en el flujo de streams en peticiones con cuerpo (POST/PUT/PATCH). Se implementó fixRequestBody para reinyectar el payload consumido previamente por express.json().
   * Aislamiento de Cargas Binarias:
   * Se removió multer del ciclo de middlewares globales para evitar corrupción en el envío de archivos hacia el proxy del servicio de visión.
   * Separación de Prefijos de Ruta:
   * Rutas proxies independientes para /freshia/auth, /freshia/users, /freshia/inventory y /freshia/ia.
   * *Prefijo reservado /freshia/bff/* para endpoints de composición y lógica agregada.

## Versión 1.1.3 (Estable) — 30/09/2026
### Novedades Principales

* **Respuesta del endpoint location:**
  * Implementación de la propiedad (`productsCount`) mediante el endpoint `GET /freshia/inventory/location-storage` ya se puede saber el numero de productos que tiene cada locacion.

## Versión 1.1.2 (Estable) — 29/09/2026
### Novedades Principales

* **Respuesta de imagen URL en el inventatio de usuario:**
  * Implementación de la propiedad (`ImageUrl`) mediante el endpoint `GET /freshia/inventory/product-user`.

## Versión 1.1.1 (Estable) — 28/09/2026
### Novedades Principales

* **Registro de alimentos por lote (Batch Processing):**
  * Implementación del guardado masivo y unitario de alimentos en la despensa personal (`ProductUser`) mediante el endpoint `POST /freshia/inventory/product-user`.
  * Optimización de rendimiento en el backend eliminando el problema de consultas $N+1$ mediante el uso de `Promise.all` y estructuras `Map` para resolución de dependencias en $O(1)$.

* **Cálculo dinámico y automatizado de caducidad:**
  * Estimación automática de vida útil basada en el tipo de espacio de almacenamiento (`isRefrigerated`), seleccionando entre `refrigeratedExpirationDays` y `defaultExpirationDays` del catálogo maestro.
  * Procesamiento de días transcurridos (`daysElapsed`) para deducir el tiempo restante del alimento al momento del registro.
  * Normalización absoluta de fechas en formato UTC (`Date.UTC` / `@db.Date`) a medianoche para evitar discrepancias por zonas horarias locales.

* **Refactorización de arquitectura y desacoplamiento de DTOs:**
  * Separación estricta entre el contrato de transferencia de entrada (`CreateProductUser`, que recibe `daysElapsed`) y la interfaz de persistencia de base de datos (`ProductUserInterfaz`, que contiene `expirationDate`).
  * Inyección de dependencias consolidada en `ProductUserService` articulando `ProductUserRepository`, `LocationStorageRepository` e `InventoryProductRepository`.

* **Estandarización de respuestas HTTP:**
  * Homogeneización del formato de respuesta en los controladores de inventario utilizando la propiedad booleana `status: true` para operaciones exitosas (códigos 200 y 201) y `status: false` para excepciones y errores de servidor.

* **Sincronización en documentación OpenAPI / Swagger:**
  * Actualización de los contratos en el API Gateway y microservicio de inventario (`ProductUserInput` y `ProductUserUpdate`) incorporando el campo `daysElapsed`, validaciones de valores mínimos y tipado estricto con formato UUID.

## Versión 1.0.3 (Estable) — 22/09/2026
###  Novedades Principales

* **Respuessta de endpoint:** El modulo `Auth` se refactorizo y se cambio la respuesta de los enpoiints con el campo `password`.


## Versión 1.0.2 (Estable) — 20/09/2026
###  Novedades Principales

* **Respuessta de endpoint:** El endpoint de `UpdateLocation` ya regrista la variable `isRefrigerated`con el objetivo de mantener consitencia en los datos de respuesta de los endpoints .

## Versión 1.0.0 (Estable) — 20/09/2026
###  Novedades Principales

* **Arquitectura Basada en Eventos (EDA):** Implementación de comunicación asíncrona mediante **Redis Streams** (`freshia.events`) y *Consumer Groups*, eliminando el acoplamiento HTTP directo entre `service-auth` (emisor) y `service-inventory` (consumidor).
* **Aprovisionamiento Automático de Ubicaciones (`USER_CREATED`):** Creación reactiva de los espacios de almacenamiento base (*Refri principal*, *Congelador* y *Alacena*) inmediatamente después de que un usuario completa su registro, garantizando respuesta sin latencia adicional en autenticación.

### Resiliencia e Infraestructura

* **Worker en Segundo Plano (`RedisWorker`):**
  * Confirmación (`XACK`) ejecutada únicamente tras la inserción exitosa de registros en PostgreSQL vía Prisma.
  * Tolerancia a fallos: retención de mensajes en estado *pending* ante errores de conexión o datos inválidos para asegurar cero pérdida de eventos.
* **Orquestación Modular (`App`):** Estandarización de la inicialización de Express, inyección de dependencias, middlewares y configuración Swagger dentro de una clase controladora central.
* **Cierre Controlado (*Graceful Shutdown*):** Captura de señales del sistema operativo (`SIGINT`, `SIGTERM`) para finalizar peticiones activas, detener el worker y cerrar sockets de Redis ordenadamente.
* **Logging Estructurado:** Integración de **Pino** y `pino-pretty` con metadatos fijos por servicio (`service-auth` y `service-inventory`) para trazabilidad unificada en consola y producción.

### **[BETA 5.0.0]** - 17/09/2026
**REFACTORIZACION DEL MODULO LOCACION**

* **Transición a borrado definitivo y eliminación en cascada (`LocationStorage`):** Se abandonó el borrado lógico (`status`), aplicando la migración para remover dicha columna de la base de datos y configurando la regla `onDelete: Cascade` en la relación con `ProductUser`, garantizando la limpieza física e íntegra de los productos asociados al eliminar un espacio de almacenamiento.

### **[BETA 4.6.0]** - 16/09/2026
**Fix de enpoitns y refactorizaciones**
* **Corrección en endpoints de búsqueda por nombre y categoría (`ProductInventory`):** Se refactorizó la lógica de búsqueda para admitir coincidencias parciales sin distinción entre mayúsculas, minúsculas o acentos. Además, se implementó la validación preventiva de duplicados (verifyProduct) tanto en creación como en actualización, y se sanitizaron y normalizaron las entradas de texto para asegurar la consistencia del catálogo maestro. Se agregaron los campos para la logica de las caducaciones del sistema de freshia

### **[BETA 4.4.3]** - 16/09/2026
**Row image URL**
* **Cilumna IMAGEURL (`ProductInventory`):** Se agrego en el modulo ProductInventory la columna de la iimiagend e url para agregar las imagenes de los productos


### **[BETA 4.4.2]** - 07/09/2026
**Módulo de Inventario: Creación de la Gestión de Productos del Usuario (Despensa Personal)**
* **CRUD del Inventario de Usuario (`ProductUser`):** Implementación del módulo que permite al usuario agregar (individualmente o por lote), editar, eliminar y consultar los productos guardados en su despensa inteligente.
* **Flujo CRUD y Validación de Datos:** Construcción de la arquitectura multicapa (Controlador, Servicio, Repositorio y Rutas) utilizando Prisma y PostgreSQL, garantizando la inyección segura del `userId`.
* **Filtros Avanzados de Búsqueda:** Integración de endpoints para la consulta dinámica de productos por coincidencia de categoría y ubicación de almacenamiento (ej. refrigerador, alacena).
* **Refactorización Modular en API Gateway:** Desacoplamiento de la configuración de Swagger en múltiples archivos YAML e interceptación de peticiones en los proxies, optimizando el rendimiento y facilitando el registro de logs mediante cabeceras personalizadas (`x-freshia-*`).
* **Documentación Centralizada en Swagger:** Actualización del esquema OpenAPI/YAML incorporando todas las rutas del inventario protegidas con el esquema de seguridad *Bearer Auth* (JWT).

### **[BETA 4.3.0]** - 31/08/2026
**Módulo de Inventario Maestro y Refactorización del Gateway**
* **Catálogo Global de Productos (`ProductInventory`):** Implementación del módulo base para registrar, clasificar y gestionar los productos del sistema, asociando unidades de medida, categorías y tiempos estimados de caducidad.
* **Flujo CRUD y Validación de Datos:** Construcción de la arquitectura multicapa (Controlador, Servicio, Repositorio y Rutas) con Prisma y PostgreSQL. Se incluyó soporte para borrado lógico, normalización de texto y validación cruzada de IDs para evitar nombres duplicados durante altas y modificaciones.
* **Búsqueda y Filtrado Especializado:** Integración de endpoints para la consulta de productos por coincidencia de nombre (`/name/:name`) y filtrado relacional por categoría (`/category/:categoryID/:name`).
* **Refactorización Modular del API Gateway:** Desacoplamiento del enrutador central dividiendo la lógica en proxies dedicados (`auth.proxy` e `inventory.proxy`), optimizando el rendimiento y facilitando el registro de logs mediante cabeceras personalizadas (`X-Freshia-*`).
* **Documentación Centralizada en Swagger:** Actualización del esquema OpenAPI/YAML incorporando todas las rutas del inventario protegidas con el esquema de seguridad *Bearer Auth* (JWT).

### **[BETA 4.2.2]** - 29/08/2026
**Módulo de Locaciones y Seguridad JWT en Inventario**
* **Sistema de Seguridady autenticacion:** Implementación de validación de tokens JWT en el microservicio de Inventario, protegiendo todos los endpoints de Categorías y Locaciones y asegurando el aislamiento de datos por usuario (`userID`).
* **Módulo de Locaciones Personalizadas (Storage Locations):** Creación del flujo completo (Controlador, Servicio y Repositorio) que permite a cada usuario crear y gestionar sus propias locaciones físicas. Esto brinda un mayor nivel de personalización y organización para el almacenamiento de sus productos. Se integraron consultas optimizadas con `updateMany` y soporte para borrado lógico.
* **Actualización del API Gateway:** Configuración del proxy para interceptar y registrar métricas y logs precisos del nuevo módulo de locaciones.
* **Documentación Segura:** Actualización del esquema YAML en Swagger para requerir *Bearer Auth* en los nuevos módulos.

### **[BETA 4.0]** - 28/08/2026
**Lanzamiento del Microservicio de Inventario**
* **Inicialización:** Creación y configuración base del nuevo microservicio independiente para el manejo del inventario.
* **Modelado de Base de Datos:** Diseño e implementación del esquema con Prisma incluyendo las tablas: `Category`, `UserProduct`, `MasterProduct` y `StorageLocation`.
* **CRUD de Categorías:** Implementación completa de los endpoints para la entidad `Category` (Crear, Obtener, Actualizar y Eliminar).

### **[BETA 3.7]** - 25/08/2026
**Validación de Datos Únicos**
* **Nuevo Endpoint (`check-availability`):** Se implementó una función para validar en tiempo real la disponibilidad de datos únicos (`email`, `phoneNumber` y `username`). Esto previene colisiones y evita que los usuarios registren información duplicada en el sistema.

### **[BETA 3.6]** - 25/07/2026
**Gestión de Perfil de Usuario**
* **Endpoint de Perfil (`/me`):** Desarrollo e implementación de la función para consultar y recuperar los datos del perfil del usuario autenticado de forma segura.

### **[BETA 3.5]** - 24/07/2026
**Sistema de Seguridad y Autenticación (JWT)**
* **Middleware de Protección:** Creación de middleware para validar JSON Web Tokens y proteger rutas privadas (Actualizar y Eliminar cuenta).
* **Prevención de Vulnerabilidades (IDOR):** Refactorización de endpoints para extraer el ID de usuario directamente del token en lugar de los parámetros, mejorando la seguridad.
* **Documentación Swagger:** Actualización de la documentación (Microservicio y API Gateway) integrando el esquema de seguridad *Bearer Auth*.

### **[BETA 3.2]** - 22/07/2026
**Baja de Usuarios (Borrado Lógico)**
* **Endpoint de Eliminación:** Creación de la funcionalidad para desactivar cuentas de usuario mediante un borrado lógico en la base de datos, preservando la integridad referencial y el historial.

### **[BETA 3.1]** - 21/07/2026
**Actualización de Perfil y Arquitectura**
* **Endpoint de Actualización:** Creación del servicio para permitir a los usuarios modificar sus datos personales.
* **Refactorización:** Separación de responsabilidades en la arquitectura del microservicio de autenticación (Controladores, Servicios, Repositorios) para mejorar la mantenibilidad del código.

### **[BETA 3.0]** - 20/07/2026
**Lanzamiento del Microservicio de Identidad (Auth)**
* **Gestión de Cuentas:** Implementación central del microservicio de autenticación, habilitando el registro de nuevas cuentas y el inicio de sesión seguro (`login`).
* **Stack Tecnológico:** Configurado sobre Node.js + Express, utilizando TypeScript estricto (ES Modules), pnpm, Prisma ORM, Morgan para logs y Swagger UI para documentación.

### **[BETA 2.0]**
**Lanzamiento del Microservicio de Inteligencia Artificial**
* **Visión Artificial:** Creación e inicialización del microservicio de IA, desarrollando el endpoint principal encargado de analizar y detectar objetos (alimentos) a través de imágenes.
* **Stack Tecnológico:** Configurado sobre FastAPI y Python, utilizando pnpm como gestor, Ultralytics (YOLO) para el procesamiento de modelos de visión, y Swagger para la documentación de la API.
