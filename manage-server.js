const { exec } = require('child_process');
const { promisify } = require('util');
const execPromise = promisify(exec);

const command = process.argv[2];
const PORT = process.env.PORT || 4000;

async function findProcessOnPort(port) {
  try {
    const { stdout } = await execPromise(`netstat -ano | findstr :${port}`);
    const lines = stdout.trim().split('\n');
    const pids = new Set();
    
    lines.forEach(line => {
      const match = line.match(/LISTENING\s+(\d+)/);
      if (match) {
        pids.add(match[1]);
      }
    });
    
    return Array.from(pids);
  } catch (err) {
    return [];
  }
}

async function killProcess(pid) {
  try {
    await execPromise(`taskkill /F /PID ${pid}`);
    return true;
  } catch (err) {
    return false;
  }
}

async function stopServer() {
  console.log(`\n🛑 Stopping server on port ${PORT}...\n`);
  
  const pids = await findProcessOnPort(PORT);
  
  if (pids.length === 0) {
    console.log('✅ No server running on port', PORT);
    return;
  }
  
  for (const pid of pids) {
    console.log(`Killing process ${pid}...`);
    const success = await killProcess(pid);
    if (success) {
      console.log(`✅ Process ${pid} terminated`);
    } else {
      console.log(`❌ Failed to terminate process ${pid}`);
    }
  }
  
  console.log('\n✅ Server stopped!\n');
}

async function startServer() {
  console.log('\n🚀 Starting server...\n');
  
  // Check if port is already in use
  const pids = await findProcessOnPort(PORT);
  if (pids.length > 0) {
    console.log(`⚠️  Port ${PORT} is already in use by process(es): ${pids.join(', ')}`);
    console.log('Run "npm run server:stop" first, or use "npm run server:restart"\n');
    return;
  }
  
  // Start server in background
  const { spawn } = require('child_process');
  const child = spawn('node', ['server.js'], {
    detached: true,
    stdio: 'ignore',
    cwd: __dirname
  });
  
  child.unref();
  
  console.log('✅ Server started in background!');
  console.log(`🔗 Backend URL: http://localhost:${PORT}`);
  console.log(`🔗 API URL: http://localhost:${PORT}/api\n`);
  console.log('To stop the server, run: npm run server:stop\n');
}

async function restartServer() {
  console.log('\n🔄 Restarting server...\n');
  await stopServer();
  setTimeout(async () => {
    await startServer();
  }, 2000);
}

async function statusServer() {
  console.log(`\n📊 Checking server status on port ${PORT}...\n`);
  
  const pids = await findProcessOnPort(PORT);
  
  if (pids.length === 0) {
    console.log('❌ Server is NOT running');
    console.log('\nTo start: npm run server:start\n');
  } else {
    console.log('✅ Server is RUNNING');
    console.log(`Process ID(s): ${pids.join(', ')}`);
    console.log(`\n🔗 Backend URL: http://localhost:${PORT}`);
    console.log(`🔗 API URL: http://localhost:${PORT}/api\n`);
  }
}

async function main() {
  switch (command) {
    case 'start':
      await startServer();
      break;
    case 'stop':
      await stopServer();
      break;
    case 'restart':
      await restartServer();
      break;
    case 'status':
      await statusServer();
      break;
    default:
      console.log('\n📖 Server Management Commands:\n');
      console.log('  npm run server:start    - Start server in background');
      console.log('  npm run server:stop     - Stop server');
      console.log('  npm run server:restart  - Restart server');
      console.log('  npm run server:status   - Check server status\n');
      console.log('Or use:\n');
      console.log('  npm start              - Start server (foreground)');
      console.log('  npm run dev            - Start in dev mode (with auto-reload)\n');
  }
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});

