import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

export class JsonStore<T> {
  private readonly filePath: string;
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(filePath: string) {
    this.filePath = filePath;
  }

  /**
   * Initializes the JSON file ONLY if it does not already exist.
   * Uses exclusive file creation ('wx') so existing user data is never overwritten.
   */
  async init(seedFactory: () => T[]): Promise<boolean> {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });

    try {
      const payload = JSON.stringify(seedFactory(), null, 2) + '\n';
      await fs.writeFile(this.filePath, payload, { encoding: 'utf-8', flag: 'wx' });
      return true;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'EEXIST') {
        return false;
      }
      throw error;
    }
  }

  async read(): Promise<T[]> {
    try {
      const raw = await fs.readFile(this.filePath, 'utf-8');
      const parsed: unknown = JSON.parse(raw);

      if (!Array.isArray(parsed)) {
        throw new Error(`Invalid JSON store format in ${path.basename(this.filePath)}: expected an array`);
      }

      return parsed as T[];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        await this.init(() => []);
        return [];
      }
      throw error;
    }
  }

  /**
   * Writes data atomically (temp file + rename) through an in-process queue
   * so concurrent requests cannot corrupt or overwrite each other's updates.
   */
  async write(data: T[]): Promise<void> {
    const operation = async () => {
      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
      const tempPath = `${this.filePath}.${randomUUID()}.tmp`;
      const payload = JSON.stringify(data, null, 2) + '\n';

      try {
        await fs.writeFile(tempPath, payload, 'utf-8');
        await fs.rename(tempPath, this.filePath);
      } catch (error) {
        await fs.unlink(tempPath).catch(() => undefined);
        throw error;
      }
    };

    const next = this.writeQueue.then(operation, operation);
    this.writeQueue = next.catch(() => undefined);
    return next;
  }

  /**
   * Serializes read-modify-write operations atomically within the process.
   */
  async update<R>(mutator: (items: T[]) => { data: T[]; result: R }): Promise<R> {
    let output!: R;

    const operation = async () => {
      const current = await this.read();
      const { data, result } = mutator(current);
      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
      const tempPath = `${this.filePath}.${randomUUID()}.tmp`;
      const payload = JSON.stringify(data, null, 2) + '\n';

      try {
        await fs.writeFile(tempPath, payload, 'utf-8');
        await fs.rename(tempPath, this.filePath);
      } catch (error) {
        await fs.unlink(tempPath).catch(() => undefined);
        throw error;
      }

      output = result;
    };

    const next = this.writeQueue.then(operation, operation);
    this.writeQueue = next.catch(() => undefined);
    await next;
    return output;
  }
}
