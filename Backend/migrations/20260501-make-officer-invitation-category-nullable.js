'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('Officer_Invitations', 'category', {
      type: Sequelize.STRING(120),
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('Officer_Invitations', 'category', {
      type: Sequelize.STRING(120),
      allowNull: false,
    });
  },
};
