// Adds an admin, or gives an existing one a new name, role and password.
// Works whether or not the app is running.
import readline from "node:readline/promises";
import { Writable } from "node:stream";
import { openDatabase } from "../server/database.js";
import { hashPassword } from "../server/passwords.js";
import { isEmail, MIN_PASSWORD_LENGTH } from "../src/utils/validation.js";

let isHidden = false;
const output = new Writable({
  write: (chunk, encoding, done) => {
    if (!isHidden) process.stdout.write(chunk);
    done();
  },
});
const terminal = readline.createInterface({ input: process.stdin, output, terminal: true });

const ask = async (question, isValid, hint, { hidden = false } = {}) => {
  for (;;) {
    const typed = terminal.question(question); // Shows the question right away
    isHidden = hidden;
    const answer = await typed;
    isHidden = false;
    if (hidden) process.stdout.write("\n");
    if (isValid(answer.trim())) return answer.trim();
    console.log(hint);
  }
};

terminal.on("SIGINT", () => process.exit(1));

const isFilled = (text) => text !== "";
const email = (await ask("Email: ", isEmail, "Please type a valid email address.")).toLowerCase();
const name = await ask("Full name: ", isFilled, "Please type a name.");
const role = (await ask("Role (press Enter for Admin): ", () => true)) || "Admin";
const password = await ask(
  "Password (it stays invisible while you type): ",
  (text) => text.length >= MIN_PASSWORD_LENGTH,
  `Please use at least ${MIN_PASSWORD_LENGTH} characters.`,
  { hidden: true }
);
terminal.close();

const { prisma, close } = await openDatabase();
try {
  const details = { name, role, passwordHash: await hashPassword(password) };
  const admin = await prisma.admin.upsert({
    where: { email },
    create: { email, ...details },
    update: details,
  });
  await prisma.session.deleteMany({ where: { adminId: admin.id } });
  console.log(`${email} can now sign in as an admin.`);
} finally {
  await close();
}
