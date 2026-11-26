'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('events', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      title: { type: Sequelize.STRING(200), allowNull: false },
      subtitle: { type: Sequelize.STRING(300), allowNull: true },
      type_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'events_type', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      date_start: { type: Sequelize.DATE, allowNull: false },
      date_end: { type: Sequelize.DATE, allowNull: true },
      comments: { type: Sequelize.TEXT, allowNull: true },
      location: { type: Sequelize.STRING(300), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    // Postgres doesn't index foreign keys automatically; events are also listed by date.
    await queryInterface.addIndex('events', ['type_id']);
    await queryInterface.addIndex('events', ['date_start']);
    await queryInterface.sequelize.query(
      'ALTER TABLE events ADD CONSTRAINT events_date_end_after_start CHECK (date_end IS NULL OR date_end >= date_start);',
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('events');
  },
};
