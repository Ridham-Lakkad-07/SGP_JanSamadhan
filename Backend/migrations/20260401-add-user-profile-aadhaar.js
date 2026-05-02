'use strict';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Users', 'aadhaar_number', {
      type: Sequelize.STRING(12),
      allowNull: true,
      unique: true,
    });

    await queryInterface.addColumn('Users', 'profile_image', {
      type: Sequelize.STRING(255),
      allowNull: true,
    });

    await queryInterface.addIndex('Users', ['aadhaar_number']);
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('Users', ['aadhaar_number']);
    await queryInterface.removeColumn('Users', 'profile_image');
    await queryInterface.removeColumn('Users', 'aadhaar_number');
  },
};