var express = require('express');
var router = express.Router();
let semesterController = require('../controllers/semesters')
const { checkLogin, checkRole } = require("../utils/authHandler");

router.get('/', async function (req, res, next) {
  let filter = { isDeleted: false };
  if (req.query.name) filter.name = { $regex: req.query.name, $options: 'i' };
  let data = await semesterController.FindAllSemesters(filter);
  res.send(data);
});
router.get('/:id', async function (req, res, next) {
  try {
    let result = await semesterController.FindSemesterById(req.params.id);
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
    let newItem = await semesterController.CreateASemester(
      req.body.name, req.body.startDate, req.body.endDate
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
    let result = await semesterController.UpdateSemester(req.params.id, req.body)
    res.send(result)
  } catch (error) {
    res.status(404).send({
      message: error.message
    })
  }
})
router.delete('/:id', checkLogin, checkRole("ADMIN"), async function (req, res) {
  try {
    let result = await semesterController.SoftDeleteSemester(req.params.id)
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
})

module.exports = router;
