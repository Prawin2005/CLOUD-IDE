require('dotenv').config();
const Docker = require('dockerode');
const fs = require('fs');
const path = require('path');
const os = require('os');

// For local development on Windows, Docker Desktop usually uses one of these pipes.
// Dockerode's default often works, but we can be explicit.
const docker = new Docker(process.platform === 'win32' 
  ? { socketPath: '//./pipe/docker_engine' } 
  : { socketPath: '/var/run/docker.sock' }
);

const LANGUAGE_CONFIGS = {
  python: { image: 'python:3.10-slim', cmd: ['sh', '-c', 'python3 script.py < input.txt'], fileName: 'script.py' },
  javascript: { image: 'node:18-slim', cmd: ['sh', '-c', 'node script.js < input.txt'], fileName: 'script.js' },
  typescript: { image: 'node:18-slim', cmd: ['sh', '-c', 'npx ts-node script.ts < input.txt'], fileName: 'script.ts' },
  cpp: { image: 'gcc:11', cmd: ['sh', '-c', 'g++ -O0 script.cpp -o script && ./script < input.txt'], fileName: 'script.cpp' },
  c: { image: 'gcc:11', cmd: ['sh', '-c', 'gcc -O0 script.c -o script && ./script < input.txt'], fileName: 'script.c' },
  java: { image: 'eclipse-temurin:17-jre-alpine', cmd: ['sh', '-c', 'javac Main.java && java Main < input.txt'], fileName: 'Main.java' },
  csharp: { image: 'mcr.microsoft.com/dotnet/sdk:7.0', cmd: ['sh', '-c', 'cp script.cs Program.cs && dotnet run < input.txt'], fileName: 'script.cs' },
  go: { image: 'golang:1.20-alpine', cmd: ['sh', '-c', 'go build -o script script.go && ./script < input.txt'], fileName: 'script.go' },
  rust: { image: 'rust:1.68-slim', cmd: ['sh', '-c', 'rustc script.rs -o script && ./script < input.txt'], fileName: 'script.rs' },
  php: { image: 'php:8.2-cli-alpine', cmd: ['sh', '-c', 'php script.php < input.txt'], fileName: 'script.php' }
};

async function ensureImage(imageName) {
  const images = await docker.listImages();
  const exists = images.some(img => img.RepoTags && img.RepoTags.includes(imageName));
  if (!exists) {
    console.log(`[DOCKER] Pulling image: ${imageName}...`);
    return new Promise((resolve, reject) => {
      docker.pull(imageName, (err, stream) => {
        if (err) return reject(err);
        docker.modem.followProgress(stream, (err, output) => {
          if (err) reject(err);
          else resolve(output);
        });
      });
    });
  }
}

async function createBatchContainer(language, code, stdin) {
  const config = LANGUAGE_CONFIGS[language];
  if (!config) throw new Error(`Unsupported language: ${language}`);

  await ensureImage(config.image);

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'aether-'));
  const absoluteTempDir = path.resolve(tempDir);
  const bindPath = process.platform === 'win32' 
      ? absoluteTempDir.replace(/\\/g, '/').replace(/^([A-Za-z]):/, '/$1')
      : absoluteTempDir;

  fs.writeFileSync(path.join(tempDir, config.fileName), code);
  fs.writeFileSync(path.join(tempDir, 'input.txt'), stdin || ''); 

  const containerOptions = {
    Image: config.image,
    Cmd: config.cmd,
    HostConfig: {
      Binds: [`${bindPath}:/app`],
      AutoRemove: false, // Set to false to ensure we can get logs
    },
    WorkingDir: '/app',
    Tty: false,
    OpenStdin: false,
  };

  console.log(`[DOCKER] Creating container for ${language}`);
  const container = await docker.createContainer(containerOptions);
  await container.start();
  
  return { container, tempDir };
}

module.exports = { createBatchContainer };

module.exports = { createBatchContainer };
