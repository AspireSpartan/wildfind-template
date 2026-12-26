# Making it your own

## Name, colours, categories and contact details

Open [`wildfind.config.js`](wildfind.config.js), change what you like, and restart the app. It has:

| Setting | What it changes |
| --- | --- |
| `name` | The name next to the logo, in the browser tab and in messages |
| `wordmark` | The huge letters behind the pages, in two short parts |
| `logo`, `background` | Which pictures to use |
| `landing` | The words on the first page |
| `colors` | Every brand colour in the app |
| `contact` | The contact page. An empty line is hidden |
| `categories` | The item categories and their symbols |
| `idNumber`, `phoneNumber` | What people type on the request form, and its format |

- **Logo and background:** replace `public/branding/logo.svg` and `public/branding/background.svg`. For another file type, put your picture in that folder and change the path in the settings, for example `logo: "/branding/logo.png"`. Text sits on the background, so a light picture works best.
- **Categories:** items remember the name of their category. If you rename one, items saved before keep the old name.
- **Phone numbers** start with `63`, the country code of the Philippines. For the United States, use `"+1 (###) ###-####"`.
- **ID numbers:** for an office, `idNumber: { label: "Employee ID", format: "" }` accepts anything. The label is also the column name in exported and imported CSV files.
- Everyone who opens the app can read this file. Keys and passwords go in `.env`.

Other text is in the page itself, in `src/features`. Fonts are in `src/styles/theme.css`.

## Keeping data in the cloud (Supabase)

The app keeps its data on your computer unless you switch it. To use [Supabase](https://supabase.com) instead:

1. Create a project on Supabase and remember its database password.
2. Run `npm run use-cloud`. The first time, it creates a file named `.env` and tells you which lines to fill in.
3. Open `.env` and paste your keys. The file says where to find each one.
4. Stop the app and run `npm run use-cloud` again. It tests the keys, creates the tables and a private place for photos, and then switches.
5. Run `npm run add-admin` to add an admin to the new database, and start the app.

`npm run use-local` switches back. Nothing is copied from one to the other, and both keep what they had.

- `.env` is never committed. Don't share it: the secret key can read everything.
- Only the data moves to the cloud. The app itself still runs on your computer, and only that computer can open it.
- This was tested with a regular PostgreSQL database and a stand-in for Supabase's storage, not with a real Supabase project. If a step fails, please open an issue with the message you got, without your keys.

## Adding a field or a table

The database is described in `prisma/schema.prisma`. Every `model` is a table and every line in it is a column. This adds a table for the shelves where items are kept:

```prisma
model Shelf {
  id        String   @id @default(uuid())
  name      String
  createdAt DateTime @default(now())
}
```

1. Add your model or field. When there are items already, a new field needs `?` (may be empty) or a `@default(...)`.
2. Stop the app and run `npm run new-migration add_shelf`. It writes the change as SQL in `prisma/migrations`.
3. For a new table, add this line at the end of that SQL file. Without it, Supabase could show the table to anyone: `ALTER TABLE "Shelf" ENABLE ROW LEVEL SECURITY;`
4. Run `npx prisma generate` and start the app, which applies the change to the database you are using. The other one gets it when you switch.

To use the new data, follow how items do it:

| Step | File |
| --- | --- |
| Check what people send | `server/validate.js` |
| Save and read it | `server/routes/admin.js`, or `public.js` for visitors |
| Choose what the pages get | `server/records.js` |
| Ask the server for it | `src/services` |
| Show it | `src/features` |

The database is PostgreSQL in both places, so one set of tables works for local and cloud. MySQL and SQLite would each need their own schema and migrations.
