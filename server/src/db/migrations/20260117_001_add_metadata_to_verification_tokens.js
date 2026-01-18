/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
    await knex.schema.alterTable('verification_tokens', (table) => {
        table.text('metadata').nullable(); // JSON string for additional data
    });
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
    await knex.schema.alterTable('verification_tokens', (table) => {
        table.dropColumn('metadata');
    });
}
