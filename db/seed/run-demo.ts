import { client } from "..";
import { seedDemo } from "./demo";

await seedDemo();
await client.end();
