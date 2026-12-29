import { createApp } from './app.js';
import { initializeDataStores } from './lib/store.js';

const PORT = Number(process.env.PORT ?? 5000);

async function bootstrap() {
  const { transactionsSeeded, budgetsSeeded } = await initializeDataStores();

  if (transactionsSeeded) {
    console.log('Seeded server/data/transactions.json with 25 Indian sample transactions.');
  }
  if (budgetsSeeded) {
    console.log('Seeded server/data/budgets.json with 6 sample monthly category budgets.');
  }

  const app = createApp();
  const server = app.listen(PORT, () => {
    console.log(`ExpenseFlow API server running at http://localhost:${PORT}`);
  });

  const shutdown = (signal: string) => {
    console.log(`\nReceived ${signal}. Shutting down ExpenseFlow server...`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((error) => {
  console.error('Failed to start ExpenseFlow server:', error);
  process.exit(1);
});
