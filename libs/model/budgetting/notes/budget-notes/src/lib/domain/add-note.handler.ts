import { FunctionHandler } from '@ngfire/functions';
import { AddNoteToBudgetCommand } from './add-note.command';
import { ICommandHandler } from './i-command-handler';

export type AddNoteToBudgetResult = { noteId: string };

export class AddNoteToBudgetHandler
  extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult>
  implements ICommandHandler<AddNoteToBudgetCommand>
{
  async execute(command: AddNoteToBudgetCommand): Promise<void> {
    // Basic validation
    if (!command.note || command.note.trim().length === 0) {
      throw new Error('Note content must not be empty.');
    }
    if (!command.budgetId) {
      throw new Error('Budget ID is required.');
    }
    if (!command.authorId) {
      throw new Error('Author ID is required.');
    }

    // Acquire repository from handler toolkit
    const repo = this.getRepository<'budgetNotes'>('budgetNotes');

    // Add note to repository (Firestore or equivalent)
    const noteId = await repo.notes.add(command.budgetId, {
      note: command.note,
      authorId: command.authorId,
      createdAt: command.createdAt,
    });

    // Optionally publish domain event
    this.publishEvent('NoteAddedToBudgetEvent', {
      budgetId: command.budgetId,
      noteId,
      authorId: command.authorId,
      createdAt: command.createdAt,
    });

    // Complete handler with result
    this.complete({ noteId });
  }
}
