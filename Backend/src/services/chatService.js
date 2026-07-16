const Chat = require('../models/Chat');
const ChatMemory = require('../models/ChatMemory');
const ragService = require('../ai/rag/ragService');
const AppError = require('../utils/AppError');

class ChatService {
  async createConversation(userId, { title, farmId }) {
    return Chat.create({ userId, title: title || 'New Conversation', farmId });
  }

  async getConversations(userId) {
    return Chat.find({ userId, status: 'active' }).sort({ updatedAt: -1 });
  }

  async getConversation(userId, chatId) {
    const chat = await Chat.findOne({ _id: chatId, userId });
    if (!chat) throw new AppError('Conversation not found', 404);
    return chat;
  }

  async sendMessage(userId, chatId, message, userContext = {}) {
    let chat;
    if (chatId) {
      chat = await this.getConversation(userId, chatId);
    } else {
      chat = await this.createConversation(userId, { title: message.slice(0, 50) });
    }

    chat.messages.push({ role: 'user', content: message });
    const history = chat.messages.slice(-10);
    console.log(userContext,"userContext")
    const response = await ragService.query({
      question: message,
      userContext: { userId, ...userContext },
      history,
      sources: ['knowledge', 'schemes'],
    });

    chat.messages.push({
      role: 'assistant',
      content: response.summary || response.detailedExplanation,
      structured: response,
      sources: response.sources,
    });

    if (chat.messages.length === 2) {
      chat.title = message.slice(0, 60);
    }
    await chat.save();

    await ChatMemory.create({
      userId,
      sessionId: chat._id.toString(),
      prompt: message,
      context: userContext,
      retrievedDocuments: response.sources,
      response,
    });

    return { chat, response };
  }

  async deleteConversation(userId, chatId) {
    await Chat.findOneAndUpdate({ _id: chatId, userId }, { status: 'archived' });
  }
}

module.exports = new ChatService();
