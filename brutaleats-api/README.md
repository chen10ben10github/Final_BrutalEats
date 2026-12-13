# BrutalEats API

## Project structure

```text
brutaleats-api/
├── controllers/
│   ├── couponController.js
│   ├── driverController.js
│   ├── menuItemController.js
│   ├── orderController.js
│   ├── restaurantController.js
│   └── reviewController.js
├── middleware/
│   ├── errorHandler.js
│   └── logger.js
├── models/
│   ├── Driver.js
│   ├── MenuItem.js
│   ├── Order.js
│   ├── Restaurant.js
│   └── Review.js
├── postman/
│   └── BrutalEats.postman_collection.json
├── routes/
│   ├── couponRoutes.js
│   ├── driverRoutes.js
│   ├── menuItemRoutes.js
│   ├── orderRoutes.js
│   ├── restaurantRoutes.js
│   └── reviewRoutes.js
├── seed/
│   ├── data.json
│   └── seed.js
├── src/
│   ├── components/
│   ├── router/
│   ├── services/
│   ├── stores/
│   ├── views/
│   ├── App.vue
│   └── main.js
├── utils/
│   └── AppError.js
├── .gitignore
├── .env.example
├── index.html
├── package.json
├── README.md
├── server.js
└── vite.config.js
```

## How to run

1. Install the libraries: `npm install`
2. Copy `.env.example` to `.env`
3. Start MongoDB (Part 1, step 5 on the assignment page)
4. Add sample data: `npm run seed`
5. Start the server: `npm run dev`
6. Open http://localhost:3000/api/health

`npm run seed` deletes all data in the five collections, then adds the sample data again.

## Postman

Import `postman/BrutalEats.postman_collection.json`.
Add at least 5 requests of your own that get a 400 or 404 response.

## My answer

**Why does the order save the name and price again, and not only the menu item id?**

The order stores the menu item name and price as a snapshot of the purchased
item at the time of checkout. Menu items may later be renamed, deleted, or
priced differently, but an existing order should keep the details and total
that the customer actually paid. The menu item id can still be retained as a
reference to the product, while the copied name and price preserve order
history.
