# Super-Kart!

A playful, single-page multi-agent shopping assistant. Open `index.html` in a browser, enable the aisles you want, and ask for a product recommendation.

The app uses keyword routing to send requests to the Electronics, Food, Beauty, or Household agent. Each agent is kept in its own module, while `orchestrator.js` owns routing and the chat API request.
