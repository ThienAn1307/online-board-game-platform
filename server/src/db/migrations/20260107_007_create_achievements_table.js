/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
    await knex.schema.createTable("achievements", (table) => {
        table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
        table.uuid("user_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
        table.string("achievement_type", 50).notNullable(); // 'first_win', 'speed_demon', 'master', etc.
        table.string("game_type", 50); // Which game this achievement is for
        table.timestamp("earned_at").defaultTo(knex.fn.now());

        // Prevent duplicate achievements
        table.unique(["user_id", "achievement_type", "game_type"]);
    });

    // Create index for user lookups
    await knex.schema.raw(
        'CREATE INDEX idx_achievements_user_id ON achievements(user_id)'
    );
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
    await knex.schema.dropTableIfExists("achievements");
}
