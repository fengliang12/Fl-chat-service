// GraphQL schema定义
const typeDefs = /* GraphQL */ `
  type Message {
    role: String!
    content: String!
  }

  type ChatChoice {
    index: Int!
    message: Message!
    finish_reason: String
  }

  type Usage {
    prompt_tokens: Int!
    completion_tokens: Int!
    total_tokens: Int!
  }

  type ChatResponse {
    id: String!
    object: String!
    created: Int!
    model: String!
    choices: [ChatChoice!]!
    usage: Usage!
  }

  input MessageInput {
    role: String!
    content: String!
  }

  type Query {
    health: String!
  }

  type Mutation {
    chat(messages: [MessageInput!]!, model: String, temperature: Float, maxTokens: Int): ChatResponse!
  }
`;

export { typeDefs };