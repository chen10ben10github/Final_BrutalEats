# BrutalEats

A food delivery app built with Vue 3, Express 5 and MongoDB (Mongoose), covering
the API, customer/staff screens, and authentication stages of the BrutalEats assignment.

## How to run

1. Install the libraries: `npm install`
2. Copy `.env.example` to `.env`
3. Set `JWT_SECRET` in `.env` to a long random value. Generate one with:
   `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`
4. Start MongoDB (in Docker, on your computer, or use a MongoDB Atlas connection string in `.env`)
5. Add sample data: `npm run seed`
6. Set `SEED_PASSWORD` in `.env` to a password of at least 8 characters, then run `npm run seed:users`
7. Start the API: `npm run dev`
8. In a second terminal, start the app: `npm run dev:client`
9. Open the Vite URL shown in the terminal (usually http://localhost:5173).

`npm run seed` deletes all data in the five collections, then adds the sample data again.
The app's home page checks the API health endpoint and displays its status.

## Postman

Import `postman/BrutalEats.postman_collection.json`, then run the folders from top to bottom.
Run `npm run seed` first: the folder **Error requests** uses ids from the sample data.
It has 12 requests of my own that get a 400 or 404 response, for example an order from a
closed restaurant, a quantity of 1.5, and the change from delivered back to pending.
Protected requests now also need a bearer token. Run `npm run seed:users`, then
sign in with one of the three `.test` accounts and the password from `SEED_PASSWORD`.
Use the matching role account for customer, staff, and admin actions, and set its
token in Postman's Authorization settings.

## My answer

**Why does the order save the name and price again, and not only the menu item id?**

The order stores the menu item name and price as a snapshot of the purchased
item at the time of checkout. Menu items may later be renamed, deleted, or
priced differently, but an existing order should keep the details and total
that the customer actually paid. The menu item id can still be retained as a
reference to the product, while the copied name and price preserve order
history.
