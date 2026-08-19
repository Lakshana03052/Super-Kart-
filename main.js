import { agents, findAgent, askAgent } from "./orchestrator.js";

const agentList = document.querySelector("#agent-list");
const messages = document.querySelector("#chat-messages");
const traceList = document.querySelector("#trace-list");
const form = document.querySelector("#chat-form");
const input = document.querySelector("#message-input");
const count = document.querySelector("#agent-count");
const traceStatus = document.querySelector("#trace-status");
const refreshButton = document.querySelector("#refresh-button");
const enabledIds = new Set(agents.map((agent) => agent.id));
let lastRequest = null;

function renderAgents() {
  agentList.innerHTML = agents.map((agent) => `<div class="agent-card ${enabledIds.has(agent.id) ? "" : "is-off"}">
    <span class="agent-avatar" style="background:${agent.color}">${agent.icon}</span>
    <div><div class="agent-name">${agent.shortName}</div><div class="agent-role">${agent.role}</div></div>
    <button class="toggle ${enabledIds.has(agent.id) ? "is-on" : ""}" data-agent="${agent.id}" aria-label="Turn ${agent.name} ${enabledIds.has(agent.id) ? "off" : "on"}" aria-pressed="${enabledIds.has(agent.id)}"></button>
  </div>`).join("");
  count.textContent = `${enabledIds.size}/4`;
}

function addMessage(content, type, label, retry) {
  const wrapper = document.createElement("div");
  wrapper.className = `message ${type}`;
  wrapper.innerHTML = `<div class="message-bubble"></div><div class="message-meta">${label}</div>`;
  wrapper.querySelector(".message-bubble").textContent = content;
  if (retry) {
    const button = document.createElement("button");
    button.className = "retry-button";
    button.type = "button";
    button.textContent = "↻ Retry call";
    button.addEventListener("click", () => runRequest(lastRequest.message, lastRequest.agent));
    wrapper.append(button);
  }
  messages.append(wrapper);
  messages.scrollTop = messages.scrollHeight;
  return wrapper;
}

function addTrace(label, detail, state = "") {
  const item = document.createElement("div");
  item.className = `trace-item ${state}`;
  item.innerHTML = `<span class="trace-icon">${state === "success" ? "✓" : state === "error" ? "!" : "•"}</span><div><div class="trace-label">${label}</div><div class="trace-detail">${detail}</div></div>`;
  traceList.append(item);
  traceStatus.textContent = detail;
}

async function runRequest(message, agent) {
  lastRequest = { message, agent };
  addTrace("Agent call", `Calling ${agent.name}...`);
  const loading = addMessage("I’m checking the shelves and comparing picks...", "agent", agent.name);
  try {
    const answer = await askAgent(agent, message);
    loading.remove();
    addMessage(answer, "agent", `${agent.icon} ${agent.name}`);
    addTrace("Recommendation ready", `${agent.name} reached successfully`, "success");
  } catch (error) {
    loading.remove();
    addMessage("My shopping signal got a little fuzzy. Let’s try that call again!", "agent", `${agent.name} · call failed`, true);
    addTrace("Call needs a retry", error.message, "error");
  }
}

agentList.addEventListener("click", (event) => {
  const button = event.target.closest(".toggle");
  if (!button) return;
  const id = button.dataset.agent;
  enabledIds.has(id) ? enabledIds.delete(id) : enabledIds.add(id);
  renderAgents();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = input.value.trim();
  if (!message) return;
  const agent = findAgent(message, enabledIds);
  addMessage(message, "user", "You");
  input.value = "";
  addTrace("Orchestrator", "Scanning keywords and agent availability...");
  if (!agent) {
    addMessage(enabledIds.size ? "I’m not sure which aisle this belongs to yet. Try naming the item, like “headphones”, “coffee”, “face cream”, or “laundry detergent”." : "All aisle agents are off right now. Switch one on and I’ll get shopping!", "agent", "Super-Kart! · orchestrator");
    addTrace("No route found", "No enabled agent matched this request", "error");
    return;
  }
  addTrace("Route found", `${agent.name} triggered by aisle keywords`, "success");
  await runRequest(message, agent);
});

document.querySelector("#buy-button").addEventListener("click", () => {
  addMessage("Your basket is reserved! Tell me what you want to buy and I’ll keep the best picks in mind. 🛒", "agent", "Super-Kart! · basket");
  addTrace("Basket action", "BUY button clicked successfully", "success");
});

refreshButton.addEventListener("click", () => {
  messages.replaceChildren();
  traceList.replaceChildren();
  input.value = "";
  lastRequest = null;
  traceStatus.textContent = "Waiting for a shopping mission";
  addMessage("Hi! I’m Super-Kart, your cheerful shopping orchestrator. What are we finding today?", "agent", "Super-Kart! · ready");
  input.focus();
});

renderAgents();
addMessage("Hi! I’m Super-Kart, your cheerful shopping orchestrator. What are we finding today?", "agent", "Super-Kart! · ready");