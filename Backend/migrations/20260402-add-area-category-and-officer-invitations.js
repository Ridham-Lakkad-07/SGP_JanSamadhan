'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const userTable = await queryInterface.describeTable('Users');
    if (!userTable.area) {
      await queryInterface.addColumn('Users', 'area', {
        type: Sequelize.STRING(120),
        allowNull: true,
      });
    }

    if (!userTable.category) {
      await queryInterface.addColumn('Users', 'category', {
        type: Sequelize.STRING(120),
        allowNull: true,
      });
    }

    const complaintTable = await queryInterface.describeTable('Complaint');
    if (!complaintTable.area) {
      await queryInterface.addColumn('Complaint', 'area', {
        type: Sequelize.STRING(120),
        allowNull: true,
      });

      await queryInterface.sequelize.query("UPDATE `Complaint` SET `area` = 'General' WHERE `area` IS NULL");

      await queryInterface.changeColumn('Complaint', 'area', {
        type: Sequelize.STRING(120),
        allowNull: false,
      });
    }

    await queryInterface.createTable('Officer_Invitations', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      officer_name: {
        type: Sequelize.STRING(120),
        allowNull: false,
      },
      email: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },
      field: {
        type: Sequelize.STRING(120),
        allowNull: false,
      },
      area: {
        type: Sequelize.STRING(120),
        allowNull: false,
      },
      category: {
        type: Sequelize.STRING(120),
        allowNull: false,
      },
      token_hash: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      expires_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      is_consumed: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      consumed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      created_by_admin_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    }).catch(() => {});

    await queryInterface.addIndex('Officer_Invitations', ['email']).catch(() => {});
    await queryInterface.addIndex('Officer_Invitations', ['expires_at']).catch(() => {});
    await queryInterface.addIndex('Officer_Invitations', ['is_consumed']).catch(() => {});
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('Officer_Invitations', ['is_consumed']).catch(() => {});
    await queryInterface.removeIndex('Officer_Invitations', ['expires_at']).catch(() => {});
    await queryInterface.removeIndex('Officer_Invitations', ['email']).catch(() => {});
    await queryInterface.dropTable('Officer_Invitations').catch(() => {});

    await queryInterface.removeColumn('Complaint', 'area').catch(() => {});
    await queryInterface.removeColumn('Users', 'category').catch(() => {});
    await queryInterface.removeColumn('Users', 'area').catch(() => {});
  },
};
