/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
    await knex.schema.createTable('verification_tokens', (table) => {
        table.increments('id').primary();
        table.integer('user_id').unsigned().notNullable();
        table.string('token', 255).notNullable().unique();
        table.string('type', 50).notNullable(); // 'email_verification', 'password_reset', etc.
        table.timestamp('expires_at').notNullable();
        table.boolean('is_used').defaultTo(false);
        table.timestamps(true, true);

        // Foreign key
        table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
    });

    // Index for faster lookups
    await knex.schema.raw(
        'CREATE INDEX idx_verification_tokens_token ON verification_tokens(token)'
    );
    await knex.schema.raw(
        'CREATE INDEX idx_verification_tokens_user_id ON verification_tokens(user_id)'
    );
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
    await knex.schema.dropTableIfExists('verification_tokens');
}
