/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
    await knex.schema.createTable('game_reviews', (table) => {
        table.increments('id').primary();
        table.integer('game_id').unsigned().notNullable();
        table.integer('user_id').unsigned().notNullable();
        table.integer('rating').notNullable(); // 1-5 stars
        table.string('title', 200); // Optional review title
        table.text('comment').notNullable(); // Review content
        table.integer('playtime_hours').unsigned(); // Hours played when reviewing
        table.boolean('is_recommended').defaultTo(true); // Recommend or not
        table.timestamps(true, true);

        // Foreign keys
        table.foreign('game_id').references('id').inTable('games').onDelete('CASCADE');
        table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');

        // Unique constraint: one review per user per game
        table.unique(['game_id', 'user_id']);
    });

    // Create indexes for better query performance
    await knex.schema.raw(
        'CREATE INDEX idx_game_reviews_game_id ON game_reviews(game_id)'
    );
    await knex.schema.raw(
        'CREATE INDEX idx_game_reviews_user_id ON game_reviews(user_id)'
    );
    await knex.schema.raw(
        'CREATE INDEX idx_game_reviews_rating ON game_reviews(rating)'
    );
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
    await knex.schema.dropTableIfExists('game_reviews');
}
