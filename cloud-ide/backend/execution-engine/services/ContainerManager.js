const Docker = require('dockerode');
const docker = new Docker(process.platform === 'win32' 
  ? { socketPath: '//./pipe/docker_engine' } 
  : { socketPath: '/var/run/docker.sock' }
);

class ContainerManager {
  constructor() {
    this.containers = new Map();
    // User-specified 10 languages
    this.langs = {
      // Use full SDK images instead of slim/jre images to guarantee compilers exist
      python:     { image: 'python:3.10', ext: 'py',   run: 'python3 /tmp/script.py' },
      javascript: { image: 'node:18',     ext: 'js',   run: 'node /tmp/script.js' },
      java:       { image: 'eclipse-temurin:17-jdk', ext: 'java', run: 'javac /tmp/Main.java && java -cp /tmp Main' },
      typescript: { image: 'node:18',     ext: 'ts',   run: 'npx -y ts-node -O \'{"module": "commonjs"}\' /tmp/script.ts' },
      csharp:     { image: 'mcr.microsoft.com/dotnet/sdk:7.0', ext: 'cs', run: 'dotnet run --project /tmp/csharp_project' },
      cpp:        { image: 'gcc:11',           ext: 'cpp',  run: 'g++ /tmp/script.cpp -o /tmp/run && /tmp/run' },
      c:          { image: 'gcc:11',           ext: 'c',    run: 'gcc /tmp/script.c -o /tmp/run && /tmp/run' },
      go:         { image: 'golang:1.20', ext: 'go',   run: 'go run /tmp/script.go' },
      rust:       { image: 'rust:1.68',     ext: 'rs',   run: 'rustc /tmp/script.rs -o /tmp/run && /tmp/run' },
      swift:      { image: 'swift:5.8',          ext: 'swift', run: 'swift /tmp/script.swift' }
    };
  }

  async init() {
    for (const [lang, config] of Object.entries(this.langs)) {
      const containerName = `aether-run-${lang}`;
      console.log(`[MANAGER] Starting persistent container for ${lang} (name: ${containerName})...`);
      try {
        // Find if container already exists and remove it to avoid conflicts/leaks
        const oldContainer = docker.getContainer(containerName);
        try {
          await oldContainer.stop();
        } catch (e) {
          // Ignore
        }
        try {
          await oldContainer.remove();
        } catch (e) {
          // Ignore
        }

        const container = await docker.createContainer({
          name: containerName,
          Image: config.image,
          Cmd: ['tail', '-f', '/dev/null'],
          Tty: false,
          User: '1000:1000',
          HostConfig: { 
            AutoRemove: false,
            Memory: 512 * 1024 * 1024, // 512 MB
            NanoCPUs: 1000000000, // 1 CPU
            NetworkMode: 'none'
          }
        });
        await container.start();
        this.containers.set(lang, container);

        // Pre-create csharp project if csharp
        if (lang === 'csharp') {
          console.log(`[MANAGER] Pre-creating C# project for csharp...`);
          await this.exec(container, 'dotnet new console -o /tmp/csharp_project');
        }
      } catch (err) {
        console.error(`[MANAGER] Failed to start container for ${lang}:`, err);
      }
    }
  }

  async executeCode(language, code, stdin) {
    const container = this.containers.get(language);
    if (!container) throw new Error(`Container for ${language} not ready`);
    const config = this.langs[language];

    let codePath = `/tmp/script.${config.ext}`;
    if (language === 'java') {
      codePath = '/tmp/Main.java';
    } else if (language === 'csharp') {
      codePath = '/tmp/csharp_project/Program.cs';
    }

    // Write code and stdin using stdin stream to avoid shell escaping issues
    await this.execWithStdin(container, `cat > ${codePath}`, code);
    await this.execWithStdin(container, `cat > /tmp/input.txt`, stdin);

    // Run command
    return await this.exec(container, `${config.run} < /tmp/input.txt`);
  }

  async execWithStdin(container, cmd, input) {
    const exec = await container.exec({
      Cmd: ['sh', '-c', cmd],
      AttachStdin: true,
      AttachStdout: true,
      AttachStderr: true
    });

    return new Promise((resolve, reject) => {
      exec.start({ hijack: true, stdin: true }, (err, stream) => {
        if (err) return reject(err);
        
        stream.write(input);
        stream.end();
        
        let stdout = '';
        docker.modem.demuxStream(stream, 
          { write: (chunk) => { stdout += chunk.toString(); } },
          { write: (chunk) => { } }
        );
        
        stream.on('end', () => resolve(stdout));
      });
    });
  }

  async exec(container, cmd) {
    console.log(`[MANAGER] Executing command: ${cmd}`);
    const exec = await container.exec({
      Cmd: ['sh', '-c', cmd],
      AttachStdout: true,
      AttachStderr: true
    });

    return new Promise((resolve, reject) => {
      exec.start({ hijack: true }, (err, stream) => {
        if (err) return reject(err);
        
        let stdout = '';
        let stderr = '';
        
        docker.modem.demuxStream(stream, 
          { write: (chunk) => { stdout += chunk.toString(); } },
          { write: (chunk) => { stderr += chunk.toString(); } }
        );
        
        stream.on('end', () => {
          resolve(stdout.trim() || stderr.trim() || 'No output produced.');
        });
        
        stream.on('error', (err) => reject(err));
      });
    });
  }
}

module.exports = new ContainerManager();
