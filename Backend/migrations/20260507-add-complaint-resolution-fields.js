'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('Complaint', 'resolutionNote', {
      type: Sequelize.TEXT,
      allowNull: true,
    });

    await queryInterface.addColumn('Complaint', 'resolutionImageUrl', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn('Complaint', 'resolutionImageUrl');
    await queryInterface.removeColumn('Complaint', 'resolutionNote');
  },
};
