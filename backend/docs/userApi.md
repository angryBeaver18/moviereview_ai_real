# Документація API користувачів

## Публічні маршрути

### Реєстрація користувача
```http
POST /auth/signup
```

#### Тіло запиту
```json
{
  "name": "string", // Ім'я користувача (обов'язкове)
  "email": "string", // Email користувача (обов'язкове, валідний формат)
  "password": "string" // Пароль (обов'язкове, мінімум 6 символів)
}
```

#### Відповідь
```json
{
  "message": "User created successfully",
  "token": "string", // JWT токен
  "user": {
    "id": "number",
    "name": "string",
    "email": "string",
    "role": "string"
  }
}
```

### Вхід користувача
```http
POST /auth/signin
```

#### Тіло запиту
```json
{
  "email": "string", // Email користувача (обов'язкове)
  "password": "string" // Пароль (обов'язкове)
}
```

#### Відповідь
```json
{
  "message": "Login successful",
  "token": "string", // JWT токен
  "user": {
    "id": "number",
    "name": "string",
    "email": "string",
    "role": "string"
  }
}
```

## Маршрути для авторизованих користувачів

### Вихід користувача
```http
POST /auth/signout
```

#### Заголовки
```
Authorization: Bearer <jwt_token>
```

#### Відповідь
```json
{
  "message": "Logout successful"
}
```

### Отримання профілю
```http
GET /profile
```

#### Заголовки
```
Authorization: Bearer <jwt_token>
```

#### Відповідь
```json
{
  "user": {
    "id": "number",
    "name": "string",
    "email": "string",
    "role": "string",
    "avatar": "string | null",
    "bio": "string | null",
    "lastLogin": "date | null",
    "isActive": "boolean"
  }
}
```

### Оновлення профілю
```http
PUT /profile
```

#### Заголовки
```
Authorization: Bearer <jwt_token>
```

#### Тіло запиту
```json
{
  "name": "string", // Ім'я користувача (опціональне)
  "email": "string", // Email користувача (опціональне, валідний формат)
  "password": "string", // Пароль (опціональне, мінімум 6 символів)
  "avatar": "string", // URL аватара (опціональне)
  "bio": "string" // Біографія (опціональне)
}
```

#### Відповідь
```json
{
  "message": "Profile updated successfully",
  "user": {
    "id": "number",
    "name": "string",
    "email": "string",
    "role": "string"
  }
}
```

### Видалення акаунта
```http
DELETE /profile
```

#### Заголовки
```
Authorization: Bearer <jwt_token>
```

#### Відповідь
```json
{
  "message": "Account deleted successfully"
}
```

## Маршрути для адміністратора

### Отримання списку користувачів
```http
GET /users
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
  "searchQuery": "string", // Пошуковий запит (опціональне)
  "role": "string", // Фільтр за роллю (опціональне, 'user' або 'admin')
  "isActive": "boolean" // Фільтр за активністю (опціональне)
}
```

#### Відповідь
```json
{
  "users": [
    {
      "id": "number",
      "name": "string",
      "email": "string",
      "role": "string",
      "avatar": "string | null",
      "bio": "string | null",
      "lastLogin": "date | null",
      "isActive": "boolean"
    }
  ],
  "total": "number",
  "page": "number",
  "totalPages": "number"
}
```

### Видалення користувача
```http
DELETE /users/:user-id
```

#### Заголовки
```
Authorization: Bearer <jwt_token>
```

#### Параметри шляху
- `user-id`: ID користувача для видалення

#### Відповідь
```json
{
  "message": "User deleted successfully"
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

4. Всі паролі повинні бути захешовані перед збереженням (це відбувається автоматично через хуки моделі).

5. Роль користувача може бути тільки 'user' або 'admin'.

6. При оновленні профілю не можна змінювати роль користувача. 