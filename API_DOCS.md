# Tài Liệu API - Board Game Platform

## Tổng Quan

Board Game Platform là một ứng dụng web cho phép người dùng chơi các trò chơi trên bàn, theo dõi điểm số, kết bạn và đạt được các thành tích.

**Base URL**: `http://localhost:3000/api`

**Version**: 1.0.0

## Xác Thực (Authentication)

API sử dụng JWT (JSON Web Token) để xác thực người dùng.

### Cách Thức Hoạt Động

1. Người dùng đăng nhập hoặc đăng ký để nhận token
2. Token được gửi kèm trong header của mỗi request cần xác thực:
   ```
   Authorization: Bearer <your_jwt_token>
   ```

### Authentication & Authorization

- **Public**: Không yêu cầu xác thực
- **Authenticated**: Yêu cầu token hợp lệ
- **Admin Only**: Yêu cầu token với quyền admin

## Response

### Response Thành Công

```json
{
  "message": "Thông báo thành công",
  "data": { ... }
}
```

### Response Lỗi

```json
{
  "error": "Mô tả lỗi"
}
```

## Mã Lỗi HTTP

| Mã | Ý Nghĩa |
|-----|---------|
| 200 | OK - Request thành công |
| 201 | Created - Tạo resource thành công |
| 400 | Bad Request - Dữ liệu không hợp lệ |
| 401 | Unauthorized - Chưa xác thực |
| 403 | Forbidden - Không có quyền truy cập |
| 404 | Not Found - Không tìm thấy resource |
| 409 | Conflict - Dữ liệu bị trùng lặp |
| 500 | Internal Server Error - Lỗi server |

---

## 1. Authentication API

Các endpoint cho đăng ký, đăng nhập và quản lý phiên đăng nhập của người dùng.

### 1.1. Đăng Ký

Tạo tài khoản người dùng mới.

**Endpoint**: `POST /api/auth/register`

**Authentication**: Public

**Request Body**:
```json
{
  "email": "user@example.com",
  "username": "username123",
  "password": "securePassword123",
  "display_name": "Tên hiển thị" // Tùy chọn
}
```

**Response Success (201)**:
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "username123",
    "display_name": "Tên Hiển Thị",
    "is_admin": false,
    "is_active": true,
    "created_at": "2026-01-12T10:00:00.000Z"
  }
}
```

**Response Errors**:
- `400`: Thiếu email, username hoặc password
- `409`: Email hoặc username đã tồn tại

---

### 1.2. Đăng Nhập

Đăng nhập vào hệ thống.

**Endpoint**: `POST /api/auth/login`

**Authentication**: Public

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response Success (200)**:
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "username123",
    "display_name": "Tên Hiển Thị",
    "is_admin": false,
    "is_active": true
  }
}
```

**Response Errors**:
- `400`: Thiếu email hoặc password
- `401`: Thông tin đăng nhập không hợp lệ
- `403`: Tài khoản đã bị vô hiệu hóa

---

### 1.3. Lấy Thông Tin User Hiện Tại

Lấy thông tin và thống kê của người dùng đang đăng nhập.

**Endpoint**: `GET /api/auth/me`

**Authentication**: Required

**Response Success (200)**:
```json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "username123",
    "display_name": "Tên Hiển Thị",
    "is_admin": false,
    "is_active": true,
    "created_at": "2026-01-12T10:00:00.000Z"
  },
  "stats": {
    "total_games": 25,
    "total_score": 15420,
    "achievements_count": 8,
    "friends_count": 12
  }
}
```

**Response Errors**:
- `401`: Token không hợp lệ
- `404`: Không tìm thấy user

---

### 1.4. Đăng Xuất

Đăng xuất khỏi hệ thống (token sẽ được xóa ở client-side).

**Endpoint**: `POST /api/auth/logout`

**Authentication**: Required

**Response Success (200)**:
```json
{
  "message": "Logout successful"
}
```

---

## 2. User Management API

Các endpoint để quản lý người dùng.

### 2.1. Lấy Danh Sách Tất Cả Users

Lấy danh sách tất cả người dùng trong hệ thống.

**Endpoint**: `GET /api/users`

**Authentication**: Admin Only

**Response Success (200)**:
```json
{
  "users": [
    {
      "id": 1,
      "username": "user1",
      "display_name": "User One",
      "email": "user1@example.com",
      "is_active": true,
      "is_admin": false,
      "created_at": "2026-01-12T10:00:00.000Z"
    },
    {
      "id": 2,
      "username": "user2",
      "display_name": "User Two",
      "email": "user2@example.com",
      "is_active": true,
      "is_admin": false,
      "created_at": "2026-01-11T15:30:00.000Z"
    }
  ],
  "total": 2
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `403`: Không có quyền admin

---

### 2.2. Lấy Thông Tin User Theo ID

Lấy thông tin chi tiết của một người dùng.

**Endpoint**: `GET /api/users/:id`

**Authentication**: Required

**URL Parameters**:
- `id` (integer): ID của user

**Response Success (200)**:
```json
{
  "id": 1,
  "username": "username123",
  "display_name": "Tên Hiển Thị",
  "email": "user@example.com",
  "is_active": true,
  "is_admin": false,
  "created_at": "2026-01-12T10:00:00.000Z"
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `404`: Không tìm thấy user

---

### 2.3. Lấy Thống Kê User

Lấy thống kê chi tiết của một người dùng.

**Endpoint**: `GET /api/users/:id/stats`

**Authentication**: Required

**URL Parameters**:
- `id` (integer): ID của user

**Response Success (200)**:
```json
{
  "user_id": 1,
  "total_games": 25,
  "total_score": 15420,
  "achievements_count": 8,
  "friends_count": 12,
  "games_by_type": {
    "chess": 10,
    "checkers": 8,
    "go": 7
  },
  "highest_score": 1250,
  "average_score": 616.8
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `404`: Không tìm thấy user

---

### 2.4. Cập Nhật User

Cập nhật thông tin người dùng.

**Endpoint**: `PUT /api/users/:id`

**Authentication**: Required (user chỉ có thể cập nhật chính mình)

**URL Parameters**:
- `id` (integer): ID của user

**Request Body**:
```json
{
  "display_name": "Tên Mới",
  "email": "newemail@example.com"
}
```

**Response Success (200)**:
```json
{
  "message": "User updated successfully",
  "user": {
    "id": 1,
    "username": "username123",
    "display_name": "Tên Mới",
    "email": "newemail@example.com",
    "is_active": true,
    "is_admin": false
  }
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `403`: Không có quyền cập nhật user này
- `404`: Không tìm thấy user
- `409`: Email đã được sử dụng

---

### 2.5. Bật/Tắt Trạng Thái User

Kích hoạt hoặc vô hiệu hóa tài khoản người dùng.

**Endpoint**: `PUT /api/users/:id/status`

**Authentication**: Admin Only

**URL Parameters**:
- `id` (integer): ID của user

**Response Success (200)**:
```json
{
  "message": "User status updated",
  "user": {
    "id": 1,
    "username": "username123",
    "is_active": false
  }
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `403`: Không có quyền admin
- `404`: Không tìm thấy user

---

### 2.6. Xóa User

Xóa người dùng khỏi hệ thống.

**Endpoint**: `DELETE /api/users/:id`

**Authentication**: Admin Only

**URL Parameters**:
- `id` (integer): ID của user

**Response Success (200)**:
```json
{
  "message": "User deleted successfully"
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `403`: Không có quyền admin
- `404`: Không tìm thấy user

---

## 3. Game API

Các endpoint để quản lý trạng thái game và loại game.

### 3.1. Lấy Danh Sách Loại Game

Lấy danh sách các loại game có sẵn.

**Endpoint**: `GET /api/game/types`

**Authentication**: Public

**Response Success (200)**:
```json
{
  "gameTypes": [
    {
      "id": "chess",
      "name": "Cờ Vua",
      "description": "Trò chơi cờ vua cổ điển",
      "enabled": true
    },
    {
      "id": "checkers",
      "name": "Cờ Đam",
      "description": "Trò chơi cờ đam",
      "enabled": true
    },
    {
      "id": "go",
      "name": "Cờ Vây",
      "description": "Trò chơi cờ vây",
      "enabled": true
    }
  ]
}
```

---

### 3.2. Lưu Trạng Thái Game

Lưu trạng thái hiện tại của một ván game.

**Endpoint**: `POST /api/game/save`

**Authentication**: Required

**Request Body**:
```json
{
  "game_type": "chess",
  "state_data": {
    "board": "...",
    "turn": "white",
    "moves": []
  }
}
```

**Response Success (201)**:
```json
{
  "message": "Game saved successfully",
  "game_state": {
    "id": 15,
    "user_id": 1,
    "game_type": "chess",
    "game_data": { ... },
    "created_at": "2026-01-12T10:30:00.000Z",
    "updated_at": "2026-01-12T10:30:00.000Z"
  }
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `400`: Thiếu game_type hoặc state_data

---

### 3.3. Tải Trạng Thái Game

Tải trạng thái đã lưu của một loại game.

**Endpoint**: `GET /api/game/load/:gameType`

**Authentication**: Required

**URL Parameters**:
- `gameType` (string): Loại game (ví dụ: "chess", "checkers")

**Response Success (200)**:
```json
{
  "game_state": {
    "id": 15,
    "user_id": 1,
    "game_type": "chess",
    "game_data": {
      "board": "...",
      "turn": "white",
      "moves": []
    },
    "created_at": "2026-01-12T10:30:00.000Z",
    "updated_at": "2026-01-12T10:30:00.000Z"
  }
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `404`: Không tìm thấy trạng thái game

---

### 3.4. Lấy Tất Cả Game Đã Lưu

Lấy danh sách tất cả các game đã lưu của người dùng.

**Endpoint**: `GET /api/game/my-games`

**Authentication**: Required

**Response Success (200)**:
```json
{
  "games": [
    {
      "id": 15,
      "game_type": "chess",
      "created_at": "2026-01-12T10:30:00.000Z",
      "updated_at": "2026-01-12T10:30:00.000Z"
    },
    {
      "id": 16,
      "game_type": "checkers",
      "created_at": "2026-01-12T09:15:00.000Z",
      "updated_at": "2026-01-12T09:45:00.000Z"
    }
  ],
  "total": 2
}
```

**Response Errors**:
- `401`: Chưa xác thực

---

### 3.5. Lấy Tất Cả Trạng Thái Game (Admin)

Lấy tất cả trạng thái game của tất cả người dùng.

**Endpoint**: `GET /api/game/states`

**Authentication**: Admin Only

**Response Success (200)**:
```json
{
  "game_states": [
    {
      "id": 15,
      "user_id": 1,
      "username": "user1",
      "game_type": "chess",
      "created_at": "2026-01-12T10:30:00.000Z"
    },
    ...
  ],
  "total": 50
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `403`: Không có quyền admin

---

### 3.6. Xóa Trạng Thái Game (Admin)

Xóa một trạng thái game cụ thể.

**Endpoint**: `DELETE /api/game/state/:id`

**Authentication**: Admin Only

**URL Parameters**:
- `id` (integer): ID của game state

**Response Success (200)**:
```json
{
  "message": "Game state deleted successfully"
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `403`: Không có quyền admin
- `404`: Không tìm thấy game state

---

## 4. Friend API

Các endpoint để quản lý bạn bè và lời mời kết bạn.

### 4.1. Lấy Danh Sách Bạn Bè

Lấy danh sách bạn bè của người dùng hiện tại.

**Endpoint**: `GET /api/friends`

**Authentication**: Required

**Response Success (200)**:
```json
{
  "friends": [
    {
      "id": 5,
      "user_id": 2,
      "username": "friend1",
      "display_name": "Bạn Một",
      "status": "accepted",
      "created_at": "2026-01-10T14:20:00.000Z"
    },
    {
      "id": 8,
      "user_id": 3,
      "username": "friend2",
      "display_name": "Bạn Hai",
      "status": "accepted",
      "created_at": "2026-01-11T09:15:00.000Z"
    }
  ],
  "total": 2
}
```

**Response Errors**:
- `401`: Chưa xác thực

---

### 4.2. Lấy Lời Mời Kết Bạn Đang Chờ

Lấy danh sách các lời mời kết bạn đang chờ xử lý.

**Endpoint**: `GET /api/friends/requests`

**Authentication**: Required

**Response Success (200)**:
```json
{
  "requests": [
    {
      "id": 12,
      "sender_id": 5,
      "sender_username": "user5",
      "sender_display_name": "User Five",
      "status": "pending",
      "created_at": "2026-01-12T08:00:00.000Z"
    }
  ],
  "total": 1
}
```

**Response Errors**:
- `401`: Chưa xác thực

---

### 4.3. Gửi Lời Mời Kết Bạn

Gửi lời mời kết bạn đến người dùng khác.

**Endpoint**: `POST /api/friends/request`

**Authentication**: Required

**Request Body**:
```json
{
  "friend_id": 5
}
```

**Response Success (201)**:
```json
{
  "message": "Friend request sent successfully",
  "friendship": {
    "id": 20,
    "user_id": 1,
    "friend_id": 5,
    "status": "pending",
    "created_at": "2026-01-12T10:45:00.000Z"
  }
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `400`: Thiếu friend_id
- `404`: Không tìm thấy user
- `409`: Đã là bạn bè hoặc đã gửi lời mời

---

### 4.4. Chấp Nhận Lời Mời Kết Bạn

Chấp nhận lời mời kết bạn.

**Endpoint**: `PUT /api/friends/:id/accept`

**Authentication**: Required

**URL Parameters**:
- `id` (integer): ID của friendship

**Response Success (200)**:
```json
{
  "message": "Friend request accepted",
  "friendship": {
    "id": 12,
    "user_id": 5,
    "friend_id": 1,
    "status": "accepted",
    "updated_at": "2026-01-12T10:50:00.000Z"
  }
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `403`: Không có quyền chấp nhận lời mời này
- `404`: Không tìm thấy lời mời

---

### 4.5. Xóa Bạn Bè / Từ Chối Lời Mời

Xóa bạn bè hoặc từ chối lời mời kết bạn.

**Endpoint**: `DELETE /api/friends/:id`

**Authentication**: Required

**URL Parameters**:
- `id` (integer): ID của friendship

**Response Success (200)**:
```json
{
  "message": "Friend removed successfully"
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `403`: Không có quyền xóa friendship này
- `404`: Không tìm thấy friendship

---

## 5. Message API

Các endpoint để quản lý tin nhắn.

### 5.1. Lấy Danh Sách Tin Nhắn

Lấy hộp thư đến của người dùng.

**Endpoint**: `GET /api/messages`

**Authentication**: Required

**Response Success (200)**:
```json
{
  "messages": [
    {
      "id": 45,
      "sender_id": 2,
      "sender_username": "friend1",
      "content": "Hello!",
      "is_read": false,
      "created_at": "2026-01-12T10:00:00.000Z"
    },
    {
      "id": 44,
      "sender_id": 3,
      "sender_username": "friend2",
      "content": "Chơi chess không?",
      "is_read": true,
      "created_at": "2026-01-12T09:30:00.000Z"
    }
  ],
  "total": 2,
  "unread_count": 1
}
```

**Response Errors**:
- `401`: Chưa xác thực

---

### 5.2. Lấy Cuộc Trò Chuyện

Lấy toàn bộ cuộc trò chuyện với một người dùng khác.

**Endpoint**: `GET /api/messages/conversation/:otherUserId`

**Authentication**: Required

**URL Parameters**:
- `otherUserId` (integer): ID của người dùng khác

**Response Success (200)**:
```json
{
  "conversation": [
    {
      "id": 44,
      "sender_id": 3,
      "receiver_id": 1,
      "content": "Chơi chess không?",
      "is_read": true,
      "created_at": "2026-01-12T09:30:00.000Z"
    },
    {
      "id": 47,
      "sender_id": 1,
      "receiver_id": 3,
      "content": "Ok, tạo phòng đi!",
      "is_read": true,
      "created_at": "2026-01-12T09:32:00.000Z"
    }
  ],
  "total": 2,
  "other_user": {
    "id": 3,
    "username": "friend2",
    "display_name": "Bạn Hai"
  }
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `404`: Không tìm thấy user

---

### 5.3. Gửi Tin Nhắn

Gửi tin nhắn đến người dùng khác.

**Endpoint**: `POST /api/messages`

**Authentication**: Required

**Request Body**:
```json
{
  "receiver_id": 3,
  "content": "Hello, bạn có rảnh không?"
}
```

**Response Success (201)**:
```json
{
  "message": "Message sent successfully",
  "data": {
    "id": 50,
    "sender_id": 1,
    "receiver_id": 3,
    "content": "Hello, bạn có rảnh không?",
    "is_read": false,
    "created_at": "2026-01-12T11:00:00.000Z"
  }
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `400`: Thiếu receiver_id hoặc content
- `404`: Không tìm thấy receiver

---

### 5.4. Đánh Dấu Đã Đọc

Đánh dấu tin nhắn là đã đọc.

**Endpoint**: `PUT /api/messages/:id/read`

**Authentication**: Required

**URL Parameters**:
- `id` (integer): ID của message

**Response Success (200)**:
```json
{
  "message": "Message marked as read",
  "data": {
    "id": 45,
    "is_read": true
  }
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `403`: Không có quyền đánh dấu tin nhắn này
- `404`: Không tìm thấy message

---

### 5.5. Xóa Tin Nhắn

Xóa một tin nhắn.

**Endpoint**: `DELETE /api/messages/:id`

**Authentication**: Required

**URL Parameters**:
- `id` (integer): ID của message

**Response Success (200)**:
```json
{
  "message": "Message deleted successfully"
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `403`: Không có quyền xóa tin nhắn này
- `404`: Không tìm thấy message

---

## 6. Score API

Các endpoint để quản lý điểm số và bảng xếp hạng.

### 6.1. Lấy Bảng Xếp Hạng

Lấy bảng xếp hạng cho một loại game cụ thể.

**Endpoint**: `GET /api/scores/leaderboard/:gameType`

**Authentication**: Required

**URL Parameters**:
- `gameType` (string): Loại game (ví dụ: "chess", "checkers")

**Query Parameters** (tùy chọn):
- `limit` (integer): Số lượng kết quả (mặc định: 10)
- `offset` (integer): Vị trí bắt đầu (mặc định: 0)

**Response Success (200)**:
```json
{
  "leaderboard": [
    {
      "rank": 1,
      "user_id": 5,
      "username": "topplayer",
      "display_name": "Top Player",
      "score": 2500,
      "games_played": 150,
      "created_at": "2026-01-12T10:00:00.000Z"
    },
    {
      "rank": 2,
      "user_id": 3,
      "username": "player2",
      "display_name": "Player Two",
      "score": 2200,
      "games_played": 120,
      "created_at": "2026-01-12T09:45:00.000Z"
    }
  ],
  "game_type": "chess",
  "total": 2
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `400`: Loại game không hợp lệ

---

### 6.2. Lấy Điểm Số Của Bạn Bè

Lấy điểm số của tất cả bạn bè.

**Endpoint**: `GET /api/scores/friends`

**Authentication**: Required

**Query Parameters** (tùy chọn):
- `game_type` (string): Lọc theo loại game

**Response Success (200)**:
```json
{
  "friends_scores": [
    {
      "user_id": 2,
      "username": "friend1",
      "display_name": "Bạn Một",
      "game_type": "chess",
      "score": 1800,
      "created_at": "2026-01-12T09:00:00.000Z"
    },
    {
      "user_id": 3,
      "username": "friend2",
      "display_name": "Bạn Hai",
      "game_type": "chess",
      "score": 2200,
      "created_at": "2026-01-12T08:30:00.000Z"
    }
  ],
  "total": 2
}
```

**Response Errors**:
- `401`: Chưa xác thực

---

### 6.3. Gửi Điểm Số

Gửi điểm số mới sau khi hoàn thành một ván game.

**Endpoint**: `POST /api/scores`

**Authentication**: Required

**Request Body**:
```json
{
  "game_type": "chess",
  "score": 1250,
  "opponent_id": 3,
  "result": "win"
}
```

**Response Success (201)**:
```json
{
  "message": "Score submitted successfully",
  "score": {
    "id": 78,
    "user_id": 1,
    "game_type": "chess",
    "score": 1250,
    "opponent_id": 3,
    "result": "win",
    "created_at": "2026-01-12T11:15:00.000Z"
  }
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `400`: Thiếu game_type hoặc score

---

### 6.4. Lấy Điểm Số Của User

Lấy tất cả điểm số của một người dùng.

**Endpoint**: `GET /api/scores/user/:userId`

**Authentication**: Required

**URL Parameters**:
- `userId` (integer): ID của user

**Query Parameters** (tùy chọn):
- `game_type` (string): Lọc theo loại game

**Response Success (200)**:
```json
{
  "scores": [
    {
      "id": 78,
      "game_type": "chess",
      "score": 1250,
      "opponent_id": 3,
      "opponent_username": "friend2",
      "result": "win",
      "created_at": "2026-01-12T11:15:00.000Z"
    },
    {
      "id": 75,
      "game_type": "chess",
      "score": 1100,
      "opponent_id": 2,
      "opponent_username": "friend1",
      "result": "loss",
      "created_at": "2026-01-11T16:30:00.000Z"
    }
  ],
  "total": 2,
  "user": {
    "id": 1,
    "username": "username123",
    "display_name": "Tên Hiển Thị"
  }
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `404`: Không tìm thấy user

---

### 6.5. Lấy Lịch Sử Trận Đấu

Lấy lịch sử các trận đấu của một người dùng.

**Endpoint**: `GET /api/scores/user/:userId/history`

**Authentication**: Required

**URL Parameters**:
- `userId` (integer): ID của user

**Query Parameters** (tùy chọn):
- `game_type` (string): Lọc theo loại game
- `limit` (integer): Số lượng kết quả
- `offset` (integer): Vị trí bắt đầu

**Response Success (200)**:
```json
{
  "history": [
    {
      "id": 78,
      "game_type": "chess",
      "score": 1250,
      "opponent": {
        "id": 3,
        "username": "friend2",
        "display_name": "Bạn Hai"
      },
      "result": "win",
      "created_at": "2026-01-12T11:15:00.000Z"
    },
    {
      "id": 75,
      "game_type": "chess",
      "score": 1100,
      "opponent": {
        "id": 2,
        "username": "friend1",
        "display_name": "Bạn Một"
      },
      "result": "loss",
      "created_at": "2026-01-11T16:30:00.000Z"
    }
  ],
  "total": 2,
  "stats": {
    "wins": 1,
    "losses": 1,
    "draws": 0,
    "win_rate": 50.0
  }
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `404`: Không tìm thấy user

---

### 6.6. Lấy Thống Kê Điểm Số (Admin)

Lấy thống kê tổng quan về điểm số trong hệ thống.

**Endpoint**: `GET /api/scores/stats`

**Authentication**: Admin Only

**Response Success (200)**:
```json
{
  "total_scores": 1250,
  "total_games": 625,
  "by_game_type": {
    "chess": {
      "total_games": 400,
      "average_score": 1150,
      "highest_score": 2500
    },
    "checkers": {
      "total_games": 225,
      "average_score": 980,
      "highest_score": 2100
    }
  },
  "top_players": [
    {
      "user_id": 5,
      "username": "topplayer",
      "total_score": 15420,
      "games_played": 150
    }
  ]
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `403`: Không có quyền admin

---

## 7. Achievement API

Các endpoint để quản lý thành tích.

### 7.1. Lấy Thành Tích Của Mình

Lấy danh sách thành tích của người dùng hiện tại.

**Endpoint**: `GET /api/achievements`

**Authentication**: Required

**Response Success (200)**:
```json
{
  "achievements": [
    {
      "id": 1,
      "name": "First Win",
      "description": "Thắng trận đấu đầu tiên",
      "icon": "trophy",
      "points": 10,
      "unlocked": true,
      "unlocked_at": "2026-01-10T14:30:00.000Z"
    },
    {
      "id": 2,
      "name": "Chess Master",
      "description": "Chơi 100 ván cờ vua",
      "icon": "chess",
      "points": 50,
      "unlocked": false,
      "progress": 45,
      "progress_max": 100
    }
  ],
  "total": 2,
  "total_points": 10,
  "unlocked_count": 1
}
```

**Response Errors**:
- `401`: Chưa xác thực

---

### 7.2. Lấy Thành Tích Của User

Lấy danh sách thành tích của một người dùng cụ thể.

**Endpoint**: `GET /api/achievements/user/:userId`

**Authentication**: Required

**URL Parameters**:
- `userId` (integer): ID của user

**Response Success (200)**:
```json
{
  "achievements": [
    {
      "id": 1,
      "name": "First Win",
      "description": "Thắng trận đấu đầu tiên",
      "icon": "trophy",
      "points": 10,
      "unlocked": true,
      "unlocked_at": "2026-01-10T14:30:00.000Z"
    }
  ],
  "total": 1,
  "total_points": 10,
  "unlocked_count": 1,
  "user": {
    "id": 2,
    "username": "friend1",
    "display_name": "Bạn Một"
  }
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `404`: Không tìm thấy user

---

### 7.3. Kiểm Tra Và Trao Thành Tích

Kiểm tra và trao thưởng các thành tích dựa trên hoạt động của người dùng.

**Endpoint**: `POST /api/achievements/check`

**Authentication**: Required

**Request Body**:
```json
{
  "game_type": "chess",
  "won": true,
  "time_elapsed": 120
}
```

**Response Success (200)**:
```json
{
  "message": "Achievements checked",
  "new_achievements": [
    {
      "id": 3,
      "name": "Winning Streak",
      "description": "Thắng 5 trận liên tiếp",
      "icon": "fire",
      "points": 25
    }
  ],
  "total_new": 1
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `400`: Dữ liệu không hợp lệ

---

## 8. Admin API

Các endpoint dành cho quản trị viên để quản lý hệ thống.

### 8.1. Lấy Thống Kê Hệ Thống

Lấy thống kê tổng quan về hệ thống.

**Endpoint**: `GET /api/admin/stats`

**Authentication**: Admin Only

**Response Success (200)**:
```json
{
  "users": {
    "total": 150,
    "active": 142,
    "inactive": 8,
    "new_this_month": 25
  },
  "games": {
    "total_played": 5420,
    "active_games": 35,
    "by_type": {
      "chess": 2500,
      "checkers": 1800,
      "go": 1120
    }
  },
  "social": {
    "total_friendships": 850,
    "total_messages": 12500,
    "pending_requests": 42
  },
  "achievements": {
    "total_unlocked": 3200,
    "most_popular": {
      "id": 1,
      "name": "First Win",
      "unlock_count": 140
    }
  }
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `403`: Không có quyền admin

---

### 8.2. Lấy Cài Đặt Hệ Thống

Lấy tất cả các cài đặt của hệ thống.

**Endpoint**: `GET /api/admin/settings`

**Authentication**: Admin Only

**Response Success (200)**:
```json
{
  "settings": [
    {
      "key": "site_name",
      "value": "Board Game Platform",
      "type": "string"
    },
    {
      "key": "maintenance_mode",
      "value": false,
      "type": "boolean"
    },
    {
      "key": "max_friends",
      "value": 100,
      "type": "integer"
    }
  ],
  "total": 3
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `403`: Không có quyền admin

---

### 8.3. Cập Nhật Cài Đặt

Cập nhật các cài đặt hệ thống.

**Endpoint**: `PUT /api/admin/settings`

**Authentication**: Admin Only

**Request Body**:
```json
{
  "site_name": "My Game Platform",
  "maintenance_mode": true,
  "max_friends": 150
}
```

**Response Success (200)**:
```json
{
  "message": "Settings updated successfully",
  "updated_count": 3
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `403`: Không có quyền admin
- `400`: Dữ liệu không hợp lệ

---

### 8.4. Bật/Tắt Game

Bật hoặc tắt một loại game.

**Endpoint**: `PUT /api/admin/game/:gameType/toggle`

**Authentication**: Admin Only

**URL Parameters**:
- `gameType` (string): Loại game

**Response Success (200)**:
```json
{
  "message": "Game toggled successfully",
  "game_type": "chess",
  "enabled": false
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `403`: Không có quyền admin
- `404`: Không tìm thấy loại game

---

### 8.5. Cập Nhật Cài Đặt Game

Cập nhật các cài đặt cụ thể cho một loại game.

**Endpoint**: `PUT /api/admin/game/:gameType/settings`

**Authentication**: Admin Only

**URL Parameters**:
- `gameType` (string): Loại game

**Request Body**:
```json
{
  "time_limit": 1800,
  "min_players": 2,
  "max_players": 2,
  "ranked": true
}
```

**Response Success (200)**:
```json
{
  "message": "Game settings updated successfully",
  "game_type": "chess",
  "settings": {
    "time_limit": 1800,
    "min_players": 2,
    "max_players": 2,
    "ranked": true
  }
}
```

**Response Errors**:
- `401`: Chưa xác thực
- `403`: Không có quyền admin
- `404`: Không tìm thấy loại game
- `400`: Dữ liệu không hợp lệ

---

## Ghi Chú Bổ Sung

### Rate Limiting

API hiện tại chưa có rate limiting. Khuyến nghị implement rate limiting trong tương lai để tránh abuse.

### Pagination

Các endpoint trả về danh sách nên hỗ trợ pagination với query parameters:
- `limit`: Số lượng items mỗi trang (mặc định: 20, tối đa: 100)
- `offset`: Vị trí bắt đầu (mặc định: 0)

### CORS

API đã bật CORS cho tất cả origins. Trong môi trường production, nên giới hạn origins được phép.

### HTTPS

Trong môi trường production, bắt buộc phải sử dụng HTTPS để bảo mật token và dữ liệu nhạy cảm.

### Versioning

API hiện tại là version 1.0.0. Các breaking changes trong tương lai nên sử dụng versioning URL (ví dụ: `/api/v2/...`).

---

**Ngày cập nhật cuối**: 2026-01-12

**Version**: 1.0.0
