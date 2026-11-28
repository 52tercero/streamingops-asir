# Informe técnico: Arquitectura Docker Compose, resolución de incidencias y validación de API REST de películas

## 1. Arquitectura del sistema

El entorno se despliega mediante **Docker Compose** en el proyecto `streamingops-asir`, combinando proxy inverso, réplicas de aplicación y base de datos NoSQL en una red interna:

* **Proxy inverso y balanceador (`portero` — `nginx:alpine`):** Expone el puerto `8080` en el host (`0.0.0.0:8080->80/tcp`) y distribuye el tráfico HTTP entrante hacia las réplicas de la API.
* **Réplicas de la API (`api1` y `api2` — Node.js / Express.js / Mongoose):** Aplicaciones REST en ES Modules (`import` / `export`) que exponen un endpoint de salud en `/health` y montan el router de películas bajo el prefijo `/api/v1` en `src/server.js`.
* **Base de datos (`nevera` — `mongo:7.0`):** Instancia de MongoDB en el puerto `27017` que almacena la colección de películas con esquema definido en `src/models/Movie.js` (`title`, `director`, `year`, `genre` y marcas `timestamps: true`).

---

## 2. Incidencias técnicas y resolución

Durante el arranque y la validación de las réplicas se resolvieron los siguientes fallos:

1. **Identificadores duplicados en módulos ES (`SyntaxError: Identifier 'MovieModel' has already been declared`):**
   * *Causa:* Declaraciones o importaciones repetidas de `MovieModel` al editar `src/controllers/movieController.js` y archivos relacionados.
   * *Solución:* Se reescribió el controlador con una única importación de `MovieModel` y se validó la sintaxis de todos los archivos `.js` de `src/` mediante `node --check`.

2. **Exportación por defecto ausente en el router (`SyntaxError: The requested module './routes/movieRoutes.js' does not provide an export named 'default'`):**
   * *Causa:* `src/server.js` importaba `movieRoutes` como exportación por defecto, pero `src/routes/movieRoutes.js` no exponía `export default router;`.
   * *Solución:* Se definió y exportó por defecto el `Router()` con todas las rutas de consulta y creación de películas.

3. **Caracteres residuales de PowerShell en archivo fuente (`SyntaxError: Invalid or unexpected token`):**
   * *Causa:* Restos de delimitadores here-string (`@'`) en la primera línea de `src/routes/movieRoutes.js` tras operaciones de escritura.
   * *Solución:* Se limpió el archivo, se verificó con `node --check` en toda la carpeta `src/` y se reconstruyeron las imágenes con `docker compose up -d --build`, quedando `nevera`, `portero`, `api1` y `api2` operativos.

4. **Ruta `404 Not Found` al consultar el catálogo sin prefijo de versión:**
   * *Causa:* Las peticiones iniciales apuntaban a `http://localhost:8080/movies/...`, mientras que Express monta `movieRoutes` en `app.use('/api/v1', movieRoutes)`.
   * *Solución:* Se ajustaron las peticiones en `pruebas.http` al prefijo `/api/v1/movies/...` y `/health`.

---

## 3. Carga de datos y verificación de endpoints

La población inicial se realizó ejecutando `src/seeds/movies.seed.js` dentro de una réplica (`api1`), insertando las 6 películas base en MongoDB.

### Endpoints verificados (`pruebas.http`)

| Endpoint | Método | Propósito | Resultado esperado |
| :--- | :--- | :--- | :--- |
| `/health` | `GET` | Estado del servicio y balanceo entre réplicas (`api1` / `api2`) | `200 OK` con `status` y `restaurante` |
| `/api/v1/movies` | `GET` | Listar todas las películas | `200 OK` con 6 documentos |
| `/api/v1/movies/id/:id` | `GET` | Consultar película por `_id` de MongoDB | `200 OK` si existe; `404` si no existe |
| `/api/v1/movies/title/:title` | `GET` | Filtrar por título exacto (ej. `The Matrix`) | `200 OK` con el documento coincidente |
| `/api/v1/movies/genre/:genre` | `GET` | Filtrar por género (ej. `Animación`) | `200 OK` con películas del género |
| `/api/v1/movies/year/:year` | `GET` | Películas posteriores al año indicado (`$gt`, ej. `2010`) | `200 OK` con `year` mayor que `2010` |

### Evidencia de respuesta (`GET /api/v1/movies/title/The Matrix`)

La consulta a través de `portero` (`nginx/1.31.10`) en el puerto `8080` devolvió `HTTP/1.1 200 OK` con el documento persistido en MongoDB:

```json
[
  {
    "_id": "6b0b3f89c1670f8973c886a1",
    "title": "The Matrix",
    "director": "Hermanas Wachowski",
    "year": 1999,
    "genre": "Acción",
    "__v": 0,
    "createdAt": "2026-11-28T20:54:33.020Z",
    "updatedAt": "2026-11-28T20:54:33.020Z"
  }
]