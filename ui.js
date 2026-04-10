const chalk = require('chalk');
const Table = require('cli-table3');
const figlet = require('figlet');

function printBanner() {
  console.log(chalk.cyan(figlet.textSync('CallSphere', { horizontalLayout: 'default' })));
  console.log(chalk.gray('CLI — Manage agents and calls from the terminal\n'));
}

function printSuccess(message) {
  console.log(chalk.green(`✔ ${message}`));
}

function printInfo(message) {
  console.log(chalk.cyan(`ℹ ${message}`));
}

function printWarning(message) {
  console.log(chalk.yellow(`⚠ ${message}`));
}

function printError(message) {
  console.log(chalk.red(`✖ ${message}`));
}

function renderAgentsTable(agents) {
  const table = new Table({
    head: ['ID', 'Name', 'Role', 'Team', 'Status', 'Calls', 'CSAT'],
    wordWrap: true,
    colWidths: [26, 20, 20, 16, 14, 10, 10]
  });

  agents.forEach((agent) => {
    table.push([
      agent._id || '-',
      agent.name || '-',
      agent.role || '-',
      agent.team || '-',
      agent.availability || (agent.online ? 'available' : 'offline'),
      agent.callsHandled ?? 0,
      agent.satisfaction != null ? `${agent.satisfaction}%` : '-'
    ]);
  });

  console.log(table.toString());
}

function renderStatsTable(stats) {
  const table = new Table({
    head: ['Metric', 'Value'],
    colWidths: [25, 20]
  });

  Object.entries(stats).forEach(([key, value]) => {
    table.push([key, String(value)]);
  });

  console.log(table.toString());
}

module.exports = {
  printBanner,
  printSuccess,
  printInfo,
  printWarning,
  printError,
  renderAgentsTable,
  renderStatsTable
};
