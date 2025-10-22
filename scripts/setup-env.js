#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function setupEnvironment() {
  const rootDir = path.join(__dirname, '..');
  const envExamplePath = path.join(rootDir, 'src/config/env.example');
  const envPath = path.join(rootDir, '.env');
  const envLocalPath = path.join(rootDir, '.env.local');

  try {
    // Check if .env already exists
    if (fs.existsSync(envPath)) {
      log('⚠️  File .env already exists!', 'yellow');
      const readline = require('readline');
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
      });

      rl.question('Do you want to overwrite it? (y/N): ', (answer) => {
        if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
          createEnvFile();
        } else {
          log('❌ Setup cancelled.', 'red');
        }
        rl.close();
      });
    } else {
      createEnvFile();
    }

    function createEnvFile() {
      // Read example file
      if (!fs.existsSync(envExamplePath)) {
        log('❌ Example file not found!', 'red');
        process.exit(1);
      }

      const envContent = fs.readFileSync(envExamplePath, 'utf8');
      
      // Create .env file
      fs.writeFileSync(envPath, envContent);
      log('✅ Created .env file', 'green');
      
      // Create .env.local file
      fs.writeFileSync(envLocalPath, envContent);
      log('✅ Created .env.local file', 'green');
      
      log('\n🎉 Environment setup completed!', 'bold');
      log('📝 Please review and update the values in .env file', 'yellow');
      log('🚀 Run "npm run dev" to start the development server', 'green');
    }

  } catch (error) {
    log(`❌ Error setting up environment: ${error.message}`, 'red');
    process.exit(1);
  }
}

// Run setup
setupEnvironment();
