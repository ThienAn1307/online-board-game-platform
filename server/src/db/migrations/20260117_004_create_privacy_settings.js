/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
    // Drop existing table and ENUM type if they exist (handles failed previous migrations)
    await knex.raw('DROP TABLE IF EXISTS user_privacy_settings CASCADE');
    await knex.raw('DROP TYPE IF EXISTS privacy_level CASCADE');

    // Create ENUM type for privacy levels
    await knex.raw(`
        CREATE TYPE privacy_level AS ENUM ('public', 'friends', 'private');
    `);

    // Create privacy settings table
    await knex.schema.createTable('user_privacy_settings', (table) => {
        table.increments('id').primary();
        table.integer('user_id').unsigned().notNullable().unique();

        // Privacy columns using ENUM type
        table.specificType('email_privacy', 'privacy_level').defaultTo('private');
        table.specificType('phone_privacy', 'privacy_level').defaultTo('private');
        table.specificType('birth_date_privacy', 'privacy_level').defaultTo('private');
        table.specificType('location_privacy', 'privacy_level').defaultTo('public');
        table.specificType('bio_privacy', 'privacy_level').defaultTo('public');
        table.specificType('friends_list_privacy', 'privacy_level').defaultTo('friends');
        table.specificType('achievements_privacy', 'privacy_level').defaultTo('public');

        table.timestamps(true, true);

        // Foreign key
        table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
    });

    // Create trigger function to auto-create default privacy settings
    await knex.raw(`
        CREATE OR REPLACE FUNCTION create_default_privacy_settings_fn()
        RETURNS TRIGGER AS $$
        BEGIN
            INSERT INTO user_privacy_settings (user_id)
            VALUES (NEW.id);
            RETURN NEW;
        END;
        $$ LANGUAGE plpgsql;
    `);

    // Create trigger
    await knex.raw(`
        CREATE TRIGGER create_default_privacy_settings
        AFTER INSERT ON users
        FOR EACH ROW
        EXECUTE FUNCTION create_default_privacy_settings_fn();
    `);

    // Create default privacy settings for existing users
    await knex.raw(`
        INSERT INTO user_privacy_settings (user_id)
        SELECT id FROM users
        WHERE id NOT IN (SELECT user_id FROM user_privacy_settings);
    `);
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
    // Drop trigger
    await knex.raw('DROP TRIGGER IF EXISTS create_default_privacy_settings ON users');

    // Drop trigger function
    await knex.raw('DROP FUNCTION IF EXISTS create_default_privacy_settings_fn()');

    // Drop table
    await knex.schema.dropTableIfExists('user_privacy_settings');

    // Drop ENUM type
    await knex.raw('DROP TYPE IF EXISTS privacy_level');
}
