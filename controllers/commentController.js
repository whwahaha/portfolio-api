const Comment = require('../models/Comment');
const BlogPost = require('../models/BlogPost');

// @desc    获取某篇博客的所有评论
// @route   GET /api/blog/:postId/comments
// @access  Public
exports.getCommentsByPostId = async (req, res, next) => {
  try {
    const comments = await Comment.find({ post: req.params.postId })
      .populate('author', 'username')
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (error) {
    next(error);
  }
};

// @desc    为博客添加评论
// @route   POST /api/blog/:postId/comments
// @access  Protected
exports.createComment = async (req, res, next) => {
  try {
    const { body } = req.body;
    const postId = req.params.postId;

    // 验证博客是否存在
    const blogPost = await BlogPost.findById(postId);
    if (!blogPost) {
      res.status(404);
      throw new Error('Blog post not found');
    }

    if (!body) {
      res.status(400);
      throw new Error('Please provide a comment');
    }

    const comment = await Comment.create({
      body,
      author: req.user._id,
      post: postId
    });

    // 返回评论（含作者用户名）
    const populatedComment = await Comment.findById(comment._id).populate('author', 'username');
    res.status(201).json(populatedComment);
  } catch (error) {
    next(error);
  }
};