const express = require('express');
const router = express.Router();
const { submitMessage } = require('../controllers/messageController');

// 提交联系消息（公共路由）
router.post('/contact', submitMessage);

module.exports = router;