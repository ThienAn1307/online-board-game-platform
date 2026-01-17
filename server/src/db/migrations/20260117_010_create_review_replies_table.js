/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
    await knex.schema.createTable('review_replies', (table) => {
        table.increments('id').primary();
        table.integer('review_id').unsigned().notNullable();
        table.integer('user_id').unsigned().notNullable();
        table.text('content').notNullable(); // Reply content
        table.timestamps(true, true);

        // Foreign keys
        table.foreign('review_id').references('id').inTable('game_reviews').onDelete('CASCADE');
        table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
    });

    // Create index for faster lookup of replies by review
    await knex.schema.raw(
        'CREATE INDEX idx_review_replies_review_id ON review_replies(review_id)'
    );
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
    await knex.schema.dropTableIfExists('review_replies');
}
