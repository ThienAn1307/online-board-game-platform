/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
    await knex.schema.createTable("friendships", (table) => {
        table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
        table.uuid("user_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
        table.uuid("friend_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
        table.enum("status", ["pending", "accepted", "blocked"]).defaultTo("pending");
        table.timestamps(true, true);

        // Prevent duplicate friendships
        table.unique(["user_id", "friend_id"]);
    });

    // Create indexes
    await knex.schema.raw(
        'CREATE INDEX idx_friendships_user_id ON friendships(user_id)'
    );
    await knex.schema.raw(
        'CREATE INDEX idx_friendships_friend_id ON friendships(friend_id)'
    );
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
    await knex.schema.dropTableIfExists("friendships");
}
