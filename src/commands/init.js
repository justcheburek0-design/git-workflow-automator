const chalk = require('chalk');
const git = require('../core/git');
const config = require('../core/config');
const formatters = require('../utils/formatters');
const prompts = require('../utils/prompts');

/**
 * Init command handler
 */
async function initCommand(options) {
  try {
    // Check if in git repository
    const isRepo = await git.isRepo();
    if (!isRepo) {
      console.error(formatters.error('Not a git repository'));
      console.log(chalk.gray('Run "git init" first to initialize a git repository'));
      process.exit(1);
    }

    console.log(formatters.header('Initialize Git Workflow Automator'));

    // Check if config already exists
    try {
      await config.load();
      const hasConfig = config.config !== config.getDefaults();
      
      if (hasConfig && !options.force) {
        console.log(formatters.warning('Configuration already exists'));
        const overwrite = await prompts.confirmAction(
          'Overwrite existing configuration?',
          false
        );
        
        if (!overwrite) {
          console.log(formatters.info('Initialization cancelled'));
          process.exit(0);
        }
      }
    } catch (error) {
      // No config exists, proceed
    }

    // Create config file
    console.log(formatters.info('Creating configuration file...'));
    const configPath = await config.init(options.force);

    console.log(formatters.success(`Configuration created at ${configPath}`));
    console.log(chalk.gray('\nYou can customize the configuration by editing .gwarc.json'));

    // Show next steps
    console.log(formatters.subheader('Next Steps:'));
    console.log(chalk.white('1. Review and customize .gwarc.json'));
    console.log(chalk.white('2. Run "gwa commit" to create your first smart commit'));
    console.log(chalk.white('3. Run "gwa branch --create" to create a new branch'));
    console.log(chalk.white('4. Run "gwa changelog" to generate changelog'));
    console.log(chalk.gray('\nRun "gwa --help" for more commands'));

  } catch (error) {
    console.error(formatters.error(`Initialization failed: ${error.message}`));
    process.exit(1);
  }
}

module.exports = initCommand;
