'use strict';

const NAMES = ['טיולים', 'שיעורים'];

/** @type {import('sequelize-cli').Seed} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    // name is unique, so re-running the seed skips types that already exist.
    await queryInterface.bulkInsert(
      'events_type',
      NAMES.map((name) => ({ name, created_at: now, updated_at: now })),
      { ignoreDuplicates: true },
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('events_type', { name: { [Sequelize.Op.in]: NAMES } });
  },
};
