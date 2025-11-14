const express = require('express');
const router = express.Router();
const {
  getCommentsByPostId,
  createComment
} = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

// 公共路由：获取某篇博客的评论
router.get('/:postId/comments', getCommentsByPostId);

// 受保护路由：添加评论
router.post('/:postId/comments', protect, createComment);

module.exports = router;