import { openDb } from "../src/db";
import { seed, DEMO_USER } from "../src/db/seed";

async function main() {
  const db = await openDb();
  await seed(db);
  console.log(`Database ready. Sign in as ${DEMO_USER.email} / ${DEMO_USER.password}`);
}

main().then(
  () => process.exit(0),
  (err) => {
    console.error(err);
    process.exit(1);
  },
);
