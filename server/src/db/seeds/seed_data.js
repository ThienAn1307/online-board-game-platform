import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load env file
const envPath = resolve(__dirname, '../../../.env');
dotenv.config({ path: envPath });

import knex from "../connection.js";
import { hashPassword } from "../../utils/password.js";

const GAME_TYPES = ["gomoku5", "gomoku4", "gomoku3", "snake", "memory", "match3", "drawing"];
const DIFFICULTIES = ["easy", "medium", "hard"]; // Not used in scores anymore, kept for backward compatibility

// Fake user data
const USERNAMES = [
    "admin",
    "player1",
    "gamer_pro",
    "chess_master",
    "gomoku_king",
    "strategy_fan",
    "board_game_lover",
    "game_ninja",
    "puzzle_solver",
    "brain_teaser",
    "logic_master",
    "think_tank",
    "mind_player",
    "smart_gamer",
    "tactical_genius",
    "move_maker",
    "game_wizard",
    "board_champion",
    "strategic_mind",
    "winning_streak",
];

const DISPLAY_NAMES = [
    "Admin",
    "Player One",
    "Pro Gamer",
    "Chess Master",
    "Gomoku King",
    "Strategy Fan",
    "Board Game Lover",
    "Game Ninja",
    "Puzzle Solver",
    "Brain Teaser",
    "Logic Master",
    "Think Tank",
    "Mind Player",
    "Smart Gamer",
    "Tactical Genius",
    "Move Maker",
    "Game Wizard",
    "Board Champion",
    "Strategic Mind",
    "Winning Streak",
];

const LOCATIONS = [
    "Ho Chi Minh City, Vietnam",
    "Hanoi, Vietnam",
    "Da Nang, Vietnam",
    "Tokyo, Japan",
    "Seoul, South Korea",
    "Singapore",
    "Bangkok, Thailand",
    "New York, USA",
    "London, UK",
    "Paris, France"
];

const BIOS = [
    "Passionate board game enthusiast. Love strategy games!",
    "Chess player for 10+ years. Always up for a challenge.",
    "Gomoku master. Let's play!",
    "Strategy game lover. Gaming since 2010.",
    "Board game collector and player.",
    "Professional gamer and streamer.",
    "Puzzle solver extraordinaire.",
    "Logic game fanatic.",
    "Competitive player looking for worthy opponents.",
    "Casual gamer enjoying strategy and tactics."
];

/**
 * Generate random integer between min and max (inclusive)
 */
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generate random element from array
 */
function randomElement(array) {
    return array[Math.floor(Math.random() * array.length)];
}

/**
 * Generate random date between start and end
 */
function randomDate(start, end) {
    return new Date(
        start.getTime() + Math.random() * (end.getTime() - start.getTime())
    );
}

/**
 * Seed games
 */
async function seedGames() {
    console.log("Seeding games...");

    const games = [
        { name: 'Gomoku 5', type: 'gomoku5', category: 'Strategy', is_active: true },
        { name: 'Gomoku 4', type: 'gomoku4', category: 'Strategy', is_active: true },
        { name: 'Gomoku 3', type: 'gomoku3', category: 'Strategy', is_active: true },
        { name: 'Snake', type: 'snake', category: 'Action', is_active: true },
        { name: 'Memory', type: 'memory', category: 'Puzzle', is_active: true },
        { name: 'Match 3', type: 'match3', category: 'Puzzle', is_active: true },
        { name: 'Drawing', type: 'drawing', category: 'Creative', is_active: true },
    ];

    await knex("games").insert(games);
    console.log(`Created ${games.length} games`);
}

/**
 * Seed users with profile data
 */
async function seedUsers() {
    console.log("Seeding users...");

    const users = [];
    const passwordHash = await hashPassword("password123!");

    for (let i = 0; i < 20; i++) {
        const birthYear = 1985 + randomInt(0, 20); // Ages 19-39
        users.push({
            username: USERNAMES[i],
            email: `${USERNAMES[i]}@example.com`,
            password_hash: passwordHash,
            display_name: DISPLAY_NAMES[i],
            avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${USERNAMES[i]}`,
            is_admin: i === 0,
            is_active: i < 18, // 2 inactive for testing

            // Profile fields
            bio: i < 10 ? BIOS[i % BIOS.length] : null,
            location: i < 15 ? randomElement(LOCATIONS) : null,
            phone: i < 5 ? `+84${randomInt(900000000, 999999999)}` : null,
            birth_date: i < 12 ? new Date(birthYear, randomInt(0, 11), randomInt(1, 28)) : null,
            elo_rating: 1200 + randomInt(-200, 300),
            global_rank: null,

            verified_at: i < 15 ? new Date() : null,
            created_at: randomDate(new Date(2025, 0, 1), new Date()),
            updated_at: new Date(),
        });
    }

    await knex("users").insert(users);
    console.log(`Created ${users.length} users with profile data`);
}

/**
 * Seed friendships
 */
async function seedFriendships(userIds) {
    console.log("Seeding friendships...");

    const friendships = [];

    for (let i = 1; i < userIds.length; i++) {
        const friendCount = randomInt(2, 5);
        const addedFriends = new Set();

        for (let j = 0; j < friendCount; j++) {
            let friendId;
            do {
                friendId = userIds[randomInt(1, userIds.length - 1)];
            } while (friendId === userIds[i] || addedFriends.has(friendId));

            addedFriends.add(friendId);

            friendships.push({
                user_id: userIds[i],
                friend_id: friendId,
                status: "accepted",
                created_at: randomDate(new Date(2025, 0, 1), new Date()),
                updated_at: new Date(),
            });
        }
    }

    await knex("friendships").insert(friendships);
    console.log(`Created ${friendships.length} friendships`);
}

/**
 * Seed scores (match history)
 */
async function seedScores(userIds) {
    console.log("Seeding scores...");

    const scores = [];
    const now = new Date();
    const threeMonthsAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

    for (let i = 0; i < 100; i++) {
        const userId = randomElement(userIds.slice(1));
        const gameType = randomElement(GAME_TYPES);

        let baseScore, timeElapsed, movesCount;

        // Vary scores based on game type
        if (gameType.startsWith('gomoku')) {
            baseScore = randomInt(100, 500);
            timeElapsed = randomInt(300, 1800);
            movesCount = randomInt(20, 100);
        } else if (gameType === 'snake') {
            baseScore = randomInt(50, 300);
            timeElapsed = randomInt(60, 600);
            movesCount = randomInt(10, 200);
        } else if (gameType === 'memory') {
            baseScore = randomInt(80, 400);
            timeElapsed = randomInt(120, 900);
            movesCount = randomInt(8, 50);
        } else if (gameType === 'match3') {
            baseScore = randomInt(100, 600);
            timeElapsed = randomInt(180, 1200);
            movesCount = randomInt(15, 80);
        } else if (gameType === 'drawing') {
            baseScore = randomInt(50, 200);
            timeElapsed = randomInt(300, 3600);
            movesCount = 0; // Drawing doesn't have moves
        } else {
            baseScore = randomInt(100, 300);
            timeElapsed = randomInt(300, 900);
            movesCount = randomInt(20, 80);
        }

        scores.push({
            user_id: userId,
            game_type: gameType,
            score: baseScore,
            time_elapsed: timeElapsed,
            moves_count: movesCount,
            created_at: randomDate(threeMonthsAgo, now),
        });
    }

    scores.sort((a, b) => a.created_at - b.created_at);

    await knex("scores").insert(scores);
    console.log(`Created ${scores.length} score records`);
}

/**
 * Seed messages
 */
async function seedMessages(userIds) {
    console.log("Seeding messages...");

    const messages = [];
    const messageTemplates = [
        "Good game!",
        "Want to play again?",
        "Nice move!",
        "That was close!",
        "Let's play another round",
        "Great strategy!",
        "You're getting better",
        "Rematch?",
        "Well played",
        "That was fun!",
    ];

    for (let i = 0; i < 30; i++) {
        let senderId, receiverId;
        do {
            senderId = randomElement(userIds.slice(1));
            receiverId = randomElement(userIds.slice(1));
        } while (senderId === receiverId);

        messages.push({
            sender_id: senderId,
            receiver_id: receiverId,
            content: randomElement(messageTemplates),
            is_read: Math.random() > 0.5,
            created_at: randomDate(new Date(2025, 0, 1), new Date()),
        });
    }

    await knex("messages").insert(messages);
    console.log(`Created ${messages.length} messages`);
}

/**
 * Seed favorite games
 */
async function seedFavoriteGames(userIds) {
    console.log("Seeding favorite games...");

    const favoriteGames = [];
    const gameIds = (await knex("games").select("id")).map(g => g.id);

    for (let i = 1; i < userIds.length && i < 15; i++) {
        const favoriteCount = randomInt(1, 3);
        const selectedGames = new Set();

        for (let j = 0; j < favoriteCount; j++) {
            let gameId;
            do {
                gameId = randomElement(gameIds);
            } while (selectedGames.has(gameId));

            selectedGames.add(gameId);

            favoriteGames.push({
                user_id: userIds[i],
                game_id: gameId,
                added_at: randomDate(new Date(2025, 0, 1), new Date()),
            });
        }
    }

    if (favoriteGames.length > 0) {
        await knex("user_favorite_games").insert(favoriteGames);
        console.log(`Created ${favoriteGames.length} favorite game records`);
    }
}

/**
 * Seed achievements and hidden achievements
 */
async function seedAchievements(userIds) {
    console.log("Seeding achievements...");

    const achievementConfigs = [
        { type: 'first_win', title: 'First Victory', description: 'Won your first game!', rarity: 'common' },
        { type: 'speed_demon', title: 'Speed Demon', description: 'Completed a game in record time!', rarity: 'rare' },
        { type: 'marathon_player', title: 'Marathon Player', description: 'Played for an extended session!', rarity: 'rare' },
        { type: 'perfect_game', title: 'Perfectionist', description: 'Achieved a perfect score!', rarity: 'epic' },
        { type: 'social_butterfly', title: 'Social Butterfly', description: 'Played with many different friends!', rarity: 'rare' },
        { type: 'noob_mistake', title: 'Learning Experience', description: 'Made a beginner mistake, but that\'s okay!', rarity: 'common' },
        { type: 'master', title: 'Master Player', description: 'Achieved mastery level!', rarity: 'epic' },
        { type: 'champion', title: 'Champion', description: 'Became the champion!', rarity: 'legendary' },
        { type: 'streak_5', title: '5 Win Streak', description: 'Won 5 consecutive games!', rarity: 'rare' },
        { type: 'high_score', title: 'High Scorer', description: 'Achieved an impressive high score!', rarity: 'rare' },
        { type: 'games_played_10', title: 'Getting Started', description: 'Played 10 games!', rarity: 'common' },
        { type: 'games_played_50', title: 'Dedicated Player', description: 'Played 50 games!', rarity: 'rare' },
    ];

    const userAchievements = [];

    for (let i = 1; i < userIds.length && i < 15; i++) {
        const achievementCount = randomInt(2, 6);
        const earnedAchievements = new Set();

        for (let j = 0; j < achievementCount; j++) {
            let achConfig;
            do {
                achConfig = randomElement(achievementConfigs);
            } while (earnedAchievements.has(achConfig.type));

            earnedAchievements.add(achConfig.type);

            const gameType = randomElement(GAME_TYPES);
            userAchievements.push({
                user_id: userIds[i],
                achievement_type: achConfig.type,
                title: achConfig.title,
                description: achConfig.description.replace('a game', gameType).replace('game!', `${gameType}!`),
                rarity: achConfig.rarity,
                game_type: gameType,
                earned_at: randomDate(new Date(2025, 0, 1), new Date()),
            });
        }
    }

    if (userAchievements.length > 0) {
        await knex("achievements").insert(userAchievements);
        console.log(`Created ${userAchievements.length} user achievements`);
    }

    // Hide embarrassing achievements
    const hiddenAchievements = [];
    const noobAchs = await knex("achievements")
        .where("achievement_type", "noob_mistake")
        .select("id", "user_id")
        .limit(3);

    for (const ach of noobAchs) {
        hiddenAchievements.push({
            user_id: ach.user_id,
            achievement_id: ach.id,
            hidden_at: new Date(),
        });
    }

    if (hiddenAchievements.length > 0) {
        await knex("user_hidden_achievements").insert(hiddenAchievements);
        console.log(`Created ${hiddenAchievements.length} hidden achievements`);
    }
}

/**
 * Update privacy settings (they are auto-created by trigger)
 */
async function seedPrivacySettings(userIds) {
    console.log("Updating privacy settings...");

    const privacyLevels = ['public', 'friends', 'private'];

    // Update existing privacy settings with varied preferences
    for (const userId of userIds) {
        // Varied privacy preferences for different users
        const isPrivate = Math.random() > 0.7; // 30% are privacy-conscious

        await knex("user_privacy_settings")
            .where("user_id", userId)
            .update({
                email_privacy: isPrivate ? 'private' : randomElement(['private', 'friends']),
                phone_privacy: isPrivate ? 'private' : randomElement(['private', 'friends']),
                birth_date_privacy: isPrivate ? 'private' : randomElement(['private', 'friends', 'public']),
                location_privacy: isPrivate ? 'friends' : randomElement(['public', 'friends']),
                bio_privacy: randomElement(['public', 'friends']),
                friends_list_privacy: isPrivate ? 'private' : randomElement(['public', 'friends']),
                achievements_privacy: isPrivate ? 'friends' : 'public',
                updated_at: new Date(),
            });
    }

    console.log(`Updated ${userIds.length} privacy settings`);
}

/**
 * Seed game states (saved games)
 */
async function seedGameStates(userIds) {
    console.log("Seeding game states...");

    const gameStates = [];

    // Sample game states for different game types
    for (let i = 1; i < userIds.length && i < 10; i++) {
        const gameType = randomElement(['gomoku5', 'gomoku4', 'snake', 'memory', 'match3']);
        let stateData;

        if (gameType.startsWith('gomoku')) {
            const size = gameType === 'gomoku5' ? 15 : 10;
            stateData = {
                board: Array(size).fill(null).map(() => Array(size).fill(0)),
                currentPlayer: randomInt(1, 2),
                moveHistory: [],
                lastMove: null,
                score: { player1: randomInt(0, 5), player2: randomInt(0, 5) },
            };
            // Add some random moves
            const moves = randomInt(5, 15);
            for (let m = 0; m < moves; m++) {
                const row = randomInt(0, size - 1);
                const col = randomInt(0, size - 1);
                if (stateData.board[row][col] === 0) {
                    stateData.board[row][col] = (m % 2) + 1;
                    stateData.moveHistory.push({ row, col, player: (m % 2) + 1 });
                }
            }
        } else if (gameType === 'snake') {
            stateData = {
                snake: [[5, 5], [5, 4], [5, 3]],
                food: { x: randomInt(0, 9), y: randomInt(0, 9) },
                direction: randomElement(['UP', 'DOWN', 'LEFT', 'RIGHT']),
                score: randomInt(0, 50),
                speed: randomInt(100, 300),
            };
        } else if (gameType === 'memory') {
            const cardCount = 16;
            stateData = {
                cards: Array(cardCount).fill(null).map((_, idx) => ({
                    id: idx,
                    value: Math.floor(idx / 2),
                    isFlipped: false,
                    isMatched: randomInt(0, 10) > 7,
                })),
                moves: randomInt(5, 20),
                matchedPairs: randomInt(0, 4),
            };
        } else if (gameType === 'match3') {
            stateData = {
                board: Array(8).fill(null).map(() =>
                    Array(8).fill(null).map(() => randomInt(1, 6))
                ),
                score: randomInt(0, 500),
                moves: randomInt(0, 30),
                level: randomInt(1, 5),
            };
        }

        gameStates.push({
            user_id: userIds[i],
            game_type: gameType,
            board_size: gameType.startsWith('gomoku') ? '15x15' : '10x10',
            state_data: JSON.stringify(stateData),
            is_completed: false,
            created_at: randomDate(new Date(2025, 0, 1), new Date()),
            updated_at: new Date(),
        });
    }

    if (gameStates.length > 0) {
        await knex("game_states").insert(gameStates);
        console.log(`Created ${gameStates.length} saved game states`);
    }
}

/**
 * Seed game reviews
 */
async function seedGameReviews(userIds, gameIds) {
    console.log("Seeding game reviews...");

    const reviews = [];

    const reviewTemplates = {
        5: {
            titles: [
                "Absolutely Amazing!",
                "Best Game Ever!",
                "Highly Addictive!",
                "Perfect Strategy Game",
                "Can't Stop Playing",
            ],
            comments: [
                "This game is absolutely fantastic! The gameplay is smooth and the strategy depth is incredible. I've been playing for hours and can't get enough.",
                "One of the best games I've played in a long time. The mechanics are well-balanced and every match feels rewarding. Highly recommended!",
                "Perfect implementation of the classic game. Great UI, smooth gameplay, and very addictive. Worth every minute!",
                "I love the strategic depth of this game. Every move matters and the challenge keeps me coming back for more.",
                "Excellent game with a clean interface. The difficulty progression is just right and it never gets boring.",
            ],
        },
        4: {
            titles: [
                "Really Good Game",
                "Great Fun!",
                "Solid Gameplay",
                "Enjoyable Experience",
                "Worth Your Time",
            ],
            comments: [
                "Really enjoying this game! The mechanics are solid and it's a great way to pass time. Would love to see more features added.",
                "Great game overall. Sometimes it can get a bit repetitive, but the core gameplay is very enjoyable.",
                "Good implementation with smooth controls. A few minor bugs here and there, but nothing game-breaking.",
                "Fun and challenging! The learning curve is reasonable and it's satisfying to improve over time.",
                "Solid game that delivers on its promise. Good graphics and responsive controls make it a pleasure to play.",
            ],
        },
        3: {
            titles: [
                "Decent Game",
                "It's Okay",
                "Average Experience",
                "Could Be Better",
                "Mixed Feelings",
            ],
            comments: [
                "The game is okay but nothing special. It works as advertised but lacks the polish of similar games.",
                "Decent time killer. Not the best in its category but serviceable if you're looking for something quick to play.",
                "Average gameplay with some good moments. Could use more variety and better progression system.",
                "It's fine for casual play. The mechanics work but there's room for improvement in the overall experience.",
                "Mixed feelings about this one. Good concept but execution could be better. Still playable though.",
            ],
        },
        2: {
            titles: [
                "Disappointing",
                "Needs Improvement",
                "Not Great",
                "Below Expectations",
                "Frustrating",
            ],
            comments: [
                "Not what I expected. The game has potential but there are too many issues that need to be fixed.",
                "Disappointing experience. Controls feel sluggish and the gameplay isn't as engaging as I'd hoped.",
                "Has some good ideas but the execution falls short. Needs significant improvements to be enjoyable.",
                "Too many bugs and the gameplay feels unbalanced. Hoping for updates to fix these issues.",
                "The concept is interesting but the implementation needs work. Would reconsider after some updates.",
            ],
        },
        1: {
            titles: [
                "Very Disappointing",
                "Not Recommended",
                "Waste of Time",
                "Broken",
                "Terrible Experience",
            ],
            comments: [
                "Completely broken. Constant crashes and bugs make it unplayable. Very disappointed.",
                "Would not recommend. The game is full of issues and isn't fun to play at all.",
                "Terrible experience. Nothing works as it should and it's extremely frustrating.",
                "Save your time and try something else. This game needs major fixes before it's worth playing.",
                "One of the worst implementations I've seen. Needs to go back to the drawing board.",
            ],
        },
    };

    // Create reviews for most active users
    for (let i = 1; i < userIds.length && i < 15; i++) {
        const reviewCount = randomInt(1, 3);
        const reviewedGames = new Set();

        for (let j = 0; j < reviewCount; j++) {
            let gameId;
            do {
                gameId = randomElement(gameIds);
            } while (reviewedGames.has(gameId));

            reviewedGames.add(gameId);

            const rating = randomInt(1, 5);
            const isRecommended = rating >= 3;
            const template = reviewTemplates[rating];

            reviews.push({
                game_id: gameId,
                user_id: userIds[i],
                rating: rating,
                title: randomElement(template.titles),
                comment: randomElement(template.comments),
                playtime_hours: randomInt(1, 100),
                is_recommended: isRecommended,
                created_at: randomDate(new Date(2025, 0, 1), new Date()),
                updated_at: new Date(),
            });
        }
    }

    if (reviews.length > 0) {
        await knex("game_reviews").insert(reviews);
        console.log(`Created ${reviews.length} game reviews`);
    }

    return reviews;
}

/**
 * Seed review replies
 */
async function seedReviewReplies(userIds) {
    console.log("Seeding review replies...");

    const reviews = await knex("game_reviews").select("id", "user_id", "rating");
    const replies = [];

    const replyTemplates = {
        positive: [
            "Thanks for the review! Glad you're enjoying the game!",
            "We're so happy to hear you love it! More updates coming soon!",
            "Thank you for your support! We appreciate players like you!",
            "Great to hear! Keep playing and let us know if you have suggestions!",
            "We're glad you're having fun! Thanks for the feedback!",
        ],
        neutral: [
            "Thanks for your feedback! We're working on improvements!",
            "We appreciate your input and we'll consider it for future updates!",
            "Thank you for playing! We're always looking to improve the experience!",
            "We hear you! Working on making it even better!",
            "Thanks for the honest review! Your feedback helps us improve!",
        ],
        negative: [
            "We're sorry to hear about your experience. We're working on fixes!",
            "Thank you for the feedback. Our team is addressing these issues!",
            "We apologize for the problems. An update is coming soon!",
            "Sorry you had trouble! We're committed to making it better!",
            "We take your concerns seriously and are working on improvements!",
        ],
        community: [
            "I had the same experience! Totally agree with you!",
            "Great review! You captured exactly how I feel about this game!",
            "Thanks for sharing! This helped me decide to try it!",
            "I disagree, but I respect your opinion. Different strokes!",
            "Interesting perspective! I had a different experience but valid points!",
        ],
    };

    // Admin replies to reviews
    const adminId = userIds[0];
    for (const review of reviews) {
        if (Math.random() > 0.6) { // 40% get admin reply
            let replyType;
            if (review.rating >= 4) {
                replyType = 'positive';
            } else if (review.rating === 3) {
                replyType = 'neutral';
            } else {
                replyType = 'negative';
            }

            replies.push({
                review_id: review.id,
                user_id: adminId,
                content: randomElement(replyTemplates[replyType]),
                created_at: randomDate(new Date(2025, 0, 1), new Date()),
                updated_at: new Date(),
            });
        }
    }

    // Community replies
    for (const review of reviews) {
        if (Math.random() > 0.7) { // 30% get community reply
            let replyUserId;
            do {
                replyUserId = randomElement(userIds.slice(1));
            } while (replyUserId === review.user_id);

            replies.push({
                review_id: review.id,
                user_id: replyUserId,
                content: randomElement(replyTemplates.community),
                created_at: randomDate(new Date(2025, 0, 1), new Date()),
                updated_at: new Date(),
            });
        }
    }

    if (replies.length > 0) {
        await knex("review_replies").insert(replies);
        console.log(`Created ${replies.length} review replies`);
    }
}

/**
 * Seed system settings
 */
async function seedSystemSettings() {
    console.log("Seeding system settings...");

    const settings = [
        { key: "game_gomoku5_enabled", value: JSON.stringify(true), updated_at: new Date() },
        { key: "game_gomoku4_enabled", value: JSON.stringify(true), updated_at: new Date() },
        { key: "game_gomoku3_enabled", value: JSON.stringify(true), updated_at: new Date() },
        { key: "game_snake_enabled", value: JSON.stringify(true), updated_at: new Date() },
        { key: "game_memory_enabled", value: JSON.stringify(true), updated_at: new Date() },
        { key: "game_match3_enabled", value: JSON.stringify(true), updated_at: new Date() },
        { key: "game_drawing_enabled", value: JSON.stringify(true), updated_at: new Date() },
        { key: "maintenance_mode", value: JSON.stringify(false), updated_at: new Date() },
    ];

    await knex("system_settings").insert(settings);
    console.log(`Created ${settings.length} system settings`);
}

/**
 * Main seed function
 */
export async function seed() {
    try {
        console.log("\nStarting database seeding...\n");

        // Clear existing data
        console.log("Clearing existing data...");
        await knex("review_replies").del();
        await knex("game_reviews").del();
        await knex("game_states").del();
        // Don't delete user_privacy_settings - they will be auto-created and updated
        await knex("user_hidden_achievements").del();
        await knex("achievements").del();
        await knex("user_favorite_games").del();
        await knex("messages").del();
        await knex("scores").del();
        await knex("friendships").del();
        await knex("system_settings").del();
        await knex("users").del(); // This will cascade delete privacy settings
        await knex("games").del();
        console.log("Cleared all existing data\n");

        // Seed data
        await seedGames();
        await seedUsers();
        const userIds = (await knex("users").select("id")).map((u) => u.id);
        const gameIds = (await knex("games").select("id")).map((g) => g.id);

        await seedPrivacySettings(userIds);
        await seedFriendships(userIds);
        await seedScores(userIds);
        await seedMessages(userIds);
        await seedFavoriteGames(userIds);
        await seedAchievements(userIds);
        await seedGameStates(userIds);
        await seedGameReviews(userIds, gameIds);
        await seedReviewReplies(userIds);
        await seedSystemSettings();

        console.log("\nDatabase seeded successfully!\n");
        process.exit(0);
    } catch (error) {
        console.error("Seeding failed:", error);
        process.exit(1);
    }
}

// Run seed if called directly
const isMainModule = import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` ||
    import.meta.url.endsWith('seed_data.js');

if (isMainModule) {
    seed();
}
