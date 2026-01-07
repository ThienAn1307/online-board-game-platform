/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
    await knex.schema.createTable("system_settings", (table) => {
        table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
        table.string("key", 100).notNullable().unique();
        table.jsonb("value").notNullable();
        table.timestamp("updated_at").defaultTo(knex.fn.now());
    });

    // Insert default settings
    await knex("system_settings").insert([
        { key: "game_connect5_enabled", value: JSON.stringify(true) },
        { key: "game_connect4_enabled", value: JSON.stringify(true) },
        { key: "game_tictactoe_enabled", value: JSON.stringify(true) },
        { key: "game_snake_enabled", value: JSON.stringify(true) },
        { key: "game_match3_enabled", value: JSON.stringify(true) },
        { key: "game_memory_enabled", value: JSON.stringify(true) },
        { key: "default_board_size", value: JSON.stringify({ width: 10, height: 10 }) },
    ]);
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
    await knex.schema.dropTableIfExists("system_settings");
}
