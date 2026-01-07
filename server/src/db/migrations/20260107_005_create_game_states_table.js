/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
    await knex.schema.createTable("game_states", (table) => {
        table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
        table.uuid("user_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
        table.string("game_type", 50).notNullable();
        table.string("board_size", 20).defaultTo("10x10"); // e.g., '10x10', '15x15'
        table.jsonb("state_data").notNullable(); // Complete game state as JSON
        table.boolean("is_completed").defaultTo(false);
        table.timestamps(true, true);

        // Each user can have one active save per game type
        table.unique(["user_id", "game_type"]);
    });

    // Create index for user lookups
    await knex.schema.raw(
        'CREATE INDEX idx_game_states_user_id ON game_states(user_id)'
    );
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
    await knex.schema.dropTableIfExists("game_states");
}
