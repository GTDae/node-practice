// A custom error that carries its own status code, so the one error handler
// at the end of app.js can answer with 404 and not a blanket 500.
class CustomNotFoundError extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 404;
    // So the error's name is "CustomNotFoundError", not plain "Error".
    this.name = "CustomNotFoundError";
  }
}

module.exports = CustomNotFoundError;
