# StreamingOps ASIR — API REST de Películas y Cines con Docker, Nginx y MongoDB

API REST construida con **Node.js**, **Express** (ES Modules) y **Mongoose** sobre **MongoDB**, desplegada mediante **Docker Compose** con balanceo de carga a través de **Nginx** en el puerto `8080`. Gestiona el catálogo de películas (`Movie`) y la cartelera de cines (`Cinema`) mediante referencias pobladas (`populate('movies')`).

## Arquitectura del sistema

El entorno se orquesta con Docker Compose e integra cuatro servicios principales:

| Servicio / Rol | Imagen / Tecnología | Función | Puerto | 
| ----- | ----- | ----- | ----- | 
| **`portero`** | `nginx` | Proxy inverso y balanceador de carga hacia las réplicas de la API. | `8080` (`80` interno) | 
| **`api1`** | Node.js + Express | Réplica 1 de la API REST conectada a MongoDB. | Interno (`3000`) | 
| **`api2`** | Node.js + Express | Réplica 2 de la API REST conectada a MongoDB. | Interno (`3000`) | 
| **`nevera`** | `mongo:7.0` | Base de datos documental para colecciones de películas y cines. | `27017` | 

Todas las peticiones externas entran por `http://localhost:8080` a través de Nginx (`portero`), que distribuye el tráfico entre `api1` y `api2`, ambas conectadas a `nevera`.

## Estructura del proyecto

```
.
├── .env
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── package.json
├── package-lock.json
├── pruebas.http
├── README.md
└── src/
    ├── server.js
    ├── config/
    │   └── db.js
    ├── models/
    │   ├── Movie.js
    │   └── Cinema.js
    ├── controllers/
    │   ├── movieController.js
    │   └── cinemaController.js
    ├── routes/
    │   ├── movie.routes.js
    │   └── cinema.routes.js
    └── seeds/
        ├── movies.seed.js
        └── cinemas.seed.js
```

## Puesta en marcha

### 1. Levantar y construir los contenedores

```
docker compose up -d --build
docker compose ps
```

### 2. Comprobar estado del servicio

```
GET http://localhost:8080/health
```

### 3. Ejecutar los scripts seed

Asegúrate de tener películas cargadas antes de lanzar la semilla de cines:

```
docker compose exec api1 node src/seeds/movies.seed.js
docker compose exec api1 node src/seeds/cinemas.seed.js
```

## Endpoints de la API (`/api/v1`)

### Películas (`/api/v1/movies`)

* `GET /api/v1/movies` — Obtiene todas las películas.

* `GET /api/v1/movies/id/:id` — Busca una película por su `_id`.

* `GET /api/v1/movies/title/:title` — Busca películas por título.

* `GET /api/v1/movies/genre/:genre` — Filtra películas por género.

* `GET /api/v1/movies/year/:year` — Consulta películas por año (incluyendo filtros comparativos como `$gt`).

* `POST /api/v1/movies` — Crea una nueva película (`201 Created`).

* `PUT /api/v1/movies/:id` — Actualiza una película existente por `_id`.

* `DELETE /api/v1/movies/:id` — Elimina una película por `_id`.

### Cines (`/api/v1/cinemas`)

* `GET /api/v1/cinemas` — Lista todos los cines con las películas pobladas (`populate('movies')`). Admite filtros opcionales por query string (`?location=...`, `?movieId=...`, `?movieTitle=...`).

* `GET /api/v1/cinemas/location/:location` — Busca cines por ubicación (insensible a mayúsculas).

* `GET /api/v1/cinemas/movie/:movieId` — Busca cines que proyectan una película concreta por su `_id`.

* `GET /api/v1/cinemas/:id` — Obtiene un cine por `_id` con sus películas pobladas.

* `POST /api/v1/cinemas` — Crea un nuevo cine (`201 Created`).

* `PUT /api/v1/cinemas/:id` — Actualiza los datos de un cine por `_id`.

* `DELETE /api/v1/cinemas/:id` — Elimina un cine por `_id`.

* `PUT /api/v1/cinemas/:id/movies/:movieId` — Añade una película existente a la cartelera del cine (`$addToSet`).

* `DELETE /api/v1/cinemas/:id/movies/:movieId` — Quita una película de la cartelera del cine (`$pull`) sin borrarla de `movies`.

## Pruebas con `pruebas.http`

```
@baseUrl = http://localhost:8080

### Healthcheck
GET {{baseUrl}}/health

### Listar películas
GET {{baseUrl}}/api/v1/movies

### Crear película
POST {{baseUrl}}/api/v1/movies
Content-Type: application/json

{
  "title": "Dune: Parte Dos",
  "director": "Denis Villeneuve",
  "year": 2024,
  "genre": "Ciencia ficción"
}

### Actualizar película
PUT {{baseUrl}}/api/v1/movies/<ID_PELICULA>
Content-Type: application/json

{
  "year": 2024,
  "genre": "Aventura"
}

### Eliminar película
DELETE {{baseUrl}}/api/v1/movies/<ID_PELICULA>

### Listar cines poblados
GET {{baseUrl}}/api/v1/cinemas

### Filtrar cines por ubicación
GET {{baseUrl}}/api/v1/cinemas?location=Madrid

### Asignar película a un cine
PUT {{baseUrl}}/api/v1/cinemas/<ID_CINE>/movies/<ID_PELICULA>

### Quitar película de un cine
DELETE {{baseUrl}}/api/v1/cinemas/<ID_CINE>/movies/<ID_PELICULA>
```

## Comprobación rápida de sintaxis y logs

```
Get-ChildItem -Path src -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
docker compose logs --tail=30 api1 api2 portero nevera
```
## Capturas de las pruebas

* **Listado de películas (`GET /api/v1/movies`):**
  ![Listado de películas](./capturas/01-get-movies.png)

* **Búsqueda por ID (`GET /api/v1/movies/id/:id`):**
  ![Get por ID](./capturas/02-get-by-id.png)

* **Búsqueda por título (`GET /api/v1/movies/title/:title`):**
  ![Búsqueda por título](./capturas/03-get-title.png)

* **Búsqueda por género (`GET /api/v1/movies/genre/:genre`):**
  ![Búsqueda por género](./capturas/04-get-genre.png)

* **Búsqueda por año (`GET /api/v1/movies/year/:year`):**
  ![Búsqueda por año](./capturas/05-get-year.png)

* **Crear película (`POST /api/v1/movies`):**
  ![POST película](./capturas/06-post-movie.png)

* **Modificar película (`PUT /api/v1/movies/:id`):**
  ![PUT película](./capturas/07-put-movie.png)

* **Eliminar película (`DELETE /api/v1/movies/:id`):**
  ![DELETE película](./capturas/08-delete-movie.png)