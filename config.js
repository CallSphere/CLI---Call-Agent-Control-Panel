const Conf = require('conf');

const config = new Conf({
  projectName: 'callsphere-cli',
  configName: 'settings',
  defaults: {
    apiUrl: 'http://localhost:5000',
    timeout: 10000
  }
});

module.exports = config;
