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
| `basic-informational-site` | Project: Basic Informational Site | Four pages served by path, with a 404. First in plain Node, then rewritten with Express |

## Running it

```sh
npm test                                   # every test, with Node's own test runner
node basic-informational-site/index.js     # then open http://localhost:8080
```
