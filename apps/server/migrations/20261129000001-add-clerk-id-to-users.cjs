'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Links a row to its Clerk account. Nullable: users created in the admin have none until they sign in.
    await queryInterface.addColumn('users', 'clerk_id', {
      type: Sequelize.STRING(64),
      allowNull: true,
      unique: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('users', 'clerk_id');
  },
};
