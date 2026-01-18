/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
    await knex.schema.createTable('games', (table) => {
        table.increments('id').primary();
        table.string('name', 100).notNullable().unique(); // 'Chess', 'Go', 'Checkers', etc.
        table.string('type', 50).notNullable(); // 'connect5', 'tictactoe', 'snake', etc.
        table.string('category', 50); // 'Strategy', 'Puzzle', 'Action', etc.
        table.text('description');
        table.string('icon_url', 500);
        table.boolean('is_active').defaultTo(true);
        table.timestamps(true, true);
    });

    // Create index for faster lookups
    await knex.schema.raw(
        'CREATE INDEX idx_games_type ON games(type)'
    );
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
    await knex.schema.dropTableIfExists('games');
}
