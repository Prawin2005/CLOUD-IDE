const ExecutionService = require('../services/executionService');

/**
 * Execution Controller - Handles the Socket.io events and maps them to the ExecutionService.
 */
class ExecutionController {
  constructor() {
    this.activeSessions = new Map();
  }

  async handleRunTerminal(socket, { language, code }) {
    const langKey = (language || '').toLowerCase()
      .replace('c++', 'cpp')
      .replace('c#', 'csharp')
      .replace(/\s+/g, '');

    console.log(`[CONTROLLER] Starting interactive execution for: ${langKey}`);

    const onOutput = (data) => socket.emit('terminal-output', data);
    const onFinish = () => socket.emit('execution-finished');
    const onError = (err) => socket.emit('terminal-output', `\nError: ${err.message}\n`);

    const { container } = await ExecutionService.execute(langKey, code, '', onOutput, onFinish, onError);
    this.activeSessions.set(socket.id, { container });
  }

  handleInput(socket, input) {
    // Basic terminal input handling can be improved later if needed for interactive mode
    console.log(`[CONTROLLER] Received input for session: ${socket.id}`);
  }

  handleDisconnect(socket) {
    const session = this.activeSessions.get(socket.id);
    if (session && session.container) {
      // Container is likely already finished or will be removed by service
      this.activeSessions.delete(socket.id);
    }
  }
}

module.exports = new ExecutionController();
