'use strict';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('OTP_Verifications', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      email_or_phone: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },
      otp_code: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      expires_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      is_verified: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      is_consumed: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });

    // await queryInterface.addIndex('OTP_Verifications', ['email_or_phone']); // Commented to prevent duplicate index error
    // await queryInterface.addIndex('OTP_Verifications', ['expires_at']); // Commented to prevent duplicate index error
    // await queryInterface.addIndex('OTP_Verifications', ['is_verified', 'is_consumed']); // Commented to prevent duplicate index error
  },

  async down(queryInterface) {
    await queryInterface.dropTable('OTP_Verifications');
  },
};
