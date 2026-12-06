'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // The member who added the event from their private zone. Null for events added in the admin.
    await queryInterface.addColumn('events', 'created_by_user_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
    await queryInterface.addIndex('events', ['created_by_user_id']);
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('events', 'created_by_user_id');
  },
};
