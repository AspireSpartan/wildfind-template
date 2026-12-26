# WILDFind

A lost and found web app that is ready to use and easy to change. Visitors look for lost items and ask to get them back. Admins report found items, answer requests and read messages.

It runs on your own computer, with nothing else to install and no account to create. It's free and open source: use it for your school or office, change it, and share it.

## Getting started

You need [Node.js](https://nodejs.org) 24 or newer. Download this project (the green **Code** button on GitHub, then **Download ZIP**), unzip it, and open a terminal in its folder.

1. `npm install` installs everything the app needs. Run it again after you download a new version.
2. `npm run sample-data` adds made-up items, so there is something to look at. Skip it to start empty.
3. `npm run dev` starts the app. Open http://localhost:5173 and keep the window open while you use it.
4. `npm run add-admin` creates your admin account. Run it in a second window, then sign in at http://localhost:5173/login.

**Next:** put in your own name, logo, colours and categories with [CUSTOMIZING.md](CUSTOMIZING.md).

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app, with pages that refresh while you edit |
| `npm start` | Starts the app with the finished pages, which is faster to use |
| `npm run add-admin` | Adds an admin, or sets a new password for one |
| `npm run sample-data` | Adds the made-up items. `npm run sample-data -- --remove` takes them out |
| `npm run use-cloud` | Keeps data in your Supabase project ([how](CUSTOMIZING.md#keeping-data-in-the-cloud-supabase)) |
| `npm run use-local` | Keeps data on this computer, which is how it starts |
| `npm run lint`, `npm test`, `npm run build` | Check your changes. Every pull request runs them |

After changing `wildfind.config.js`, `.env` or something in `server`, stop the app with Ctrl+C and start it again.

## Where things are

| Where | What's in it |
| --- | --- |
| `wildfind.config.js` | The name, colours, categories and contact details |
| `.env.example` | A template for `.env`, which holds your own keys |
| `public/branding` | The logo and the background picture |
| `src/features` | One folder for each page, with the parts only that page uses |
| `src/components` | Parts shared by several pages, such as form fields and the search toolbar |
| `src/hooks` | Shared logic for forms, photo uploads and reading lists from the server |
| `src/services` | Everything that talks to the server |
| `src/constants` | Lists used in several places, such as what an item's status can be |
| `src/styles` | Shared fonts, animations and base styles |
| `src/routes.js` | The address of every page |
| `server` | The server: sign-in, who may see what, and saving to the database |
| `prisma` | What the database looks like, and the steps that built it |
| `scripts` | The commands for adding an admin or sample data, switching to the cloud and changing the database |
| `data` | Your own database and uploaded photos. Never committed |

Each component has its own `.module.css` file, so its class names can't affect other pages. If a second page needs a part from `src/features`, move it to `src/components` instead of copying it.

## Importing and exporting items

The View page has two buttons next to the search box. Export downloads the list on the screen as a CSV file, which opens in Excel or Google Sheets. History has an export button too.

Import adds found items from a CSV file. The first row must have these column names, in any order, and every row needs all of them filled in:

`Item Name`, `Item Category`, `Date Found`, `Location`, `Item Description`, `Name`, `School ID`

The last one is the `idNumber` label in `wildfind.config.js`, so it changes with it.

- `Item Category` must be one of the categories on the report form.
- `Date Found` looks like `2026-01-31`. `1/31/2026` works too, with the month first.
- Rows with a `Record ID` came from an export, so they are skipped instead of being added twice.
- If any row has a mistake, nothing is imported and the app says what to fix.

## Contact messages

Messages from the contact page are saved in the database. Admins read, answer and delete them in the Messages section. Nothing is emailed automatically.

## Forgotten passwords

The app can't send email yet. "Forgot Password" on the login page shows the reset link in the window where the app is running. The link works once, for one hour. You can also run `npm run add-admin` with the same email to set a new password. Admins who know their password can change it under the profile picture, in "Manage Account".

## Your data

Unless you switched to Supabase, everything is in the `data` folder: `database` holds the records and `photos` the uploaded pictures. To make a backup, stop the app and copy the folder. To start over with an empty app, stop it and delete the folder.

Only your own computer can open the app. Visitors can see an item's name, category, date and location, and send requests and messages. Everything else needs an admin, and the server checks that for every request (`server/routes`). Don't add personal details to `toPublicItem` in `server/records.js`.

## Before you put it on the internet

The app is made for one computer. To let others reach it you would need hosting with HTTPS, `server.listen` in `server/index.js` opened to them, and real email for reset links (`showResetLink` in the same file). It collects names, ID numbers and phone numbers, so check your local privacy rules first.

## License

[MIT](LICENSE). You may use, change, share and sell it, as long as you keep the copyright notice. Made by the WILDFind team as a Software Development 2 project.
