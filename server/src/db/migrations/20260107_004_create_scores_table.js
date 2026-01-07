/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
    await knex.schema.createTable("scores", (table) => {
        table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
        table.uuid("user_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
        table.string("game_type", 50).notNullable(); // 'connect5', 'tictactoe', 'snake', etc.
        table.integer("score").notNullable().defaultTo(0);
        table.integer("time_elapsed").defaultTo(0); // in seconds
        table.integer("moves_count").defaultTo(0);
        table.string("difficulty", 20).defaultTo("medium"); // 'easy', 'medium', 'hard'
        table.timestamp("created_at").defaultTo(knex.fn.now());
    });

    // Create indexes for leaderboard queries
    await knex.schema.raw(
        'CREATE INDEX idx_scores_user_id ON scores(user_id)'
    );
    await knex.schema.raw(
        'CREATE INDEX idx_scores_game_type ON scores(game_type)'
    );
    await knex.schema.raw(
        'CREATE INDEX idx_scores_leaderboard ON scores(game_type, score DESC, created_at DESC)'
    );
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
    await knex.schema.dropTableIfExists("scores");
}
