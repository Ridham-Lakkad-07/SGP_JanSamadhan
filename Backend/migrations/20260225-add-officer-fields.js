export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn('Users', 'field', {
    type: Sequelize.STRING(100),
    allowNull: true,
  });
  await queryInterface.addColumn('Complaint', 'assignedOfficerId', {
    type: Sequelize.INTEGER,
    allowNull: true,
  });
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.removeColumn('Users', 'field');
  await queryInterface.removeColumn('Complaint', 'assignedOfficerId');
}
