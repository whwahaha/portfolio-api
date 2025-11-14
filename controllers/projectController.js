const Project = require('../models/Project');

// @desc    获取所有项目
// @route   GET /api/projects
// @access  Public
exports.getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find();
    res.json(projects);
  } catch (error) {
    next(error);
  }
};

// @desc    获取单个项目
// @route   GET /api/projects/:id
// @access  Public
exports.getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }
    res.json(project);
  } catch (error) {
    next(error);
  }
};

// @desc    创建新项目
// @route   POST /api/projects
// @access  Protected
exports.createProject = async (req, res, next) => {
  try {
    const { title, description, imageUrl, repoUrl, liveUrl } = req.body;

    // 验证必填字段
    if (!title || !description) {
      res.status(400);
      throw new Error('Please provide title and description');
    }

    // 创建项目（关联当前登录用户）
    const project = await Project.create({
      title,
      description,
      imageUrl: imageUrl || '',
      repoUrl: repoUrl || '',
      liveUrl: liveUrl || '',
      user: req.user._id
    });

    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
};

// @desc    更新项目
// @route   PUT /api/projects/:id
// @access  Protected
exports.updateProject = async (req, res, next) => {
  try {
    const { title, description, imageUrl, repoUrl, liveUrl } = req.body;
    let project = await Project.findById(req.params.id);

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    // 更新项目（仅管理员可操作，此处简化为登录用户即可）
    project = await Project.findByIdAndUpdate(
      req.params.id,
      { title, description, imageUrl, repoUrl, liveUrl },
      { new: true, runValidators: true }
    );

    res.json(project);
  } catch (error) {
    next(error);
  }
};

// @desc    删除项目
// @route   DELETE /api/projects/:id
// @access  Protected
exports.deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    await project.deleteOne();
    res.json({ message: 'Project removed' });
  } catch (error) {
    next(error);
  }
};