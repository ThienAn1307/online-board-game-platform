class BaseRepository {
    constructor(knex, tableName) {
        this.knex = knex;
        this.tableName = tableName;
    }

    // Get all records
    find(where = {}) {
        return this.knex(this.tableName)
            .where(where)
            .select();
    }

    // Get by ID
    findById(id) {
        return this.knex(this.tableName)
            .where('id', id)
            .first();
    }

    // Create new record
    create(data) {
        return this.knex(this.tableName)
            .insert(data)
            .returning('*');
    }

    // Update by ID
    update(id, data) {
        return this.knex(this.tableName)
            .where('id', id)
            .update(data);
    }

    // Delete by ID
    delete(id) {
        return this.knex(this.tableName)
            .where('id', id)
            .del();
    }
}

export default BaseRepository;
