import { AddNoteToBudgetHandler } from './add-note.handler';
import { AddNoteToBudgetCommand } from './add-note.command';

// Create a light harness that stubs repository and toolkit methods
class TestHandler extends AddNoteToBudgetHandler {
  private _repo = {
    budgets: { exists: async () => true },
    notes: { add: async (_budgetId: string, _payload: any) => 'note_123' },
  };

  // Stub toolkit accessors used by FunctionHandler
  getRepository<T>(_name: string): any { return this._repo; }
  publishEvent(_name: string, _payload: any): void { /* no-op */ }
  complete(_result: any): void { /* no-op */ }
}

describe('AddNoteToBudgetHandler', () => {
  it('adds a note when valid', async () => {
    const handler = new TestHandler();
    const cmd = new AddNoteToBudgetCommand('budget_1', 'Hello world', 'user_1');
    await expect(handler.execute(cmd)).resolves.toBeUndefined();
  });

  it('rejects empty notes', async () => {
    const handler = new TestHandler();
    const cmd = new AddNoteToBudgetCommand('budget_1', '   ', 'user_1');
    await expect(handler.execute(cmd)).rejects.toThrow('Note content must not be empty.');
  });

  it('rejects missing budgetId', async () => {
    const handler = new TestHandler();
    const cmd = new AddNoteToBudgetCommand('', 'Hello world', 'user_1');
    await expect(handler.execute(cmd)).rejects.toThrow('Budget ID is required.');
  });

  it('rejects missing authorId', async () => {
    const handler = new TestHandler();
    const cmd = new AddNoteToBudgetCommand('budget_1', 'Hello world', '');
    await expect(handler.execute(cmd)).rejects.toThrow('Author ID is required.');
  });
});
