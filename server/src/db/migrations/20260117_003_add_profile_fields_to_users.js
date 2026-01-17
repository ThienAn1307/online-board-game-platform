/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
    // Add new profile fields to users table
    await knex.schema.alterTable('users', (table) => {
        table.text('bio');
        table.string('location', 255);
        table.date('birth_date');
        table.string('phone', 20);
        table.integer('elo_rating').defaultTo(1200);
        table.integer('global_rank');
    });
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
    await knex.schema.alterTable('users', (table) => {
        table.dropColumn('bio');
        table.dropColumn('location');
        table.dropColumn('birth_date');
        table.dropColumn('phone');
        table.dropColumn('elo_rating');
        table.dropColumn('global_rank');
    });
}
