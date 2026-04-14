var express = require('express');
var router = express.Router();
let classController = require('../controllers/classes')
const { checkLogin, checkRole } = require("../utils/authHandler");

router.get('/trash', checkLogin, checkRole("ADMIN"), async function (req, res, next) {
  let data = await classController.FindTrashClasses();
  res.send(data);
});
router.put('/:id/restore', checkLogin, checkRole("ADMIN"), async function (req, res) {
  try {
    let result = await classController.RestoreClass(req.params.id);
    if (!result) {
      return res.status(404).send({ message: "id not found" });
    }
    res.send(result);
  } catch (err) {
    res.status(404).send({ message: err.message });
  }
});
router.get('/', async function (req, res, next) {
  let filter = { isDeleted: false };
  if (req.query.name) filter.name = { $regex: req.query.name, $options: 'i' };
  let data = await classController.FindAllClasses(filter);
  res.send(data);
});
router.get('/:id', async function (req, res, next) {
  try {
    let result = await classController.FindClassById(req.params.id);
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
    let newItem = await classController.CreateAClass(
      req.body.name, req.body.department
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
    let result = await classController.UpdateClass(req.params.id, req.body)
    res.send(result)
  } catch (error) {
    res.status(404).send({
      message: error.message
    })
  }
})
router.delete('/:id', checkLogin, checkRole("ADMIN"), async function (req, res) {
  try {
    let result = await classController.SoftDeleteClass(req.params.id)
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
