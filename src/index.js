/**
 * DeepSeek API GraphQL 服务 Worker
 */

import { createYoga, createSchema } from "graphql-yoga";
import { typeDefs } from "./schema.js";
import { resolvers } from "./resolvers.js";

// 声明全局env变量，使其在其他模块中可用
if (typeof globalThis.env === "undefined") {
  globalThis.env = {};
}

/**
 * 创建GraphQL Yoga实例
 */
// 创建GraphQL schema
const schema = createSchema({
  typeDefs,
  resolvers,
});

/**
 * 创建GraphQL Yoga实例
 */
const yoga = createYoga({
  schema,
  // 配置CORS
  cors: {
    origin: "*",
    methods: ["POST", "GET", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  },
  // 配置GraphQL路径
  graphqlEndpoint: "/api/graphql",
  // 启用GraphiQL界面
  graphiql: true,
  // 自定义错误处理
  maskedErrors: false,
  landingPage: false,
});

/**
 * 处理请求的主函数
 */
async function handleRequest(request, env, ctx) {
  // 将env对象设置为全局变量，使其在其他模块中可用
  globalThis.env = env;

  const url = new URL(request.url);
  const path = url.pathname;

  // 健康检查路由
  if (path === "/api/health") {
    return new Response(JSON.stringify({ status: "ok" }), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }

  // 处理GraphQL请求
  if (path === "/api/graphql") {
    return yoga.fetch(request);
  }

  // 404处理
  return new Response("Not Found", {
    status: 404,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

// 导出处理请求的函数
export default {
  async fetch(request, env, ctx) {
    return handleRequest(request, env, ctx);
  },
};

export { handleRequest };
