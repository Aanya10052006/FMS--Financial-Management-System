const express = require('express');
const { saveUser, fetchUser } = require('../controllers/userController');

const router = express.Router();

router.post('/', saveUser);
router.get('/', fetchUser);

module.exports = router;
