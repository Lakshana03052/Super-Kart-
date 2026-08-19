import { electronicAgent } from "./electronicagent.js";
import { foodAgent } from "./foodagent.js";
import { beautyAgent } from "./beautyagent.js";
import { householdAgent } from "./householdagent.js";

export const agents = [electronicAgent, foodAgent, beautyAgent, householdAgent];
const API_URL = "https://vibe-proxy-gqv4.onrender.com/v1/chat/completions";

export function findAgent(message, enabledIds) {
  const words = message.toLowerCase();
  return agents.find((agent) => enabledIds.has(agent.id) && agent.keywords.some((keyword) => words.includes(keyword)));
}

export async function askAgent(agent, userMessage) {
  const prompt = `${agent.prompt}\n\nUser's shopping request: ${userMessage}`;
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer sk-vibe-summer-2026" },
    body: JSON.stringify({ model: "class-chat-model", messages: [{ role: "user", content: prompt }] })
  });
  if (!response.ok) throw new Error(`API returned ${response.status}`);
  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error("The agent returned an empty answer");
  return content;
}