'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Notices wait for an admin's approval. Existing rows get the default, 'pending'.
    await queryInterface.addColumn('notifications', 'status', {
      type: Sequelize.ENUM('pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'pending',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('notifications', 'status');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_notifications_status";');
  },
};
