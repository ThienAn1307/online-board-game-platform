/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
    await knex.schema.createTable('user_favorite_games', (table) => {
        table.increments('id').primary();
        table.integer('user_id').unsigned().notNullable();
        table.integer('game_id').unsigned().notNullable();
        table.timestamp('added_at').defaultTo(knex.fn.now());

        // Foreign keys
        table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
        table.foreign('game_id').references('id').inTable('games').onDelete('CASCADE');

        // Unique constraint: user can only favorite a game once
        table.unique(['user_id', 'game_id']);
    });

    //Index for faster lookups
    await knex.schema.raw(
        'CREATE INDEX idx_user_favorite_games_user ON user_favorite_games(user_id)'
    );
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
    await knex.schema.dropTableIfExists('user_favorite_games');
}
