// Load environment variables FIRST before any other imports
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

const GAME_TYPES = ["gomoku", "chess", "tic-tac-toe", "checkers"];
const DIFFICULTIES = ["easy", "medium", "hard"];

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
 * Seed users
 */
async function seedUsers() {
    console.log("Seeding users...");

    const users = [];
    const passwordHash = await hashPassword("password123");

    for (let i = 0; i < 20; i++) {
        users.push({
            username: USERNAMES[i],
            email: `${USERNAMES[i]}@example.com`,
            password_hash: passwordHash,
            display_name: DISPLAY_NAMES[i],
            avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${USERNAMES[i]}`,
            is_admin: i === 0, // First user is admin
            is_active: true,
            created_at: randomDate(new Date(2025, 0, 1), new Date()),
            updated_at: new Date(),
        });
    }

    await knex("users").insert(users);
    console.log(`✓ Created ${users.length} users`);

    return users;
}

/**
 * Seed friendships
 */
async function seedFriendships(userIds) {
    console.log("Seeding friendships...");

    const friendships = [];

    // Create random friendships (skip admin at index 0)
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
    console.log(`✓ Created ${friendships.length} friendships`);
}

/**
 * Seed scores (match history)
 */
async function seedScores(userIds) {
    console.log("Seeding scores (match history)...");

    const scores = [];
    const now = new Date();
    const threeMonthsAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

    for (let i = 0; i < 50; i++) {
        const userId = randomElement(userIds.slice(1)); // Skip admin
        const gameType = randomElement(GAME_TYPES);
        const difficulty = randomElement(DIFFICULTIES);

        // Generate score based on difficulty
        let baseScore;
        let timeElapsed;
        let movesCount;

        switch (difficulty) {
            case "easy":
                baseScore = randomInt(50, 100);
                timeElapsed = randomInt(60, 300); // 1-5 minutes
                movesCount = randomInt(10, 30);
                break;
            case "medium":
                baseScore = randomInt(100, 200);
                timeElapsed = randomInt(300, 900); // 5-15 minutes
                movesCount = randomInt(30, 60);
                break;
            case "hard":
                baseScore = randomInt(200, 500);
                timeElapsed = randomInt(900, 1800); // 15-30 minutes
                movesCount = randomInt(60, 120);
                break;
        }

        scores.push({
            user_id: userId,
            game_type: gameType,
            score: baseScore,
            time_elapsed: timeElapsed,
            moves_count: movesCount,
            difficulty: difficulty,
            created_at: randomDate(threeMonthsAgo, now),
        });
    }

    // Sort by created_at to maintain chronological order
    scores.sort((a, b) => a.created_at - b.created_at);

    await knex("scores").insert(scores);
    console.log(`✓ Created ${scores.length} score records (match history)`);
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
    console.log(`✓ Created ${messages.length} messages`);
}

/**
 * Seed system settings
 */
async function seedSystemSettings() {
    console.log("Seeding system settings...");

    const settings = [
        {
            key: "game_gomoku_enabled",
            value: JSON.stringify(true),
            updated_at: new Date(),
        },
        {
            key: "game_chess_enabled",
            value: JSON.stringify(true),
            updated_at: new Date(),
        },
        {
            key: "game_tic-tac-toe_enabled",
            value: JSON.stringify(true),
            updated_at: new Date(),
        },
        {
            key: "game_checkers_enabled",
            value: JSON.stringify(false),
            updated_at: new Date(),
        },
        {
            key: "maintenance_mode",
            value: JSON.stringify(false),
            updated_at: new Date(),
        },
    ];

    await knex("system_settings").insert(settings);
    console.log(`✓ Created ${settings.length} system settings`);
}

/**
 * Main seed function
 */
export async function seed() {
    try {
        console.log("\n🌱 Starting database seeding...\n");

        // Clear existing data (in reverse order of foreign keys)
        console.log("Clearing existing data...");
        await knex("achievements").del();
        await knex("messages").del();
        await knex("scores").del();
        await knex("game_states").del();
        await knex("friendships").del();
        await knex("system_settings").del();
        await knex("users").del();
        console.log("✓ Cleared existing data\n");

        // Seed data
        await seedUsers();
        const userIds = (await knex("users").select("id")).map((u) => u.id);

        await seedFriendships(userIds);
        await seedScores(userIds);
        await seedMessages(userIds);
        await seedSystemSettings();

        console.log("\n✅ Database seeding completed successfully!");
        console.log("\nTest credentials:");
        console.log("  Admin: admin@example.com / password123");
        console.log("  User:  player1@example.com / password123");
        console.log("  (All users have password: password123)\n");

        process.exit(0);
    } catch (error) {
        console.error("❌ Seeding failed:", error);
        process.exit(1);
    }
}

// Run seed if called directly
const isMainModule = import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` ||
    import.meta.url.endsWith('seed_data.js');

if (isMainModule) {
    seed();
}
