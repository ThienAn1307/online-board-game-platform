/**
 * Date helpers for time-based filtering
 */

/**
 * Get date range based on period
 * @param {string} period - 'week', 'month', 'year', 'all'
 * @returns {Object} { startDate, endDate }
 */
export function getDateRange(period) {
    const now = new Date();
    let startDate = null;
    const endDate = now;

    switch (period) {
        case 'week':
            startDate = new Date(now);
            startDate.setDate(now.getDate() - 7);
            break;

        case 'month':
            startDate = new Date(now);
            startDate.setMonth(now.getMonth() - 1);
            break;

        case 'year':
            startDate = new Date(now);
            startDate.setFullYear(now.getFullYear() - 1);
            break;

        case 'all':
        default:
            startDate = null; // No start date means all time
            break;
    }

    return { startDate, endDate };
}

/**
 * Apply date filter to Knex query builder
 * @param {Object} query - Knex query builder
 * @param {string} dateColumn - Column name to filter on
 * @param {Date|null} startDate - Start date (null for no filter)
 * @param {Date|null} endDate - End date (null for no filter)
 * @returns {Object} Modified query builder
 */
export function applyDateFilter(query, dateColumn, startDate, endDate) {
    if (startDate) {
        query.where(dateColumn, '>=', startDate);
    }
    if (endDate) {
        query.where(dateColumn, '<=', endDate);
    }
    return query;
}

/**
 * Validate period parameter
 * @param {string} period - Period to validate
 * @returns {boolean} True if valid
 */
export function isValidPeriod(period) {
    return ['week', 'month', 'year', 'all'].includes(period);
}

/**
 * Get period label in Vietnamese
 * @param {string} period
 * @returns {string}
 */
export function getPeriodLabel(period) {
    const labels = {
        week: 'Tuần này',
        month: 'Tháng này',
        year: 'Năm này',
        all: 'Tất cả thời gian'
    };
    return labels[period] || labels.all;
}
