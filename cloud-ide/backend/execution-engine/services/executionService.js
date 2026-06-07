const { createBatchContainer } = require('./dockerService');
const fs = require('fs');

/**
 * Execution Service - The central brain for running all supported languages in Batch mode.
 */
class ExecutionService {
  async execute(language, code, userInput, onOutput, onFinish, onError) {
    try {
      // 1. Create and Start Container in Batch Mode
      const { container, tempDir } = await createBatchContainer(language, code, userInput);
      console.log(`[EXEC-SERVICE] Container ${container.id.substring(0, 12)} started`);

      // 2. Wait for Completion
      console.log(`[EXEC-SERVICE] Waiting for container to finish...`);
      container.wait().then(async (data) => {
        console.log(`[EXEC-SERVICE] Container finished. Exit Code: ${data.StatusCode}`);
        
        // 3. Capture Logs
        console.log(`[EXEC-SERVICE] Collecting logs...`);
        const logs = await container.logs({ stdout: true, stderr: true });
        
        // 4. Cleanup
        console.log(`[EXEC-SERVICE] Removing container...`);
        await container.remove().catch(e => console.error('Remove error:', e));

        if (tempDir && fs.existsSync(tempDir)) {
          console.log(`[EXEC-SERVICE] Cleaning up temp dir: ${tempDir}`);
          fs.rmSync(tempDir, { recursive: true, force: true });
        }

        const cleanOutput = logs.toString('utf8').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '');
        onOutput(cleanOutput);
        onFinish();
      }).catch(err => {
        console.error(`[EXEC-SERVICE] Container wait error:`, err);
        onError(err);
      });

      return { container };
    } catch (err) {
      onError(err);
    }
  }
}

module.exports = new ExecutionService();
