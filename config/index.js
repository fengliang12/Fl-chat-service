/**
 * DeepSeek API 配置文件
 */

// 在Cloudflare Workers环境中，环境变量通过全局env对象访问
export const DEEPSEEK_API_KEY =
  typeof env !== "undefined" ? env.DEEPSEEK_API_KEY : undefined;

// 其他配置项可以在这里添加
export const DEFAULT_MODEL = "deepseek-chat";
export const DEFAULT_TEMPERATURE = 0.7;
export const DEFAULT_MAX_TOKENS = 1000;
