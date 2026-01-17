/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
    // Create view for user's current games (games played in last 30 days)
    // Note: scores table uses game_type (string) not game_id
    await knex.raw(`
        CREATE VIEW user_current_games AS
        SELECT 
            s.user_id,
            g.id as game_id,
            g.name as game_name,
            MAX(s.created_at) as last_played,
            COUNT(*) as play_count_30d
        FROM scores s
        INNER JOIN games g ON s.game_type = g.type
        WHERE s.created_at >= NOW() - INTERVAL '30 days'
        GROUP BY s.user_id, g.id, g.name
        ORDER BY last_played DESC;
    `);
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
    await knex.raw('DROP VIEW IF EXISTS user_current_games');
}
