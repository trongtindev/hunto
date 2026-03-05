import { bootstrap } from './bootstrap';

// oxlint-disable-next-line explicit-function-return-type
async function app() {
  const app = await bootstrap();
  await app.listen(process.env.PORT ?? 8000);
}
app();
