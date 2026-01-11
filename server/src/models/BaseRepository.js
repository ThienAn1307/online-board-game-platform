import knex from "../db/connection.js";

export class BaseRepository {
    constructor(tableName) {
        this.db = knex;
        this.tableName = tableName;
    }

    // Get all records with optional conditions and ordering
    async findAll(options = {}) {
        const { where = {}, limit, offset, orderBy } = options;
        let query = this.db(this.tableName).where(where);

        if (orderBy && Array.isArray(orderBy)) {
            orderBy.forEach(({ column, order = 'asc' }) => {
                query = query.orderBy(column, order);
            });
        }

        if (limit) query = query.limit(limit);
        if (offset) query = query.offset(offset);

        return await query;
    }

    // Get one record
    async findOne(where = {}) {
        return await this.db(this.tableName)
            .where(where)
            .first();
    }

    // Get by ID
    async findById(id) {
        return await this.db(this.tableName)
            .where('id', id)
            .first();
    }

    // Create new record
    async create(data) {
        const [result] = await this.db(this.tableName)
            .insert(data)
            .returning('*');
        return result;
    }

    // Update by ID
    async update(id, data) {
        const [result] = await this.db(this.tableName)
            .where('id', id)
            .update(data)
            .returning('*');
        return result;
    }

    // Delete by ID
    async delete(id) {
        return await this.db(this.tableName)
            .where('id', id)
            .del();
    }

    // Count records
    async count(where = {}) {
        const [{ count }] = await this.db(this.tableName)
            .where(where)
            .count('* as count');
        return parseInt(count);
    }
}

export default BaseRepository;
