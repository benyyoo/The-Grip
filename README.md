# The Grip – Installation and Database Setup

*Instructions for running the application and configuring the database*

## About the Project

The Grip is a web application dedicated to mountain biking in the Sarajevo area. It is built using React, TypeScript, and Vite. Supabase is used for database management, user authentication, and image storage. A separate backend server is not required.

## Prerequisites

- Node.js installed (current LTS version).
- A code editor (VS Code is recommended).
- Internet connection.

## Option A: Using the Existing Database

This is the simplest way to run the application. You will need an `.env.local` file, which the student provides along with the project.

The file must be placed in the project's root directory, alongside `package.json`, and contain the following:

```env
VITE_SUPABASE_URL=https://wxckrqmbuqssozqeutoh.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

In this case, no additional database configuration is required, and you can proceed directly to running the application.

## Option B: Setting Up a New Database

1. Create an account and a new project at [supabase.com](https://supabase.com).

2. Open the SQL Editor and execute the contents of the following files individually, in the specified order:

   a. `supabase.sql` – tables, user profiles, and access policies.

   b. `supabase-2.sql` – profile pictures and role assignments.

   c. `supabase-3.sql` – user rankings and descriptions.

   d. `photos.sql` – bicycle images.

3. In the project settings, retrieve the **Project URL** and **Publishable Key**, then enter them into the `.env.local` file. The secret key is not used.

4. For easier testing, email confirmation can be disabled in the authentication settings (**Confirm email**).

## Running the Application

Open a terminal in the project's root directory and execute the following commands:

```bash
npm install
npm run dev
```

Next, open the address displayed in the terminal (usually `http://localhost:5173`).

The terminal must remain open while using the application. To stop the application, press `Ctrl + C`.

## Assigning the Administrator Role

First, register an account in the application. Then, open the SQL Editor and execute the following query, replacing the example email address with the appropriate email address:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where lower(email) = lower('email@example.com'))
returning username, role;
```

After logging in again, the administrator panel will be available at `/admin`.

In Option A, only the owner of the Supabase project can perform this operation. Therefore, the student must provide a test administrator account.

## Known Limitation

Bicycle images, user data, messages, and events are stored in the database.

However, changes to bicycles, equipment, shops, and posts made through the administrator panel are stored only in the browser in which they were made.

## Troubleshooting

- **Blank white page:** Check whether the `.env.local` file exists in the project's root directory, then restart the application.

- **The `npm` command is not recognized:** Install Node.js and open a new terminal.

- **The administrator panel requires login:** Check whether the account has the `admin` role and log in again.