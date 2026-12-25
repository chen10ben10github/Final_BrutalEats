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

## Endpoints

| #  | Method | Path                                     | What it does                         |
| -- | ------ | ---------------------------------------- | ------------------------------------ |
| 1  | GET    | `/api/restaurants`                       | List (page, limit, category, search, sort) |
| 2  | GET    | `/api/restaurants/:id`                   | Get one restaurant                   |
| 3  | POST   | `/api/restaurants`                       | Create a restaurant                  |
| 4  | PUT    | `/api/restaurants/:id`                   | Replace a restaurant (keeps rating)  |
| 5  | DELETE | `/api/restaurants/:id`                   | Delete a restaurant and its reviews  |
| 6  | GET    | `/api/menu-items`                        | List (restaurant, search, minPrice, maxPrice, isAvailable, sort, page, limit) |
| 7  | GET    | `/api/menu-items/:id`                    | Get one item with its restaurant     |
| 8  | POST   | `/api/menu-items`                        | Create a menu item                   |
| 9  | PATCH  | `/api/menu-items/:id`                    | Change some fields                   |
| 10 | DELETE | `/api/menu-items/:id`                    | Delete a menu item                   |
| 11 | POST   | `/api/orders`                            | Place an order (server sets prices and total) |
| 12 | GET    | `/api/orders`                            | List (status, customerPhone, restaurant, page, limit) |
| 13 | GET    | `/api/orders/:id`                        | Get one order                        |
| 14 | PATCH  | `/api/orders/:id/status`                 | Change the status (order lifecycle)  |
| 15 | DELETE | `/api/orders/:id`                        | Delete a pending or cancelled order (204) |
| 16 | GET    | `/api/restaurants/:restaurantId/reviews` | List reviews (rating, sort, page, limit) |
| 17 | POST   | `/api/restaurants/:restaurantId/reviews` | Write a review                       |
| 18 | GET    | `/api/reviews/:id`                       | Get one review                       |
| 19 | PATCH  | `/api/reviews/:id`                       | Change rating or comment             |
| 20 | DELETE | `/api/reviews/:id`                       | Delete a review                      |
| 21 | GET    | `/api/drivers`                           | List (vehicle, isAvailable, page, limit) |
| 22 | POST   | `/api/drivers`                           | Add a driver                         |
| 23 | PATCH  | `/api/drivers/:id`                       | Change a driver                      |
| 24 | DELETE | `/api/drivers/:id`                       | Delete a driver                      |
| 25 | PATCH  | `/api/orders/:id/driver`                 | Give an order to a driver            |

Stage 3 adds `POST /api/auth/sign-up`, `POST /api/auth/sign-in`,
`GET /api/auth/me`, `GET /api/users` and `PATCH /api/users/:id/role`.

Every answer uses `{ "success": true, "data": ... }` or `{ "success": false, "error": "..." }`.
List endpoints also send `pagination`. DELETE sends `message`, except `DELETE /api/orders/:id`,
which sends `204` with no body.

## Project structure

```
server.js               middleware, routers, "Route not found", error handler
routes/                 paths only, no logic
controllers/            reads the request, uses the models, sends the response
models/                 Mongoose schemas (including User)
middleware/             logger, authentication and the global error handler
utils/                  AppError and helpers for pagination, filters and sort
seed/                   sample data and the seed script
postman/                Postman collection
src/views/               customer and staff screens
src/services/            API requests
src/stores/              cart and authentication state
src/router/              app routes and role guards
```

## Accounts and access

Sign-up always creates a customer account. Passwords are stored as bcrypt hashes,
and bearer tokens expire after one hour. Restaurant, menu and review reads are
public. All signed-in roles can place orders and write reviews. Customers can see
and cancel only their own orders; staff/admins can manage all orders. Review edits
are limited to the author; authors, staff and admins can delete reviews.
Staff/admins can create and edit restaurants and manage menu items, drivers and
order status. Only admins can delete restaurants, list users and change roles.

`npm run seed:users` creates `admin@brutaleats.test`, `staff@brutaleats.test`,
and `customer@brutaleats.test`, all using the local-only `SEED_PASSWORD`.
The seeder updates those accounts on each run and never prints the password.
Sign up from the app to create additional customer accounts.

The optional social sign-in and refresh-token bonuses are not included. Keep
MongoDB credentials and `JWT_SECRET` out of source control.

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
