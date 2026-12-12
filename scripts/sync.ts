/** Run the job sync from the command line: npm run sync */
import "dotenv/config";
import { syncAll } from "../src/lib/sync";

syncAll()
  .then((r) => {
    console.log(JSON.stringify(r, null, 2));
    process.exit(0);
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
