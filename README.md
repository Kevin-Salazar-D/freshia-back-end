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

**VERSION** BETA 2.0
Creado el microservicio de IA y creacion  prinicipal del microservicio del endpoint de analizar objetos
## Tecnologías Principales
* **Entorno:** Fast API 
* **Lenguaje:** Python
* **Gestor de Paquetes:** pnpm
* **Herramientas:** Ultralicts, Swagger

**VERSION** BETA 3.0 20/07/2026
Creado el microservicio de Autenticacion para la creacion de nuevas cuentas y login
## Tecnologías Principales
* **Entorno:** Node JS + Express
* **Lenguaje:** TypeScript estricto (ES Modules)
* **Gestor de Paquetes:** pnpm
* **Herramientas:** Prisma ORM, Swagger UI, Morgan 

**VERSION** BETA 3.1 21/07/2026
Creacion del endpoint de actualizar usuario y separacion de responsabilidades en el microservio de auth

**VERSION** BETA 3.2 22/07/2026
Creacion del endpoint borrar usuario, borra logicamente un usuario de la db

**VERSION** BETA 3.5 24/07/2026
Implementación de sistema de seguridad y autenticación con JSON Web Tokens (JWT).
- Creación de middleware para proteger rutas privadas (Actualizar y Eliminar cuenta).
- Refactorización de endpoints para extraer el ID de usuario directamente del token, previniendo vulnerabilidades de seguridad (IDOR).
- Actualización de la documentación Swagger (Microservicio y API Gateway) integrando el esquema de seguridad Bearer Auth.

**VERSION** BETA 3.6 25/07/2026
Implementación de funcion obtener perfil.
- Se creo una funcion para obtener los datos del perfil del usuario.

**VERSION** BETA 3.7 25/08/2026
Implementación del endpoint dataUnique.
- Se creo esa funcion para validar que los datos unico como email. phoneNumber y username no se repitan y el usuario no agrege repetidos

