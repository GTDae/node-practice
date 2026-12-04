const { body, query, validationResult, matchedData } = require("express-validator");

const alphaErr = "must only contain letters.";
const lengthErr = "must be between 1 and 10 characters.";

// Validation and sanitisation, as a list of middleware. Each body("field")
// starts a chain: sanitisers such as trim() change the value, validators
// such as isAlpha() check it, and withMessage() names what went wrong for
// the validator just before it.
const validateUser = [
  body("firstName").trim()
    .isAlpha().withMessage(`First name ${alphaErr}`)
    .isLength({ min: 1, max: 10 }).withMessage(`First name ${lengthErr}`),
  body("lastName").trim()
    .isAlpha().withMessage(`Last name ${alphaErr}`)
    .isLength({ min: 1, max: 10 }).withMessage(`Last name ${lengthErr}`),

  // The assignment's three extra fields.
  body("email").trim()
    .notEmpty().withMessage("Email is required.")
    .bail() // stop here if empty, so only one message shows for this field
    .isEmail().withMessage("Email must be formatted properly, like name@example.com."),
  // optional({ values: "falsy" }) lets an empty box through unchecked.
  body("age").trim()
    .optional({ values: "falsy" })
    .isInt({ min: 18, max: 120 }).withMessage("Age must be a number between 18 and 120.")
    .toInt(),
  body("bio").trim()
    .optional({ values: "falsy" })
    .isLength({ max: 200 }).withMessage("Bio can be at most 200 characters."),
];

const validateSearch = [
  query("name").optional().trim().isLength({ max: 50 }).withMessage("Name is too long."),
  query("email").optional().trim().isLength({ max: 100 }).withMessage("Email is too long."),
];

function makeUsersController(usersStorage) {
  const findUser = (req) => usersStorage.getUser(Number(req.params.id));

  function usersListGet(req, res) {
    res.render("index", { title: "User list", users: usersStorage.getUsers() });
  }

  function usersCreateGet(req, res) {
    res.render("createUser", { title: "Create user", user: {} });
  }

  // An array: the validators run first, then the function that reads the result.
  const usersCreatePost = [
    validateUser,
    (req, res) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        // 400 Bad Request, with the form filled in as it was sent.
        return res.status(400).render("createUser", { title: "Create user", errors: errors.array(), user: req.body });
      }
      // matchedData gives only the fields that were validated, after
      // sanitising. Anything else the request carried is left behind.
      usersStorage.addUser(matchedData(req));
      res.redirect("/");
    },
  ];

  function usersUpdateGet(req, res) {
    const user = findUser(req);
    if (!user) return res.status(404).render("notFound", { title: "User not found" });
    res.render("updateUser", { title: "Update user", user });
  }

  const usersUpdatePost = [
    validateUser,
    (req, res) => {
      const user = findUser(req);
      if (!user) return res.status(404).render("notFound", { title: "User not found" });

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).render("updateUser", { title: "Update user", errors: errors.array(), user: { ...req.body, id: user.id } });
      }
      usersStorage.updateUser(user.id, matchedData(req));
      res.redirect("/");
    },
  ];

  function usersDeletePost(req, res) {
    usersStorage.deleteUser(Number(req.params.id));
    res.redirect("/");
  }

  // A GET form puts its fields in the address, so they arrive on req.query,
  // not req.body.
  const usersSearchGet = [
    validateSearch,
    (req, res) => {
      const errors = validationResult(req);
      const { name = "", email = "" } = matchedData(req);
      const searched = name !== "" || email !== "";
      const results = errors.isEmpty() && searched ? usersStorage.searchUsers({ name, email }) : [];

      res.status(errors.isEmpty() ? 200 : 400).render("search", {
        title: "Search users",
        errors: errors.array(),
        searched,
        results,
        search: { name, email },
      });
    },
  ];

  return { usersListGet, usersCreateGet, usersCreatePost, usersUpdateGet, usersUpdatePost, usersDeletePost, usersSearchGet };
}

module.exports = { makeUsersController };
