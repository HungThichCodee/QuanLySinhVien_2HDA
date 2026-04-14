var express = require('express');
var router = express.Router();
let departmentController = require('../controllers/departments')
const { checkLogin, checkRole } = require("../utils/authHandler");

router.get('/trash', checkLogin, checkRole("ADMIN"), async function (req, res, next) {
  let data = await departmentController.FindTrashDepartments();
  res.send(data);
});
router.put('/:id/restore', checkLogin, checkRole("ADMIN"), async function (req, res) {
  let result = await departmentController.RestoreDepartment(req.params.id);
  if (result.error) {
    return res.status(result.status).send({ message: result.error })
  }
  res.send(result.data)
});
router.get('/', async function (req, res, next) {
  let filter = { isDeleted: false };
  if (req.query.name) filter.name = { $regex: req.query.name, $options: 'i' };
  let data = await departmentController.FindAllDepartments(filter);
  res.send(data);
});
router.get('/:id', async function (req, res, next) {
  try {
    let result = await departmentController.FindDepartmentById(req.params.id);
    if (result) {
      res.send(result)
    } else {
      res.status(404).send({
        message: "ID NOT FOUND"
      })
    }
  } catch (error) {
    res.status(404).send({
      message: error.message
    })
  }
});
router.post('/', checkLogin, checkRole("ADMIN"), async function (req, res) {
  try {
    let newItem = await departmentController.CreateADepartment(
      req.body.name, req.body.description
    )
    res.send(newItem)
  } catch (error) {
    res.status(404).send({
      message: error.message
    })
  }
})
router.put('/:id', checkLogin, checkRole("ADMIN"), async function (req, res) {
  try {
    let result = await departmentController.UpdateDepartment(req.params.id, req.body)
    res.send(result)
  } catch (error) {
    res.status(404).send({
      message: error.message
    })
  }
})
router.delete('/:id', checkLogin, checkRole("ADMIN"), async function (req, res) {
  let result = await departmentController.SoftDeleteDepartment(req.params.id);
  if (result.error) {
    return res.status(result.status).send({ message: result.error })
  }
  res.send(result.data)
})

module.exports = router;
