'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // location stays for a venue name, and for older events whose address is one line of text.
    await queryInterface.addColumn('events', 'city', { type: Sequelize.STRING(100), allowNull: true });
    // Includes the house number, e.g. 'הרצל 12'.
    await queryInterface.addColumn('events', 'street', { type: Sequelize.STRING(200), allowNull: true });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('events', 'street');
    await queryInterface.removeColumn('events', 'city');
  },
};
