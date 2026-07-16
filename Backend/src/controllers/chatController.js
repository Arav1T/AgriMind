const chatService = require('../services/chatService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.getConversations = asyncHandler(async (req, res) => {
  const chats = await chatService.getConversations(req.user.id);
  return ApiResponse.success(res, 'Conversations retrieved', chats);
});

exports.getConversation = asyncHandler(async (req, res) => {
  const chat = await chatService.getConversation(req.user.id, req.params.id);
  return ApiResponse.success(res, 'Conversation retrieved', chat);
});

exports.sendMessage = asyncHandler(async (req, res) => {
  const { message, chatId, context } = req.body;
  const result = await chatService.sendMessage(req.user.id, chatId, message, context);
  return ApiResponse.success(res, 'Message sent', result);
});

exports.createConversation = asyncHandler(async (req, res) => {
  const chat = await chatService.createConversation(req.user.id, req.body);
  return ApiResponse.success(res, 'Conversation created', chat, {}, 201);
});

exports.deleteConversation = asyncHandler(async (req, res) => {
  await chatService.deleteConversation(req.user.id, req.params.id);
  return ApiResponse.success(res, 'Conversation archived');
});
