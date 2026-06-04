# Документація API рейтингів

## Публічні маршрути

### Отримання рейтингу фільму
```http
GET /movies/:movie-id/rating
```

#### Параметри шляху
- `movie-id`: ID фільму

#### Query параметри
```json
{
  "timeRange": "string", // Діапазон часу (опціональне, 'day', 'week', 'month', 'year')
  "minVotes": "number" // Мінімальна кількість голосів (опціональне)
}
```

#### Відповідь
```json
{
  "averageRating": "number",
  "totalVotes": "number",
  "minRating": "number",
  "maxRating": "number",
  "uniqueVoters": "number",
  "timeRange": "string"
}
```

## Маршрути для авторизованих користувачів

### Додавання рейтингу
```http
POST /movies/:movie-id/rating
```

#### Заголовки
```
Authorization: Bearer <jwt_token>
```

#### Параметри шляху
- `movie-id`: ID фільму

#### Тіло запиту
```json
{
  "rating": "number" // Рейтинг (обов'язкове, від 1 до 5)
}
```

#### Відповідь
```json
{
  "message": "Rating added successfully",
  "rating": {
    "id": "number",
    "movieId": "number",
    "userId": "number",
    "rating": "number",
    "createdAt": "date",
    "updatedAt": "date"
  }
}
```

### Видалення рейтингу
```http
DELETE /movies/:movie-id/rating
```

#### Заголовки
```
Authorization: Bearer <jwt_token>
```

#### Параметри шляху
- `movie-id`: ID фільму

#### Відповідь
```json
{
  "message": "Rating deleted successfully"
}
```

### Отримання рейтингів користувача
```http
GET /user/ratings
```

#### Заголовки
```
Authorization: Bearer <jwt_token>
```

#### Query параметри
```json
{
  "page": "number", // Номер сторінки (опціональне, за замовчуванням 1)
  "limit": "number", // Кількість записів на сторінці (опціональне, за замовчуванням 10)
  "sortBy": "string", // Поле для сортування (опціональне, за замовчуванням 'createdAt')
  "sortOrder": "string", // Порядок сортування (опціональне, за замовчуванням 'DESC')
  "minRating": "number", // Мінімальний рейтинг (опціональне)
  "maxRating": "number", // Максимальний рейтинг (опціональне)
  "timeRange": "string" // Діапазон часу (опціональне, 'day', 'week', 'month', 'year')
}
```

#### Відповідь
```json
{
  "ratings": [
    {
      "id": "number",
      "movieId": "number",
      "userId": "number",
      "rating": "number",
      "createdAt": "date",
      "updatedAt": "date",
      "movie": {
        "id": "number",
        "title": "string",
        "posterPath": "string | null"
      }
    }
  ],
  "total": "number",
  "page": "number",
  "totalPages": "number"
}
```

### Отримання топ рейтингів користувача
```http
GET /user/top-rated
```

#### Заголовки
```
Authorization: Bearer <jwt_token>
```

#### Query параметри
```json
{
  "limit": "number", // Кількість записів (опціональне, за замовчуванням 10)
  "minRating": "number", // Мінімальний рейтинг (опціональне)
  "maxRating": "number", // Максимальний рейтинг (опціональне)
  "minVotes": "number", // Мінімальна кількість голосів (опціональне)
  "timeRange": "string" // Діапазон часу (опціональне, 'day', 'week', 'month', 'year')
}
```

#### Відповідь
```json
{
  "movies": [
    {
      "id": "number",
      "title": "string",
      "posterPath": "string | null",
      "averageRating": "number",
      "totalVotes": "number",
      "userRating": "number"
    }
  ],
  "total": "number"
}
```

## Коди відповідей

- `200 OK` - Успішний запит
- `201 Created` - Успішне створення
- `400 Bad Request` - Неправильні дані запиту
- `401 Unauthorized` - Не авторизований
- `403 Forbidden` - Немає доступу
- `404 Not Found` - Ресурс не знайдено
- `500 Internal Server Error` - Помилка сервера

## Примітки

1. Всі запити, що потребують автентифікації, повинні містити заголовок `Authorization: Bearer <jwt_token>`.

2. Всі відповіді у випадку помилки мають формат:
```json
{
  "message": "string" // Опис помилки
}
```

3. Всі дати повертаються у форматі ISO 8601.

4. Рейтинг повинен бути цілим числом від 1 до 5.

5. Користувач може мати тільки один рейтинг на фільм.

6. Користувач може видаляти тільки свої рейтинги. 