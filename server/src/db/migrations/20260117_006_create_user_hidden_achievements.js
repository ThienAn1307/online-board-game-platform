/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
    await knex.schema.createTable('user_hidden_achievements', (table) => {
        table.increments('id').primary();
        table.integer('user_id').unsigned().notNullable();
        table.integer('achievement_id').unsigned().notNullable();
        table.timestamp('hidden_at').defaultTo(knex.fn.now());

        // Foreign keys
        table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
        table.foreign('achievement_id').references('id').inTable('achievements').onDelete('CASCADE');

        // Unique constraint: each achievement can only be hidden once per user
        table.unique(['user_id', 'achievement_id']);
    });

    // Index for faster lookups
    await knex.schema.raw(
        'CREATE INDEX idx_user_hidden_achievements_user ON user_hidden_achievements(user_id)'
    );
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
    await knex.schema.dropTableIfExists('user_hidden_achievements');
}
