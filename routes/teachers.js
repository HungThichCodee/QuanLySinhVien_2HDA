var express = require("express");
var router = express.Router();
let teacherController = require("../controllers/teachers");
const { checkLogin, checkRole } = require("../utils/authHandler");

router.get("/", checkLogin, async function (req, res, next) {
  let filter = { isDeleted: false };
  if (req.query.keyword) filter.$or = [
    { fullName: { $regex: req.query.keyword, $options: 'i' } },
    { email: { $regex: req.query.keyword, $options: 'i' } }
  ];
  let teachers = await teacherController.FindAllTeachers(filter);
  res.send(teachers);
});
router.get("/trash", checkLogin, checkRole("ADMIN"), async function (req, res, next) {
  let teachers = await teacherController.FindTrashTeachers();
  res.send(teachers);
});
router.put("/:id/restore", checkLogin, checkRole("ADMIN"), async function (req, res, next) {
  try {
    let result = await teacherController.RestoreTeacher(req.params.id);
    if (!result) {
      return res.status(404).send({ message: "id not found" });
    }
    res.send(result);
  } catch (err) {
    res.status(404).send({ message: err.message });
  }
});
router.get("/:id", async function (req, res, next) {
  try {
    let result = await teacherController.FindTeacherById(req.params.id);
    if (result) {
      res.send(result);
    }
    else {
      res.status(404).send({ message: "id not found" });
    }
  } catch (error) {
    res.status(404).send({ message: "id not found" });
  }
});
router.post("/", checkLogin, checkRole("ADMIN"), async function (req, res, next) {
  let result = await teacherController.CreateTeacherWithUser(
    req.body.username, req.body.password, req.body.email,
    req.body.fullName, req.body.phone, req.body.department
  );
  if (result.error) {
    return res.status(result.status).send({ message: result.error });
  }
  res.send(result.data);
});
router.put("/:id", checkLogin, checkRole("ADMIN"), async function (req, res, next) {
  try {
    let result = await teacherController.UpdateTeacher(req.params.id, req.body);
    if (!result) return res.status(404).send({ message: "id not found" });
    res.send(result);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});
router.delete("/:id", checkLogin, checkRole("ADMIN"), async function (req, res, next) {
  try {
    let result = await teacherController.SoftDeleteTeacher(req.params.id);
    if (result.error) {
      return res.status(result.status).send({ message: result.error });
    }
    res.send(result.data);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

module.exports = router;
