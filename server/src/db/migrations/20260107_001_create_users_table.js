/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
    await knex.schema.createTable("users", (table) => {
        table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
        table.string("email", 255).notNullable().unique();
        table.string("username", 100).notNullable().unique();
        table.string("password_hash", 255).notNullable();
        table.string("display_name", 255);
        table.string("avatar_url", 500);
        table.boolean("is_admin").defaultTo(false);
        table.boolean("is_active").defaultTo(true);
        table.timestamps(true, true);
    });

    // Create index for faster lookups
    await knex.schema.raw(
        'CREATE INDEX idx_users_email ON users(email)'
    );
    await knex.schema.raw(
        'CREATE INDEX idx_users_username ON users(username)'
    );
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
    await knex.schema.dropTableIfExists("users");
}
