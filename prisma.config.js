import { defineConfig } from "prisma/config";
import { LOCAL_DATABASE_URL } from "./server/config.js";

// The app sets PRISMA_DATABASE_URL when it runs Prisma on the database it uses.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.PRISMA_DATABASE_URL || LOCAL_DATABASE_URL },
});
