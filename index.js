#!/usr/bin/env node
const { Command } = require('commander');
const inquirer = require('inquirer');
const ora = require('ora');
const config = require('./config');
const { createApi, normalizeError } = require('./api');
const {
  printBanner,
  printSuccess,
  printInfo,
  printWarning,
  printError,
  renderAgentsTable,
  renderStatsTable
} = require('./ui');

const program = new Command();

program
  .name('callsphere')
  .description('CallSphere CLI — Manage agents and calls from the terminal')
  .version('1.0.0');

program
  .command('init')
  .description('Setup awal konfigurasi CallSphere CLI')
  .action(async () => {
    printBanner();

    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'apiUrl',
        message: 'Masukkan base URL backend CallSphere:',
        default: config.get('apiUrl') || 'http://localhost:5000'
      }
    ]);

    config.set('apiUrl', answers.apiUrl);
    printSuccess(`API URL disimpan: ${answers.apiUrl}`);
  });

program
  .command('config:set <key> <value>')
  .description('Simpan konfigurasi CLI')
  .action((key, value) => {
    config.set(key, value);
    printSuccess(`Config ${key} diperbarui menjadi: ${value}`);
  });

program
  .command('config:show')
  .description('Lihat konfigurasi CLI')
  .action(() => {
    printInfo(`apiUrl: ${config.get('apiUrl')}`);
    printInfo(`timeout: ${config.get('timeout')}`);
  });

program
  .command('agents:list')
  .description('Tampilkan semua agent')
  .option('-s, --search <name>', 'Cari agent by name')
  .option('-a, --availability <status>', 'Filter availability')
  .option('-t, --team <team>', 'Filter team')
  .action(async (options) => {
    const spinner = ora('Mengambil data agents...').start();

    try {
      const api = createApi();
      const params = {};
      if (options.search) params.search = options.search;
      if (options.availability) params.availability = options.availability;
      if (options.team) params.team = options.team;

      const { data } = await api.get('/api/agents', { params });
      spinner.succeed(`Berhasil mengambil ${data.length} agent`);

      if (!data.length) {
        printWarning('Tidak ada data agent.');
        return;
      }

      renderAgentsTable(data);
    } catch (error) {
      spinner.fail('Gagal mengambil data agents');
      printError(normalizeError(error));
    }
  });

program
  .command('agents:stats')
  .description('Tampilkan statistik overview agent')
  .action(async () => {
    const spinner = ora('Mengambil statistik...').start();

    try {
      const api = createApi();
      const { data } = await api.get('/api/agents/stats/overview');
      spinner.succeed('Statistik berhasil diambil');
      renderStatsTable(data);
    } catch (error) {
      spinner.fail('Gagal mengambil statistik');
      printError(normalizeError(error));
    }
  });

program
  .command('agents:add')
  .description('Tambah agent baru secara interaktif')
  .action(async () => {
    printBanner();

    const answers = await inquirer.prompt([
      { type: 'input', name: 'name', message: 'Nama agent:' },
      { type: 'input', name: 'role', message: 'Role:', default: 'Support Agent' },
      { type: 'input', name: 'team', message: 'Team:', default: 'Core Ops' },
      {
        type: 'list',
        name: 'availability',
        message: 'Availability:',
        choices: ['available', 'busy', 'offline'],
        default: 'offline'
      },
      { type: 'number', name: 'callsHandled', message: 'Calls handled:', default: 0 },
      { type: 'number', name: 'avgHandleTime', message: 'Average handle time (minutes):', default: 0 },
      { type: 'number', name: 'satisfaction', message: 'Satisfaction (%):', default: 92 },
      { type: 'number', name: 'queueLoad', message: 'Queue load:', default: 0 },
      { type: 'input', name: 'region', message: 'Region:', default: 'APAC' },
      { type: 'input', name: 'shift', message: 'Shift:', default: 'Day Shift' }
    ]);

    const payload = {
      ...answers,
      online: answers.availability === 'available' || answers.availability === 'busy'
    };

    const spinner = ora('Menyimpan agent...').start();

    try {
      const api = createApi();
      const { data } = await api.post('/api/agents', payload);
      spinner.succeed('Agent berhasil dibuat');
      printSuccess(`Agent ID: ${data._id}`);
    } catch (error) {
      spinner.fail('Gagal membuat agent');
      printError(normalizeError(error));
    }
  });

program
  .command('agent:status <agentId> <status>')
  .description('Ubah status agent: available | busy | offline')
  .action(async (agentId, status) => {
    const allowed = ['available', 'busy', 'offline'];
    if (!allowed.includes(status)) {
      printError(`Status harus salah satu dari: ${allowed.join(', ')}`);
      return;
    }

    const spinner = ora('Mengubah status agent...').start();

    try {
      const api = createApi();
      const { data } = await api.patch(`/api/agents/${agentId}/status`, {
        availability: status
      });
      spinner.succeed('Status agent diperbarui');
      printSuccess(`${data.name}: ${data.availability}`);
    } catch (error) {
      spinner.fail('Gagal mengubah status');
      printError(normalizeError(error));
    }
  });

program
  .command('agent:calls <agentId> <increment>')
  .description('Tambah handled calls untuk agent')
  .action(async (agentId, increment) => {
    const spinner = ora('Menambah handled calls...').start();

    try {
      const api = createApi();
      const { data } = await api.patch(`/api/agents/${agentId}/calls`, {
        increment: Number(increment)
      });
      spinner.succeed('Calls handled diperbarui');
      printSuccess(`${data.name}: ${data.callsHandled} calls handled`);
    } catch (error) {
      spinner.fail('Gagal menambah calls');
      printError(normalizeError(error));
    }
  });

program
  .command('agent:delete <agentId>')
  .description('Hapus agent')
  .action(async (agentId) => {
    const answers = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'confirm',
        message: `Yakin ingin menghapus agent ${agentId}?`,
        default: false
      }
    ]);

    if (!answers.confirm) {
      printInfo('Aksi dibatalkan.');
      return;
    }

    const spinner = ora('Menghapus agent...').start();

    try {
      const api = createApi();
      await api.delete(`/api/agents/${agentId}`);
      spinner.succeed('Agent berhasil dihapus');
    } catch (error) {
      spinner.fail('Gagal menghapus agent');
      printError(normalizeError(error));
    }
  });

program
  .command('doctor')
  .description('Cek koneksi ke backend CallSphere')
  .action(async () => {
    const spinner = ora('Memeriksa koneksi backend...').start();

    try {
      const api = createApi();
      const { data } = await api.get('/api/health');
      spinner.succeed('Backend terhubung');
      renderStatsTable({
        apiUrl: config.get('apiUrl'),
        ok: data.ok,
        message: data.message
      });
    } catch (error) {
      spinner.fail('Backend tidak terhubung');
      printError(normalizeError(error));
    }
  });

if (!process.argv.slice(2).length) {
  printBanner();
  program.outputHelp();
} else {
  program.parse(process.argv);
}
