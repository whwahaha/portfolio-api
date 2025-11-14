const BlogPost = require('../models/BlogPost');
const Comment = require('../models/Comment');

// @desc    获取所有博客文章（含作者用户名）
// @route   GET /api/blog
// @access  Public
exports.getBlogPosts = async (req, res, next) => {
  try {
    const blogPosts = await BlogPost.find()
      .populate('author', 'username') // 关联查询作者的用户名
      .sort({ createdAt: -1 }); // 按创建时间倒序排列

    res.json(blogPosts);
  } catch (error) {
    next(error);
  }
};

// @desc    获取单个博客文章（含作者和评论）
// @route   GET /api/blog/:id
// @access  Public
exports.getBlogPostById = async (req, res, next) => {
  try {
    const blogPost = await BlogPost.findById(req.params.id)
      .populate('author', 'username')
      .populate({
        path: 'comments',
        populate: { path: 'author', select: 'username' } // 评论关联作者用户名
      });

    if (!blogPost) {
      res.status(404);
      throw new Error('Blog post not found');
    }

    res.json(blogPost);
  } catch (error) {
    next(error);
  }
};

// @desc    创建博客文章
// @route   POST /api/blog
// @access  Protected
exports.createBlogPost = async (req, res, next) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      res.status(400);
      throw new Error('Please provide title and content');
    }

    const blogPost = await BlogPost.create({
      title,
      content,
      author: req.user._id
    });

    res.status(201).json(blogPost);
  } catch (error) {
    next(error);
  }
};

// @desc    更新博客文章（仅作者可操作）
// @route   PUT /api/blog/:id
// @access  Protected & Authorized
exports.updateBlogPost = async (req, res, next) => {
  try {
    const { title, content } = req.body;
    let blogPost = await BlogPost.findById(req.params.id);

    if (!blogPost) {
      res.status(404);
      throw new Error('Blog post not found');
    }

    // 验证是否为文章作者
    if (blogPost.author.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to update this post');
    }

    blogPost = await BlogPost.findByIdAndUpdate(
      req.params.id,
      { title, content },
      { new: true, runValidators: true }
    ).populate('author', 'username');

    res.json(blogPost);
  } catch (error) {
    next(error);
  }
};

// @desc    删除博客文章（仅作者可操作）
// @route   DELETE /api/blog/:id
// @access  Protected & Authorized
exports.deleteBlogPost = async (req, res, next) => {
  try {
    const blogPost = await BlogPost.findById(req.params.id);
    if (!blogPost) {
      res.status(404);
      throw new Error('Blog post not found');
    }

    // 验证是否为文章作者
    if (blogPost.author.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to delete this post');
    }

    // 删除文章的同时删除关联的评论
    await Comment.deleteMany({ post: req.params.id });
    await blogPost.deleteOne();

    res.json({ message: 'Blog post and associated comments removed' });
  } catch (error) {
    next(error);
  }
};