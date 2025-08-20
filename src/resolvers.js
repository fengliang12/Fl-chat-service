import { OpenAI } from "openai";
import {
  DEFAULT_MODEL,
  DEFAULT_TEMPERATURE,
  DEFAULT_MAX_TOKENS,
} from "../config/index";

// 直接从环境变量中获取API密钥
const getApiKey = () => {
  // 检查是否在Cloudflare Workers环境中
  if (
    typeof globalThis.env !== "undefined" &&
    globalThis.env.DEEPSEEK_API_KEY
  ) {
    return globalThis.env.DEEPSEEK_API_KEY;
  }
  return undefined;
};

// 创建解析器函数
const resolvers = {
  Query: {
    // 健康检查查询
    health: () => "OK",
  },
  Mutation: {
    // 聊天变更操作
    chat: async (_, { messages, model, temperature, maxTokens }) => {
      try {
        // 获取API密钥
        const apiKey = getApiKey();

        // 检查API密钥是否存在
        if (!apiKey) {
          throw new Error("DEEPSEEK_API_KEY 环境变量未设置");
        }

        // 创建OpenAI客户端，但使用DeepSeek API
        const openai = new OpenAI({
          apiKey: apiKey,
          baseURL: "https://api.deepseek.com",
        });

        // 调用DeepSeek API（通过OpenAI SDK）
        const completion = await openai.chat.completions.create({
          model: model || DEFAULT_MODEL,
          messages: messages,
          temperature:
            temperature !== undefined ? temperature : DEFAULT_TEMPERATURE,
          max_tokens: maxTokens || DEFAULT_MAX_TOKENS,
          stream: false,
        });

        return completion;
      } catch (error) {
        console.error("Error calling DeepSeek API:", error);
        throw new Error(`Failed to get chat completion: ${error.message}`);
      }
    },
  },
};

export { resolvers };
