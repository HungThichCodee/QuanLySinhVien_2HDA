var express = require("express");
var router = express.Router();
let { validatedResult, CreateUserValidator, ModifyUserValidator } = require("../utils/validator")
let userController = require("../controllers/users");
const { checkLogin, checkRole } = require("../utils/authHandler");

router.get("/", checkLogin, checkRole("ADMIN"), async function (req, res, next) {
  let filter = { isDeleted: false };
  if (req.query.keyword) {
    filter.$or = [
      { username: { $regex: req.query.keyword, $options: 'i' } },
      { email: { $regex: req.query.keyword, $options: 'i' } },
      { fullName: { $regex: req.query.keyword, $options: 'i' } }
    ];
  }
  let users = await userController.FindAllUsers(filter);
  res.send(users);
});
router.get("/trash", checkLogin, checkRole("ADMIN"), async function (req, res, next) {
  let users = await userController.FindTrashUsers()
  res.send(users);
});
router.put("/:id/restore", checkLogin, checkRole("ADMIN"), async function (req, res, next) {
  try {
    let updatedItem = await userController.RestoreUser(req.params.id);
    if (!updatedItem) {
      return res.status(404).send({ message: "id not found" });
    }
    res.send(updatedItem);
  } catch (err) {
    res.status(404).send({ message: err.message });
  }
});
router.get("/:id", async function (req, res, next) {
  try {
    let result = await userController.FindUserWithProfile(req.params.id);
    if (result) {
      res.send(result);
    } else {
      res.status(404).send({ message: "id not found" });
    }
  } catch (error) {
    res.status(404).send({ message: "id not found" });
  }
});
router.post("/", checkLogin, checkRole("ADMIN"), CreateUserValidator, validatedResult, async function (req, res, next) {
  try {
    let newUser = await userController.CreateAnUser(
      req.body.username, req.body.password, req.body.email,
      req.body.role, null, req.body.fullname, req.body.avatarUrl
    )
    res.send(newUser);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});
router.put("/:id", checkLogin, checkRole("ADMIN"), ModifyUserValidator, validatedResult, async function (req, res, next) {
  try {
    let updatedItem = await userController.UpdateUser(req.params.id, req.body);
    if (!updatedItem) return res.status(404).send({ message: "id not found" });
    res.send(updatedItem);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});
router.delete("/:id", checkLogin, checkRole("ADMIN"), async function (req, res, next) {
  try {
    let result = await userController.SoftDeleteUser(req.params.id);
    if (result.error) {
      return res.status(result.status).send({ message: result.error });
    }
    res.send(result.data);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

module.exports = router;