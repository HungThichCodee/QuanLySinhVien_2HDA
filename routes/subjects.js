var express = require('express');
var router = express.Router();
let subjectController = require('../controllers/subjects')
const { checkLogin, checkRole } = require("../utils/authHandler");

router.get('/', async function (req, res, next) {
  let filter = { isDeleted: false };
  if (req.query.name) filter.$or = [
    { name: { $regex: req.query.name, $options: 'i' } },
    { subjectCode: { $regex: req.query.name, $options: 'i' } }
  ];
  let data = await subjectController.FindAllSubjects(filter);
  res.send(data);
});
router.get('/:id', async function (req, res, next) {
  try {
    let result = await subjectController.FindSubjectById(req.params.id);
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
    let newItem = await subjectController.CreateASubject(
      req.body.name, req.body.subjectCode, req.body.credits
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
    let result = await subjectController.UpdateSubject(req.params.id, req.body)
    res.send(result)
  } catch (error) {
    res.status(404).send({
      message: error.message
    })
  }
})
router.delete('/:id', checkLogin, checkRole("ADMIN"), async function (req, res) {
  try {
    let result = await subjectController.SoftDeleteSubject(req.params.id)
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
