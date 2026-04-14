var express = require("express");
var router = express.Router();
let studentController = require("../controllers/students");
const { checkLogin, checkRole } = require("../utils/authHandler");

router.get("/", checkLogin, async function (req, res, next) {
  let filter = { isDeleted: false };
  if (req.query.keyword) filter.$or = [
    { fullName: { $regex: req.query.keyword, $options: 'i' } },
    { studentCode: { $regex: req.query.keyword, $options: 'i' } },
    { email: { $regex: req.query.keyword, $options: 'i' } }
  ];
  let students = await studentController.FindAllStudents(filter);
  res.send(students);
});
router.get("/trash", checkLogin, checkRole("ADMIN"), async function (req, res, next) {
  let students = await studentController.FindTrashStudents();
  res.send(students);
});
router.put("/:id/restore", checkLogin, checkRole("ADMIN"), async function (req, res, next) {
  try {
    let result = await studentController.RestoreStudent(req.params.id);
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
    let result = await studentController.FindStudentById(req.params.id);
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
  let result = await studentController.CreateStudentWithUser(
    req.body.username, req.body.password, req.body.email,
    req.body.fullName, req.body.studentCode, req.body.phone,
    req.body.dateOfBirth, req.body.classId
  );
  if (result.error) {
    return res.status(result.status).send({ message: result.error });
  }
  res.send(result.data);
});
router.put("/:id", checkLogin, checkRole("ADMIN"), async function (req, res, next) {
  try {
    let result = await studentController.UpdateStudent(req.params.id, req.body);
    if (!result) return res.status(404).send({ message: "id not found" });
    res.send(result);
  } catch (err) {
    res.status(404).send({ message: err.message });
  }
});
router.delete("/:id", checkLogin, checkRole("ADMIN"), async function (req, res, next) {
  try {
    let result = await studentController.SoftDeleteStudent(req.params.id);
    if (result.error) {
      return res.status(result.status).send({ message: result.error });
    }
    res.send(result.data);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

module.exports = router;
