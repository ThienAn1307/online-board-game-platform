/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
    await knex.schema.createTable("messages", (table) => {
        table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
        table.uuid("sender_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
        table.uuid("receiver_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
        table.text("content").notNullable();
        table.boolean("is_read").defaultTo(false);
        table.timestamp("created_at").defaultTo(knex.fn.now());
    });

    // Create indexes for faster queries
    await knex.schema.raw(
        'CREATE INDEX idx_messages_sender_id ON messages(sender_id)'
    );
    await knex.schema.raw(
        'CREATE INDEX idx_messages_receiver_id ON messages(receiver_id)'
    );
    await knex.schema.raw(
        'CREATE INDEX idx_messages_created_at ON messages(created_at DESC)'
    );
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
    await knex.schema.dropTableIfExists("messages");
}
