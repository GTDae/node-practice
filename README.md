# node-practice

Lesson practice for the NodeJS course of The Odin Project's Full Stack
JavaScript path. Folders 01 to 08 are plain Node. From 09 on they use Express, so run `npm install` first.

| Folder | Lesson | What it shows |
| --- | --- | --- |
| `01-hello` | Introduction: What Is NodeJS | Hello world in the console and as a server |
| `02-modules` | Getting Started | Built in modules, your own modules, where npm fits |
| `03-files` | Getting Started | Create, read, update and delete files |
| `04-url` | Getting Started | Splitting an address into parts with the URL class |
| `05-events` | Getting Started | Making, firing and listening for your own events |
| `06-requests` | Getting Started | The HTTP module from both sides |
| `07-debugging` | Debugging Node | Notes, with launch configurations in `.vscode` |
| `08-env` | Environment Variables | Reading `process.env`, converting values, loading a `.env` file |
| `09-express` | Routes, Controllers | Routers, route and query parameters, middleware, controllers, one error handler |
| `10-views` | Views | EJS templates, includes, `locals`, escaping, static files |
| `11-forms` | Forms and Data Handling | express-validator, create, update, delete and search forms |
| `12-postgres` | Using PostgreSQL | node-postgres, a pool, parameterised queries, a seed script, search in SQL |
| `13-auth` | Authentication Basics | Passport's local strategy, sessions and cookies, bcrypt password hashes, log out by POST |
| `14-rest-api` | API Basics | An Express app that speaks JSON, REST addresses and verbs, status codes, CORS for the whole app and for one route |
| `15-jwt` | API Security | JSON Web Tokens: signing at login, a middleware that verifies the Authorization header, expiry |
| `16-supertest` | Testing Routes and Controllers | Jest and SuperTest on a router: the done callback, async tests, every form of `.expect()`, SuperAgent's request methods |
| `17-test-database` | Testing Database Operations | A test database chosen by `NODE_ENV`, reset before every test, unit tests for our own logic and integration tests run in band |
| `basic-informational-site` | Project: Basic Informational Site | Four pages served by path, with a 404. First in plain Node, then rewritten with Express |

## The database

`12-postgres` needs a PostgreSQL server on this machine. Its tests make a
database called `top_users_test`, use it and drop it. To run the app itself,
copy `12-postgres/.env.sample` to `12-postgres/.env`, create the database and
seed it:

```sh
createdb top_users
node 12-postgres/db/populatedb.js postgresql://localhost:5432/top_users
node --env-file=12-postgres/.env 12-postgres/app.js
```

| Variable | Needed | What it is |
| --- | --- | --- |
| `DATABASE_URL` | Yes, for `12-postgres` | The database's connection address |
| `PORT` | No | Port to listen on, 3000 by default |

## Running it

```sh
npm test                                   # every test, with Node's own test runner
node basic-informational-site/index.js     # then open http://localhost:8080
```

## The Jest tests

Folders 16 and 17 use Jest with SuperTest, as their lessons do. They are
separate from `npm test`.

```sh
npm run test:jest   # 16-supertest, 15 tests, no database
npm run test:db     # 17-test-database, 13 tests, needs PostgreSQL
```

`test:db` creates a database called `test_node_practice` if it is missing,
and refuses to run against any database whose name does not start with
`test_`.
