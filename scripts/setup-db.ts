import { openDb } from "../src/db";
import { seed, DEMO_USER } from "../src/db/seed";

const db = openDb();
seed(db);
console.log(`Database ready. Sign in as ${DEMO_USER.email} / ${DEMO_USER.password}`);
