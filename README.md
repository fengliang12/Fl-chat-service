# DeepSeek API 中转服务

这是一个使用Cloudflare Workers构建的DeepSeek API中转服务。它可以作为前端应用与DeepSeek API之间的中间层，帮助隐藏API密钥、处理请求限制、添加自定义逻辑等。

## 功能特点

- DeepSeek API请求转发
- 跨域资源共享(CORS)支持
- 错误处理和日志记录
- 使用配置文件中的固定API密钥

## 项目结构

```
├── src/
│   ├── index.js      # Worker主要代码，包含DeepSeek API中转逻辑
│   └── config.js     # 配置文件，包含DeepSeek API密钥和其他设置
├── wrangler.toml     # Cloudflare Workers配置文件
├── package.json      # 项目依赖和脚本
└── README.md         # 项目说明文档
```

## 开发指南

### 前提条件

- Node.js (推荐v16或更高版本)
- npm或yarn
- Cloudflare账户

### 安装依赖

```bash
npm install
```

### 本地开发

```bash
npm run dev
```

这将启动一个本地开发服务器，通常在`http://localhost:8787`。

### 部署到Cloudflare

首先，确保你已经登录到Cloudflare CLI：

```bash
npx wrangler login
```

然后部署Worker：

```bash
npm run deploy
```

## API使用说明

### 发送聊天请求

**端点**: `/api/chat`

**方法**: `POST`

**请求头**:
- `Content-Type: application/json`

**请求体**:
```json
{
  "model": "deepseek-chat",
  "messages": [
    {"role": "system", "content": "你是一个有用的助手。"},
    {"role": "user", "content": "你好，请介绍一下自己。"}
  ],
  "temperature": 0.7,
  "max_tokens": 1000
}
```

**响应**:
```json
{
  "id": "chatcmpl-123",
  "object": "chat.completion",
  "created": 1677858242,
  "model": "deepseek-chat",
  "usage": {
    "prompt_tokens": 13,
    "completion_tokens": 46,
    "total_tokens": 59
  },
  "choices": [
    {
      "message": {
        "role": "assistant",
        "content": "你好！我是一个AI助手，由DeepSeek开发。我可以回答问题、提供信息、帮助完成各种任务。我的知识库有一定的限制，但我会尽力提供准确和有用的回答。有什么我可以帮助你的吗？"
      },
      "finish_reason": "stop",
      "index": 0
    }
  ]
}
```

### 健康检查

**端点**: `/api/health`

**方法**: `GET`

**响应**:
```json
{
  "status": "ok"
}
```

然后部署Worker：

```bash
npm run deploy
```

## 在前端应用中使用

> 注意：API密钥现在已在服务器端的配置文件中设置，不再需要从客户端传递。

以下是在React应用中使用此中转服务的示例代码：

```javascript
async function callChatAPI(messages) {
  try {
    const response = await fetch('https://your-worker-url.workers.dev/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: messages,
        temperature: 0.7,
        max_tokens: 1000
      })
    });
    
    if (!response.ok) {
      throw new Error(`API请求失败: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('调用聊天API时出错:', error);
    throw error;
  }
}

// 使用示例
async function handleUserMessage(userMessage) {
  const messages = [
    { role: 'system', content: '你是一个有用的助手。' },
    { role: 'user', content: userMessage }
  ];
  
  try {
    const response = await callChatAPI(messages);
    const assistantMessage = response.choices[0].message.content;
    return assistantMessage;
  } catch (error) {
    return '抱歉，处理您的请求时出错。';
  }
}
```

## 自定义和扩展

你可以根据需要扩展此中转服务的功能：

1. **添加请求限制**：使用Cloudflare Workers的KV存储来实现API请求限制。

2. **缓存常见请求**：对于频繁的相同请求，可以实现缓存机制以减少API调用。

3. **添加自定义逻辑**：在转发请求前后添加自定义处理逻辑，如内容过滤、提示词增强等。

4. **支持流式响应**：实现对DeepSeek流式API的支持，以实现打字机效果。

5. **多模型支持**：扩展支持其他AI模型API，如OpenAI、Anthropic Claude、Google Gemini等。


```

响应示例：

```json
{
  "messages": [
    {
      "id": "1629384756000",
      "text": "你好！",
      "sender": "用户1",
      "timestamp": "2023-09-04T12:34:56.000Z"
    },
    {
      "id": "1629384856000",
      "text": "你好，有什么可以帮助你的？",
      "sender": "用户2",
      "timestamp": "2023-09-04T12:36:56.000Z"
    }
  ]
}
```

### 发送新消息

```
POST /api/messages
Content-Type: application/json

{
  "text": "这是一条新消息",
  "sender": "用户名" // 可选，默认为"Anonymous"
}
```

响应示例：

```json
{
  "message": {
    "id": "1629384956000",
    "text": "这是一条新消息",
    "sender": "用户名",
    "timestamp": "2023-09-04T12:38:56.000Z"
  }
}
```

## 自定义和扩展

### 使用KV存储

当前实现使用内存存储消息，这意味着当Worker重启时消息会丢失。在生产环境中，你应该使用Cloudflare KV或D1数据库来持久化存储消息。

要使用KV存储，首先创建一个KV命名空间：

```bash
npx wrangler kv:namespace create CHAT_MESSAGES
```

然后在`wrangler.toml`中添加配置：

```toml
[[kv_namespaces]]
binding = "CHAT_MESSAGES"
id = "你的KV命名空间ID"
```

### 添加身份验证

对于生产环境，你可能需要添加身份验证来保护API。可以考虑使用JWT、API密钥或与Cloudflare Access集成。

## 许可证

MIT