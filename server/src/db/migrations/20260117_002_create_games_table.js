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

    // Insert default games based on existing game_types in scores table
    await knex.raw(`
        INSERT INTO games (name, type, category, is_active)
        VALUES 
            ('Connect 5', 'connect5', 'Strategy', true),
            ('Tic Tac Toe', 'tictactoe', 'Strategy', true),
            ('Snake', 'snake', 'Action', true),
            ('Chess', 'chess', 'Strategy', true),
            ('Go', 'go', 'Strategy', true),
            ('Checkers', 'checkers', 'Strategy', true)
        ON CONFLICT (name) DO NOTHING;
    `);
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
    await knex.schema.dropTableIfExists('games');
}
