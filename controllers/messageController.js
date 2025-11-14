const Message = require('../models/Message');

// @desc    提交联系消息
// @route   POST /api/contact
// @access  Public
exports.submitMessage = async (req, res, next) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      res.status(400);
      throw new Error('Please provide all required fields (name, email, message)');
    }

    const messageDoc = await Message.create({
      name,
      email,
      message
    });

    res.status(201).json({ message: 'Message sent successfully', data: messageDoc });
  } catch (error) {
    next(error);
  }
};