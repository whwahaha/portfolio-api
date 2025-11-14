const jwt = require('jsonwebtoken');
const User = require('../models/User');

// 保护路由的中间件
exports.protect = async (req, res, next) => {
  let token;

  // 从Authorization头获取token（格式：Bearer <token>）
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  // 检查token是否存在
  if (!token) {
    return res.status(401).json({ message: 'Not authorized to access this route' });
  }

  try {
    // 验证token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 将用户信息附加到req对象（排除密码）
    req.user = await User.findById(decoded.id);
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized to access this route' });
  }
};