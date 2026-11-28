# 🎬 StreamingOps ASIR — Infraestructura de Microservicios, Balanceo de Carga y Automatización SSL/TLS

**Ciclo Formativo:** Administración de Sistemas Informáticos en Red (2º ASIR)  
**Arquitectura:** API REST Node.js + MongoDB + Nginx Reverse Proxy + Docker Compose + Certbot (DNS-01)

---

## 1. Resumen Ejecutivo y Arquitectura del Sistema

El proyecto **StreamingOps ASIR** implementa una arquitectura de servicios web altamente disponible, escalable y segura basada en contenedores Docker. El objetivo es desplegar una API RESTful para la gestión de un catálogo cinematográfico garantizando la **tolerancia a fallos**, la **persistencia de datos** y el **cifrado de comunicaciones extremo a extremo**.

### Diagrama de Arquitectura

```text
                        [ Cliente HTTP / REST Client ]
                                      │
                             Puerto 8080 (o 80/443)
                                      ▼
                     ┌─────────────────────────────────┐
                     │     portero (Nginx Alpine)      │
                     │  Proxy Inverso & Load Balancer  │
                     │     Algoritmo: Round-Robin      │
                     └────────────────┬────────────────┘
                                      │
                       ┌──────────────┴──────────────┐
                       ▼                             ▼
        ┌─────────────────────────────┐ ┌─────────────────────────────┐
        │   api1 (Node.js 20 Alpine)  │ │   api2 (Node.js 20 Alpine)  │
        │  Usuario sin privilegios:   │ │  Usuario sin privilegios:   │
        │            node             │ │            node             │
        └──────────────┬──────────────┘ └──────────────┬──────────────┘
                       │                             │
                       └──────────────┬──────────────┘
                                      ▼
                     ┌─────────────────────────────────┐
                     │       nevera (MongoDB 7.0)      │
                     │    Base de Datos NoSQL JSON     │
                     └────────────────┬────────────────┘
                                      │
                                      ▼
                     ┌─────────────────────────────────┐
                     │  Volumen Docker Persistente     │
                     │       (datos_peliculas)         │
                     └─────────────────────────────────┘
```

### Componentes del Despliegue

| Servicio | Imagen Base | Función Principal | Puerto Interno / Expuesto |
| :--- | :--- | :--- | :--- |
| **`portero`** | `nginx:alpine` | Proxy inverso, balanceador de carga (*Round-Robin*) y terminación SSL/TLS. | `80/tcp` (Mapeado a `8080` en host) |
| **`api1`** | `node:20-alpine` | Primera réplica del backend RESTful (Express + Mongoose). | `3000/tcp` (Solo red interna) |
| **`api2`** | `node:20-alpine` | Segunda réplica del backend RESTful para alta disponibilidad. | `3000/tcp` (Solo red interna) |
| **`nevera`** | `mongo:7.0` | Motor de base de datos documental NoSQL con almacenamiento persistente. | `27017/tcp` (Solo red interna) |

---

## 2. Estructura del Proyecto

El código fuente y los manifiestos de infraestructura se organizan de forma modular siguiendo el patrón **MVC / Capas**:

```text
streamingops-asir/
├── docker-compose.yml          # Orquestación de contenedores, redes y volúmenes
├── Dockerfile                  # Construcción de imagen segura (hardened) para la API
├── package.json                # Dependencias (Express, Mongoose, Dotenv) y scripts
├── pruebas.http                # Colección de pruebas de endpoints para VS Code REST Client
├── nginx/
│   └── nginx.conf              # Configuración de upstream y proxy inverso
├── scripts/
│   └── backup_mongo.sh         # Script Bash de copias de seguridad automatizadas
├── tests/
│   └── api.test.js             # Pruebas unitarias y de integración nativas (node:test)
└── src/
    ├── server.js               # Punto de entrada de la aplicación y endpoint /health
    ├── config/
    │   └── db.js               # Gestión de conexión dual (Memoria RAM o MongoDB)
    ├── models/
    │   └── Movie.js            # Esquema de datos ODM con Mongoose
    ├── controllers/
    │   └── movieController.js  # Lógica de negocio (GET / POST)
    └── routes/
        └── movieRoutes.js      # Definición de rutas REST (/api/v1/movies)
```

---

## 3. Guía de Despliegue Paso a Paso

### Requisitos Previos
* Sistema operativo Linux o Windows con **WSL2** (Ubuntu).
* **Docker Engine** y **Docker Compose v2** instalados y activos.
* **Visual Studio Code** con las extensiones *WSL*, *Docker* y *REST Client*.

### Pasos de Instalación y Arranque

1. **Clonar o acceder al directorio del proyecto:**
   ```bash
   cd streamingops-asir
   ```

2. **Construir las imágenes y levantar los servicios en segundo plano:**
   ```bash
   docker compose up -d --build
   ```

3. **Verificar el estado y salud de los contenedores:**
   ```bash
   docker compose ps
   ```
   Todos los contenedores (`portero`, `api1`, `api2`, `nevera`) deben figurar en estado `Up`.

---

## 4. Verificación Funcional y Pruebas de Alta Disponibilidad

### 4.1. Endpoints Disponibles
* **`GET http://localhost:8080/health`**: Comprueba el estado del servicio y devuelve el `HOSTNAME` del contenedor que atendió la solicitud.
* **`GET http://localhost:8080/api/v1/movies`**: Recupera el listado completo de películas almacenadas en MongoDB.
* **`POST http://localhost:8080/api/v1/movies`**: Inserta un nuevo documento JSON en la base de datos.

### 4.2. Comprobación del Balanceo de Carga (*Round-Robin*)
Al ejecutar múltiples peticiones consecutivas al endpoint `/health`:
```bash
for i in {1..6}; do curl -s http://localhost:8080/health; echo ""; done
```
Nginx alterna equitativamente el tráfico entre el ID del contenedor `api1` y el ID del contenedor `api2`.

### 4.3. Simulación de Caída (Tolerancia a Fallos)
Si se detiene una de las réplicas (`docker compose stop api1`), el balanceador detecta automáticamente que el nodo no responde y redirige el 100% del tráfico hacia `api2` sin pérdida de servicio para el cliente.

---

## 5. Seguridad, Hardening y Automatización SSL/TLS

### 5.1. Hardening de Contenedores y Red
* **Principio de mínimo privilegio:** El `Dockerfile` incluye la directiva `USER node` para evitar que la aplicación se ejecute como `root` dentro del contenedor.
* **Aislamiento de red:** Únicamente el proxy inverso (`portero`) expone puertos hacia el exterior. Tanto `api1`, `api2` como `nevera` se comunican exclusivamente a través de la red privada interna creada por Docker Compose.
* **Configuración de solo lectura:** El archivo `nginx.conf` se monta en el contenedor con el modificador `:ro` (*Read-Only*).

### 5.2. Automatización de Certificados SSL/TLS (Let's Encrypt + DuckDNS)
Para asegurar las comunicaciones mediante HTTPS sin necesidad de abrir puertos entrantes durante la validación, se configuró **Certbot** utilizando el reto **DNS-01** contra el dominio dinámico `proy-seguridad-123.duckdns.org`:

1. **Scripts de Hooks (`chmod 700`):**
   * `auth.sh`: Crea dinámicamente el registro DNS `TXT` con el token de validación mediante la API de DuckDNS.
   * `cleanup.sh`: Elimina el registro `TXT` una vez emitida o renovada la clave pública.
2. **Renovación Desatendida:**
   * Se registró el servicio `certbot.timer` en `systemd` (ejecución programada dos veces al día).
   * Validado exitosamente mediante simulación con `sudo certbot renew --dry-run`.

---

## 6. Resolución de Incidencias Durante el Despliegue (Troubleshooting)

Durante la fase de puesta en marcha se diagnosticaron y resolvieron tres incidencias reales propias de entornos de producción:

1. **Conflicto de puertos en el host (`HTTP 404 - Server: Apache`):**
   * *Causa:* Un servicio Apache local en Windows ocupaba el puerto `80/tcp`.
   * *Solución:* Se reconfiguró el mapeo de puertos de Nginx en `docker-compose.yml` hacia el puerto `8080:80`.
2. **Error de sintaxis en Nginx (`unknown directive "events" in nginx.conf:1`):**
   * *Causa:* La edición del archivo desde Windows introdujo caracteres invisibles de cabecera UTF-8 con BOM (*Byte Order Mark*).
   * *Solución:* Se reescribió el fichero de configuración con codificación **UTF-8 sin BOM** y se reinició el servicio `portero`.
3. **Desajuste de puertos internos (`socket hang up`):**
   * *Causa:* El contenedor Nginx escuchaba internamente en el puerto `80`, mientras que el mapeo inicial apuntaba al `8080` interno.
   * *Solución:* Alineación del mapeo a `"8080:80"`, restableciendo el flujo completo de peticiones hacia los *upstreams* `api1` y `api2`.

---

## 7. Mantenimiento y Copias de Seguridad

Para garantizar la integridad de la información en caso de corrupción de datos, se dispone de un script de respaldo (`scripts/backup_mongo.sh`) que ejecuta `mongodump` dentro del contenedor `nevera`, comprime la salida en formato `.tar.gz` con marca de tiempo y aplica una política de retención eliminando copias con más de 7 días de antigüedad.