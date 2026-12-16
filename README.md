# Wanderlust

Wanderlust is a full-stack travel and accommodation listing application built with Node.js, Express, MongoDB, and EJS. Users can browse listings, create an account, publish listings with uploaded images, view property locations on a map, and leave or delete reviews.

## Features

- Browse accommodation listings with images, prices, locations, and descriptions
- Create and manage a user account with Passport.js
- Sign up and log in with persistent sessions stored in MongoDB
- Create, edit, and delete listings as the listing owner
- Upload listing images to Cloudinary
- Geocode listing locations with OpenStreetMap Nominatim
- Display listing locations on an interactive Leaflet/OpenStreetMap map
- Add and delete reviews with a 1-to-5-star rating
- Restrict review deletion to the review author
- Restrict listing editing and deletion to the listing owner
- Flash messages for success and validation feedback
- Responsive Bootstrap-based interface
- GST/tax display toggle on the listings page

## Tech Stack

- Node.js 22
- Express 5
- MongoDB and Mongoose
- MongoDB-backed Express sessions
- Passport.js and passport-local-mongoose
- EJS and EJS-Mate
- Joi validation
- Multer and Cloudinary
- Leaflet and OpenStreetMap
- OpenStreetMap Nominatim
- Bootstrap 5
- Font Awesome

## Project Structure

```text
.
|-- app.js                 # Express app, middleware, sessions, and route setup
|-- cloudConfig.js         # Cloudinary and Multer storage configuration
|-- middleware.js          # Authentication and authorization middleware
|-- schema.js              # Joi schemas for listings and reviews
|-- controllers/           # Listing, review, and user request handlers
|-- routes/                # Express route definitions
|-- models/                # Mongoose listing, review, and user models
|-- views/                 # EJS layouts and templates
|-- public/
|   |-- css/               # Application and star-rating styles
|   `-- js/                # Form validation and Leaflet map behavior
|-- init/
|   |-- data.js            # Sample listing data
|   `-- index.js           # Local MongoDB seed script
`-- utils/                 # Custom error and async helpers
```

## Requirements

- Node.js 22.14.0 or a compatible Node.js 22 release
- npm
- MongoDB Atlas or a local MongoDB instance
- A Cloudinary account

## Environment Variables

Create a `.env` file in the project root:

```env
ATLASDB_URL=mongodb+srv://<username>:<password>@<cluster>/<database>?retryWrites=true&w=majority
SECRET=<a-long-random-session-secret>
CLOUD_NAME=<your-cloudinary-cloud-name>
CLOUD_API_KEY=<your-cloudinary-api-key>
CLOUD_API_SECRET=<your-cloudinary-api-secret>
PORT=8080
NODE_ENV=development
```

Environment variable usage:

| Variable | Purpose |
| --- | --- |
| `ATLASDB_URL` | MongoDB connection string used for both application data and sessions |
| `SECRET` | Secret used to sign sessions and encrypt the MongoDB-backed session store |
| `CLOUD_NAME` | Cloudinary cloud name |
| `CLOUD_API_KEY` | Cloudinary API key |
| `CLOUD_API_SECRET` | Cloudinary API secret |
| `PORT` | Optional server port; defaults to `8080` |
| `NODE_ENV` | Set to `production` to disable loading `.env` through `dotenv` |

Do not commit `.env`. It is already ignored by `.gitignore`.

## Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd travel-booking-app
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure the environment variables described above.

4. Start MongoDB and make sure the database connection is reachable.

5. Start the application:

   ```bash
   npm start
   ```

6. Open `http://localhost:8080` in a browser.

The server uses `PORT` when provided; otherwise, it listens on port `8080`.

## Loading Sample Listings

The project includes sample listings and a seed script:

```bash
node init/index.js
```

The seed script currently:

- Connects to the local database at `mongodb://localhost:27017/wanderlust`
- Deletes existing listings
- Inserts the sample listings
- Assigns the listings to a fixed owner ID

For that script to work cleanly, MongoDB must be running locally and the fixed owner ID should belong to an existing user. The seed script is separate from the normal Atlas-based application configuration.

## Application Routes

### Listings

| Method | Route | Description | Access |
| --- | --- | --- | --- |
| `GET` | `/` | Redirects to `/listings` | Public |
| `GET` | `/listings` | Lists all listings | Public |
| `GET` | `/listings/new` | Displays the create-listing form | Logged in |
| `POST` | `/listings` | Creates a listing and uploads its image | Logged in |
| `GET` | `/listings/:id` | Displays a listing, reviews, owner, and map | Public |
| `GET` | `/listings/:id/edit` | Displays the edit-listing form | Owner |
| `PUT` | `/listings/:id` | Updates a listing | Owner |
| `DELETE` | `/listings/:id` | Deletes a listing and its reviews | Owner |

### Reviews

| Method | Route | Description | Access |
| --- | --- | --- | --- |
| `POST` | `/listings/:id/reviews` | Adds a review | Logged in |
| `DELETE` | `/listings/:id/reviews/:reviewId` | Deletes a review | Review author |

### Users

| Method | Route | Description | Access |
| --- | --- | --- | --- |
| `GET` | `/signup` | Displays the signup form | Public |
| `POST` | `/signup` | Registers and logs in a user | Public |
| `GET` | `/login` | Displays the login form | Public |
| `POST` | `/login` | Authenticates a user | Public |
| `GET` | `/logout` | Logs out the current user | Public |

## Data Models

### User

- `username` and `email`
- Password hashing and authentication supplied by `passport-local-mongoose`

### Listing

- Title
- Description
- Image URL and filename
- Nightly price
- Location and country
- GeoJSON Point coordinates
- Owner reference
- Review references

Deleting a listing also removes its associated reviews through a Mongoose `post("findOneAndDelete")` hook.

### Review

- 1-to-5-star rating
- Comment
- Creation date
- Author reference

## Development Notes

- The application connects to MongoDB as soon as `app.js` is loaded.
- Sessions and flash messages require a working session secret and MongoDB connection.
- Listing creation geocodes `location, country` through Nominatim. A listing is rejected if no coordinates are found.
- Listing images are stored in the `wanderlust_DEV` Cloudinary folder.
- The Leaflet map is loaded only for listings with valid GeoJSON coordinates.
- The UI uses CDN-hosted Bootstrap, Font Awesome, Google Fonts, Leaflet, and Leaflet styles.
- The search and category filter controls are currently presentation elements; listing searching and category filtering are not implemented server-side.

## Tests

No automated test suite is configured. The `npm test` script currently reports that no test is specified.
