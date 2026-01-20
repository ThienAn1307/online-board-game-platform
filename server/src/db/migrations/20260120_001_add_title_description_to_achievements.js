/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
    await knex.schema.table('achievements', (table) => {
        table.string('title', 100);
        table.text('description');
        table.string('rarity', 20).defaultTo('common'); // common, rare, epic, legendary
    });

    // Update existing achievements with default values based on achievement_type
    const achievements = await knex('achievements').select('*');

    for (const ach of achievements) {
        let title = '';
        let description = '';
        let rarity = 'common';

        // Generate title and description based on achievement_type
        switch (ach.achievement_type) {
            case 'first_win':
                title = 'First Victory';
                description = `Won your first game of ${ach.game_type || 'the game'}!`;
                rarity = 'common';
                break;
            case 'speed_demon':
                title = 'Speed Demon';
                description = `Completed ${ach.game_type || 'the game'} in record time!`;
                rarity = 'rare';
                break;
            case 'master':
                title = 'Master Player';
                description = `Achieved mastery in ${ach.game_type || 'the game'}!`;
                rarity = 'epic';
                break;
            case 'perfectionist':
                title = 'Perfectionist';
                description = `Completed ${ach.game_type || 'the game'} with a perfect score!`;
                rarity = 'epic';
                break;
            case 'champion':
                title = 'Champion';
                description = `Became the champion in ${ach.game_type || 'the game'}!`;
                rarity = 'legendary';
                break;
            case 'streak_5':
                title = '5 Win Streak';
                description = `Won 5 consecutive games in ${ach.game_type || 'the game'}!`;
                rarity = 'rare';
                break;
            case 'streak_10':
                title = '10 Win Streak';
                description = `Won 10 consecutive games in ${ach.game_type || 'the game'}!`;
                rarity = 'epic';
                break;
            case 'high_score':
                title = 'High Scorer';
                description = `Achieved a high score in ${ach.game_type || 'the game'}!`;
                rarity = 'rare';
                break;
            case 'games_played_10':
                title = 'Getting Started';
                description = `Played 10 games of ${ach.game_type || 'the game'}!`;
                rarity = 'common';
                break;
            case 'games_played_50':
                title = 'Dedicated Player';
                description = `Played 50 games of ${ach.game_type || 'the game'}!`;
                rarity = 'rare';
                break;
            case 'games_played_100':
                title = 'Veteran';
                description = `Played 100 games of ${ach.game_type || 'the game'}!`;
                rarity = 'epic';
                break;
            default:
                title = ach.achievement_type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
                description = `Unlocked achievement: ${title}`;
                rarity = 'common';
        }

        await knex('achievements')
            .where('id', ach.id)
            .update({ title, description, rarity });
    }
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
    await knex.schema.table('achievements', (table) => {
        table.dropColumn('title');
        table.dropColumn('description');
        table.dropColumn('rarity');
    });
}
