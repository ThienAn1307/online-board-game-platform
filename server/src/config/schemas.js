/**
 * OpenAPI Schema Definitions
 * Reusable schemas for API documentation
 */

/**
 * @openapi
 * components:
 *   schemas:
 *     # ==================== User Schemas ====================
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         username:
 *           type: string
 *           example: johndoe
 *         email:
 *           type: string
 *           format: email
 *           example: john@example.com
 *         display_name:
 *           type: string
 *           nullable: true
 *           example: John Doe
 *         avatar_url:
 *           type: string
 *           nullable: true
 *           example: https://example.com/avatar.jpg
 *         is_admin:
 *           type: boolean
 *           example: false
 *         is_active:
 *           type: boolean
 *           example: true
 *         verified_at:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: 2026-01-16T12:00:00Z
 *           description: 'Thời điểm verify email (null nếu chưa verify)'
 *         created_at:
 *           type: string
 *           format: date-time
 *           example: 2024-01-15T00:00:00Z
 *         updated_at:
 *           type: string
 *           format: date-time
 *           example: 2024-01-15T00:00:00Z
 * 
 *     UserProfile:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         username:
 *           type: string
 *           example: johndoe
 *         display_name:
 *           type: string
 *           nullable: true
 *           example: John Doe
 *         email:
 *           type: string
 *           example: john@example.com
 *         avatar_url:
 *           type: string
 *           nullable: true
 *           example: https://example.com/avatar.jpg
 *         is_admin:
 *           type: boolean
 *           example: false
 *         created_at:
 *           type: string
 *           format: date-time
 * 
 *     UserStats:
 *       type: object
 *       properties:
 *         games_played:
 *           type: integer
 *           example: 50
 *         total_score:
 *           type: integer
 *           example: 150000
 *         achievements:
 *           type: integer
 *           example: 15
 *         friends:
 *           type: integer
 *           example: 12
 * 
 *     UserWithStats:
 *       type: object
 *       properties:
 *         user:
 *           $ref: '#/components/schemas/User'
 *         stats:
 *           $ref: '#/components/schemas/UserStats'
 * 
 *     RegisterRequest:
 *       type: object
 *       required:
 *         - username
 *         - email
 *         - password
 *         - password_confirmation
 *       properties:
 *         username:
 *           type: string
 *           minLength: 3
 *           maxLength: 50
 *           pattern: '^[a-zA-Z0-9_-]+$'
 *           example: johndoe
 *           description: 'Username (chỉ chữ, số, _, -)'
 *         email:
 *           type: string
 *           format: email
 *           example: john@example.com
 *           description: 'Email hợp lệ'
 *         password:
 *           type: string
 *           minLength: 8
 *           pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])'
 *           example: MyP@ssw0rd123
 *           description: 'Password (8+ ký tự, có chữ hoa, chữ thường, số, ký tự đặc biệt @$!%*?&)'
 *         password_confirmation:
 *           type: string
 *           example: MyP@ssw0rd123
 *           description: 'Xác nhận password (phải khớp với password)'
 *         display_name:
 *           type: string
 *           maxLength: 100
 *           example: John Doe

 * 
 *     LoginRequest:
 *       type: object
 *       required:
 *         - username
 *         - password
 *       properties:
 *         username:
 *           type: string
 *           description: Username
 *           example: johndoe
 *         password:
 *           type: string
 *           minLength: 6
 *           example: password123!
 * 
 *     AuthResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: Login successful
 *         token:
 *           type: string
 *           example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *         user:
 *           $ref: '#/components/schemas/User'
 * 
 *     # ==================== Game Schemas ====================
 *     GameType:
 *       type: object
 *       properties:
 *         game_type:
 *           type: string
 *           example: chess
 *         display_name:
 *           type: string
 *           example: Chess
 *         description:
 *           type: string
 *           example: Classic chess game
 *         is_enabled:
 *           type: boolean
 *           example: true
 * 
 *     GameState:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         user_id:
 *           type: integer
 *           example: 1
 *         game_type:
 *           type: string
 *           example: gomoku
 *         board_size:
 *           type: string
 *           example: 10x10
 *         state_data:
 *           type: object
 *           description: Game-specific state data
 *         is_completed:
 *           type: boolean
 *           example: false
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 * 
 *     SaveGameRequest:
 *       type: object
 *       required:
 *         - game_type
 *         - state_data
 *       properties:
 *         game_type:
 *           type: string
 *           example: gomoku
 *         state_data:
 *           type: object
 *           description: Game-specific state data (JSON)
 *           example: { "board": [[]], "currentPlayer": "X" }
 *         board_size:
 *           type: string
 *           example: 10x10
 *         is_completed:
 *           type: boolean
 *           example: false
 * 
 *     SavedGameItem:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         game_type:
 *           type: string
 *           example: gomoku
 *         board_size:
 *           type: string
 *           example: 10x10
 *         is_completed:
 *           type: boolean
 *           example: false
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 * 
 *     # ==================== Achievement Schemas ====================
 *     Achievement:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         user_id:
 *           type: integer
 *           example: 1
 *         achievement_type:
 *           type: string
 *           example: first_win
 *         game_type:
 *           type: string
 *           nullable: true
 *           example: gomoku
 *         earned_at:
 *           type: string
 *           format: date-time
 * 
 *     UserAchievement:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         achievement_type:
 *           type: string
 *           example: first_win
 *         game_type:
 *           type: string
 *           nullable: true
 *           example: gomoku
 *         earned_at:
 *           type: string
 *           format: date-time
 * 
 *     CheckAchievementRequest:
 *       type: object
 *       required:
 *         - game_type
 *         - game_data
 *       properties:
 *         game_type:
 *           type: string
 *           example: gomoku
 *         game_data:
 *           type: object
 *           description: Game completion data
 *           properties:
 *             won:
 *               type: boolean
 *               example: true
 *             time_elapsed:
 *               type: integer
 *               example: 45
 * 
 *     # ==================== Score Schemas ====================
 *     Score:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         user_id:
 *           type: integer
 *           example: 1
 *         game_type:
 *           type: string
 *           example: gomoku
 *         score:
 *           type: integer
 *           example: 8500
 *         time_elapsed:
 *           type: integer
 *           description: Time in seconds
 *           example: 120
 *         moves_count:
 *           type: integer
 *           example: 42
 *         created_at:
 *           type: string
 *           format: date-time
 * 
 *     LeaderboardEntry:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         user_id:
 *           type: integer
 *           example: 5
 *         username:
 *           type: string
 *           example: topplayer
 *         display_name:
 *           type: string
 *           example: Top Player
 *         avatar_url:
 *           type: string
 *           nullable: true
 *           example: https://example.com/avatar.jpg
 *         score:
 *           type: integer
 *           example: 9999
 *         time_elapsed:
 *           type: integer
 *           example: 90
 *         moves_count:
 *           type: integer
 *           example: 35
 *         created_at:
 *           type: string
 *           format: date-time
 * 
 *     SubmitScoreRequest:
 *       type: object
 *       required:
 *         - game_type
 *         - score
 *       properties:
 *         game_type:
 *           type: string
 *           example: gomoku
 *         score:
 *           type: integer
 *           example: 8500
 *         time_elapsed:
 *           type: integer
 *           description: Time in seconds
 *           example: 120
 *         moves_count:
 *           type: integer
 *           example: 42
 * 
 *     SubmitScoreResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: Score submitted successfully
 *         id:
 *           type: integer
 *           example: 123
 * 
 *     # ==================== Message Schemas ====================
 *     Message:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         sender_id:
 *           type: integer
 *           example: 5
 *         receiver_id:
 *           type: integer
 *           example: 1
 *         content:
 *           type: string
 *           example: Hey, want to play a game?
 *         is_read:
 *           type: boolean
 *           example: false
 *         created_at:
 *           type: string
 *           format: date-time
 * 
 *     MessageWithUsername:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         sender_id:
 *           type: integer
 *           example: 5
 *         sender:
 *           type: object
 *           properties:
 *             id:
 *               type: integer
 *               example: 5
 *             username:
 *               type: string
 *               example: janedoe
 *             display_name:
 *               type: string
 *               example: Jane Doe
 *             avatar_url:
 *               type: string
 *               nullable: true
 *         content:
 *           type: string
 *           example: Hey, want to play a game?
 *         is_read:
 *           type: boolean
 *           example: false
 *         created_at:
 *           type: string
 *           format: date-time
 * 
 *     SendMessageRequest:
 *       type: object
 *       required:
 *         - receiver_id
 *         - content
 *       properties:
 *         receiver_id:
 *           type: integer
 *           description: ID of the recipient user
 *           example: 5
 *         content:
 *           type: string
 *           description: Message content
 *           example: Hey, want to play a game?
 * 
 *     # ==================== Friend Schemas ====================
 *     Friendship:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         user_id:
 *           type: integer
 *           example: 1
 *         friend_id:
 *           type: integer
 *           example: 5
 *         status:
 *           type: string
 *           enum: [pending, accepted, blocked]
 *           example: accepted
 *         friend:
 *           type: object
 *           properties:
 *             id:
 *               type: integer
 *               example: 5
 *             username:
 *               type: string
 *               example: janedoe
 *             display_name:
 *               type: string
 *               example: Jane Doe
 *             avatar_url:
 *               type: string
 *               nullable: true
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 * 
 *     FriendRequest:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 2
 *         user_id:
 *           type: integer
 *           example: 7
 *         friend_id:
 *           type: integer
 *           example: 1
 *         status:
 *           type: string
 *           enum: [pending, accepted, blocked]
 *           example: pending
 *         requester:
 *           type: object
 *           properties:
 *             id:
 *               type: integer
 *               example: 7
 *             username:
 *               type: string
 *               example: bobsmith
 *             display_name:
 *               type: string
 *               example: Bob Smith
 *             avatar_url:
 *               type: string
 *               nullable: true
 *         created_at:
 *           type: string
 *           format: date-time
 * 
 *     SendFriendRequestPayload:
 *       type: object
 *       required:
 *         - friend_id
 *       properties:
 *         friend_id:
 *           type: integer
 *           description: ID of the user to send friend request to
 *           example: 7
 * 
 *     # ==================== Admin Schemas ====================
 *     SystemStats:
 *       type: object
 *       properties:
 *         totalUsers:
 *           type: integer
 *           example: 1500
 *         activeUsers:
 *           type: integer
 *           example: 1200
 *         totalGames:
 *           type: integer
 *           example: 5000
 *         totalMessages:
 *           type: integer
 *           example: 25000
 *         totalAchievements:
 *           type: integer
 *           example: 3000
 * 
 *     Setting:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         key:
 *           type: string
 *           example: game_gomoku_enabled
 *         value:
 *           description: JSONB value
 *           oneOf:
 *             - type: boolean
 *             - type: string
 *             - type: number
 *             - type: object
 *           example: true
 *         updated_at:
 *           type: string
 *           format: date-time
 * 
 *     UpdateSettingRequest:
 *       type: object
 *       required:
 *         - key
 *         - value
 *       properties:
 *         key:
 *           type: string
 *           example: game_gomoku_enabled
 *         value:
 *           description: Setting value (can be any type)
 *           oneOf:
 *             - type: boolean
 *             - type: string
 *             - type: number
 *             - type: object
 *           example: true
 * 
 *     ToggleGameRequest:
 *       type: object
 *       required:
 *         - is_enabled
 *       properties:
 *         is_enabled:
 *           type: boolean
 *           example: true
 * 
 *     # ==================== Common Schemas ====================
 *     Error:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           example: An error occurred
 * 
 *     Success:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: Operation completed successfully
 * 
 *     SuccessWithId:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: Resource created successfully
 *         id:
 *           type: integer
 *           example: 123
 * 
 *     Pagination:
 *       type: object
 *       description: Standard pagination metadata. Use this schema with allOf to create paginated responses.
 *       properties:
 *         total:
 *           type: integer
 *           description: Total number of items
 *           example: 100
 *         page:
 *           type: integer
 *           description: Current page number (1-indexed)
 *           example: 1
 *         totalPages:
 *           type: integer
 *           description: Total number of pages
 *           example: 10
 *         limit:
 *           type: integer
 *           description: Number of items per page
 *           example: 10
 * 
 *     # ==================== Phase 5 & 6 Schemas ====================
 *     FavoriteGame:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         name:
 *           type: string
 *           example: "Connect 5"
 *         type:
 *           type: string
 *           example: "connect5"
 *         category:
 *           type: string
 *           example: "Strategy"
 *         icon_url:
 *           type: string
 *           nullable: true
 *           example: "/icons/connect5.png"
 *         added_at:
 *           type: string
 *           format: date-time
 * 
 *     CurrentGame:
 *       type: object
 *       properties:
 *         game_name:
 *           type: string
 *           example: "Chess"
 *         game_type:
 *           type: string
 *           example: "chess"
 *         last_played:
 *           type: string
 *           format: date-time
 *         total_score:
 *           type: integer
 *           example: 1500
 * 
 *     AchievementDisplay:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 10
 *         user_id:
 *           type: integer
 *           example: 20
 *         achievement_type:
 *           type: string
 *           example: "first_win"
 *         game_type:
 *           type: string
 *           nullable: true
 *           example: "chess"
 *         earned_at:
 *           type: string
 *           format: date-time
 *         is_hidden:
 *           type: boolean
 *           example: false
 * 
 *   securitySchemes:
 *     BearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *       description: JWT token obtained from login or registration
 */

export default {};
