# Документація API відгуків

## Публічні маршрути

### Отримання відгуків фільму
```http
GET /movies/:movie-id/reviews
```

#### Параметри шляху
- `movie-id`: ID фільму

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
  "reviews": [
    {
      "id": "number",
      "movieId": "number",
      "userId": "number",
      "rating": "number",
      "content": "string",
      "createdAt": "date",
      "updatedAt": "date",
      "user": {
        "id": "number",
        "name": "string",
        "avatar": "string | null"
      }
    }
  ],
  "total": "number",
  "page": "number",
  "totalPages": "number"
}
```

### Отримання статистики відгуків
```http
GET /movies/:movie-id/review-stats
```

#### Параметри шляху
- `movie-id`: ID фільму

#### Query параметри
```json
{
  "timeRange": "string" // Діапазон часу (опціональне, 'day', 'week', 'month', 'year')
}
```

#### Відповідь
```json
{
  "averageRating": "number",
  "totalReviews": "number",
  "ratingDistribution": {
    "1": "number",
    "2": "number",
    "3": "number",
    "4": "number",
    "5": "number"
  },
  "timeRange": "string"
}
```

## Маршрути для авторизованих користувачів

### Створення відгуку
```http
POST /movies/:movie-id/reviews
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
  "rating": "number", // Рейтинг (обов'язкове, від 1 до 5)
  "content": "string" // Текст відгуку (обов'язкове)
}
```

#### Відповідь
```json
{
  "message": "Review created successfully",
  "review": {
    "id": "number",
    "movieId": "number",
    "userId": "number",
    "rating": "number",
    "content": "string",
    "createdAt": "date",
    "updatedAt": "date"
  }
}
```

### Оновлення відгуку
```http
PUT /reviews/:review-id
```

#### Заголовки
```
Authorization: Bearer <jwt_token>
```

#### Параметри шляху
- `review-id`: ID відгуку

#### Тіло запиту
```json
{
  "rating": "number", // Рейтинг (опціональне, від 1 до 5)
  "content": "string" // Текст відгуку (опціональне)
}
```

#### Відповідь
```json
{
  "message": "Review updated successfully",
  "review": {
    "id": "number",
    "movieId": "number",
    "userId": "number",
    "rating": "number",
    "content": "string",
    "createdAt": "date",
    "updatedAt": "date"
  }
}
```

### Видалення відгуку
```http
DELETE /reviews/:review-id
```

#### Заголовки
```
Authorization: Bearer <jwt_token>
```

#### Параметри шляху
- `review-id`: ID відгуку

#### Відповідь
```json
{
  "message": "Review deleted successfully"
}
```

### Отримання відгуків користувача
```http
GET /user/reviews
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
  "sortOrder": "string" // Порядок сортування (опціональне, за замовчуванням 'DESC')
}
```

#### Відповідь
```json
{
  "reviews": [
    {
      "id": "number",
      "movieId": "number",
      "userId": "number",
      "rating": "number",
      "content": "string",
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

### Додавання фідбеку до рецензії
```http
POST /reviews/:review-id/feedback
```

#### Заголовки
```
Authorization: Bearer <jwt_token>
```

#### Параметри шляху
- `review-id`: ID рецензії

#### Тіло запиту
```json
{
  "isHelpful": "boolean" // Чи корисна рецензія (обов'язкове)
}
```

#### Відповідь
```json
{
  "message": "Feedback added successfully",
  "feedback": {
    "id": "number",
    "reviewId": "number",
    "userId": "number",
    "isHelpful": "boolean",
    "createdAt": "date"
  },
  "reviewStats": {
    "helpfulVotes": "number",
    "totalVotes": "number"
  }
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

5. Користувач може мати тільки один відгук на фільм.

6. Користувач може редагувати та видаляти тільки свої відгуки.

7. Користувач не може оцінювати свої власні рецензії.

8. Користувач може оцінити конкретну рецензію тільки один раз.

9. Фідбек впливає на статистику рецензії (helpfulVotes та totalVotes). 