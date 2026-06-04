# Документація API фільмів

## Публічні маршрути

### Пошук фільмів
```http
GET /search
```

#### Query параметри
```json
{
  "query": "string", // Пошуковий запит (обов'язкове)
  "page": "number", // Номер сторінки (опціональне, за замовчуванням 1)
  "limit": "number" // Кількість записів на сторінці (опціональне, за замовчуванням 20)
}
```

#### Відповідь
```json
{
  "movies": [
    {
      "id": "number",
      "title": "string",
      "overview": "string",
      "posterPath": "string | null",
      "backdropPath": "string | null",
      "releaseDate": "date",
      "voteAverage": "number",
      "voteCount": "number"
    }
  ],
  "total": "number",
  "page": "number",
  "totalPages": "number"
}
```

### Отримання деталей фільму
```http
GET /:movie-id
```

#### Параметри шляху
- `movie-id`: ID фільму

#### Відповідь
```json
{
  "id": "number",
  "title": "string",
  "overview": "string",
  "posterPath": "string | null",
  "backdropPath": "string | null",
  "releaseDate": "date",
  "voteAverage": "number",
  "voteCount": "number",
  "genres": [
    {
      "id": "number",
      "name": "string"
    }
  ],
  "runtime": "number",
  "status": "string",
  "tagline": "string",
  "credits": {
    "cast": [
      {
        "id": "number",
        "name": "string",
        "character": "string",
        "profilePath": "string | null"
      }
    ],
    "crew": [
      {
        "id": "number",
        "name": "string",
        "job": "string",
        "department": "string",
        "profilePath": "string | null"
      }
    ]
  },
  "videos": {
    "trailers": [
      {
        "id": "string",
        "key": "string",
        "name": "string",
        "site": "string",
        "type": "string"
      }
    ]
  },
  "images": {
    "posters": [
      {
        "filePath": "string",
        "aspectRatio": "number",
        "height": "number",
        "width": "number"
      }
    ],
    "backdrops": [
      {
        "filePath": "string",
        "aspectRatio": "number",
        "height": "number",
        "width": "number"
      }
    ]
  }
}
```

### Отримання рекомендацій для фільму
```http
GET /:movie-id/recommendations
```

#### Параметри шляху
- `movie-id`: ID фільму

#### Query параметри
```json
{
  "page": "number", // Номер сторінки (опціональне, за замовчуванням 1)
  "limit": "number" // Кількість записів на сторінці (опціональне, за замовчуванням 20)
}
```

#### Відповідь
```json
{
  "movies": [
    {
      "id": "number",
      "title": "string",
      "overview": "string",
      "posterPath": "string | null",
      "backdropPath": "string | null",
      "releaseDate": "date",
      "voteAverage": "number",
      "voteCount": "number"
    }
  ],
  "total": "number",
  "page": "number",
  "totalPages": "number"
}
```

### Отримання AI рекомендацій
```http
GET /:movie-id/ai/recommendations
```

#### Параметри шляху
- `movie-id`: ID фільму

#### Відповідь
```json
{
  "recommendations": [
    {
      "id": "number",
      "title": "string",
      "overview": "string",
      "posterPath": "string | null",
      "similarityScore": "number",
      "reason": "string"
    }
  ]
}
```

### Отримання топ рейтингів
```http
GET /top-rated
```

#### Query параметри
```json
{
  "page": "number", // Номер сторінки (опціональне, за замовчуванням 1)
  "limit": "number" // Кількість записів на сторінці (опціональне, за замовчуванням 20)
}
```

#### Відповідь
```json
{
  "movies": [
    {
      "id": "number",
      "title": "string",
      "overview": "string",
      "posterPath": "string | null",
      "backdropPath": "string | null",
      "releaseDate": "date",
      "voteAverage": "number",
      "voteCount": "number"
    }
  ],
  "total": "number",
  "page": "number",
  "totalPages": "number"
}
```

### Отримання популярних фільмів
```http
GET /popular
```

#### Query параметри
```json
{
  "page": "number", // Номер сторінки (опціональне, за замовчуванням 1)
  "limit": "number" // Кількість записів на сторінці (опціональне, за замовчуванням 20)
}
```

#### Відповідь
```json
{
  "movies": [
    {
      "id": "number",
      "title": "string",
      "overview": "string",
      "posterPath": "string | null",
      "backdropPath": "string | null",
      "releaseDate": "date",
      "voteAverage": "number",
      "voteCount": "number"
    }
  ],
  "total": "number",
  "page": "number",
  "totalPages": "number"
}
```

### Отримання фільмів, що зараз показуються
```http
GET /now-playing
```

#### Query параметри
```json
{
  "page": "number", // Номер сторінки (опціональне, за замовчуванням 1)
  "limit": "number" // Кількість записів на сторінці (опціональне, за замовчуванням 20)
}
```

#### Відповідь
```json
{
  "movies": [
    {
      "id": "number",
      "title": "string",
      "overview": "string",
      "posterPath": "string | null",
      "backdropPath": "string | null",
      "releaseDate": "date",
      "voteAverage": "number",
      "voteCount": "number"
    }
  ],
  "total": "number",
  "page": "number",
  "totalPages": "number"
}
```

### Отримання майбутніх фільмів
```http
GET /upcoming
```

#### Query параметри
```json
{
  "page": "number", // Номер сторінки (опціональне, за замовчуванням 1)
  "limit": "number" // Кількість записів на сторінці (опціональне, за замовчуванням 20)
}
```

#### Відповідь
```json
{
  "movies": [
    {
      "id": "number",
      "title": "string",
      "overview": "string",
      "posterPath": "string | null",
      "backdropPath": "string | null",
      "releaseDate": "date",
      "voteAverage": "number",
      "voteCount": "number"
    }
  ],
  "total": "number",
  "page": "number",
  "totalPages": "number"
}
```

## Коди відповідей

- `200 OK` - Успішний запит
- `400 Bad Request` - Неправильні дані запиту
- `404 Not Found` - Фільм не знайдено
- `500 Internal Server Error` - Помилка сервера

## Примітки

1. Всі запити до API фільмів є публічними і не потребують автентифікації.

2. Всі відповіді у випадку помилки мають формат:
```json
{
  "message": "string" // Опис помилки
}
```

3. Всі дати повертаються у форматі ISO 8601.

4. Всі зображення (постери, фони) повертаються як шляхи, які потрібно об'єднати з базовим URL TMDB.

5. Рейтинги фільмів надаються TMDB і не пов'язані з рейтингами користувачів нашої платформи.

6. AI рекомендації базуються на аналізі схожості фільмів та відгуків користувачів. 