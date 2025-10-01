const Joi = require('joi');

const registerSchema = Joi.object({
  name: Joi.string().trim().required(),
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().min(8).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().required(),
});

const editProfileSchema = Joi.object({
  name: Joi.string().trim(),
  email: Joi.string().email().lowercase(),
  password: Joi.string().min(8),
});

const messageSchema = Joi.object({
  message: Joi.string().required(),
});

module.exports = {
  registerSchema,
  loginSchema,
  editProfileSchema,
  messageSchema,
};
