const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");
const {
  MessagesAnnotation,
  START,
  END,
  StateGraph,
} = require("@langchain/langgraph");

// Define the state using MessagesAnnotation
const State = MessagesAnnotation;

// Initialize the model with API key (you'll need to set this)
const model = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-pro",
  temperature: 0.7,
});

// Chatbot node function
async function chatbotNode(state) {
  try {
    console.log("Current Messages:", state.messages[0].content);
    const response = await model.invoke(state.messages[0].content);
    console.log("LLM Response:", response.content);
    return {
      messages: [...state.messages, response.content],
    };
  } catch (error) {
    console.error("Error in chatbot node:", error);
    throw error;
  }
}

// Create the state graph
const graph = new StateGraph(State) // Use the State definition
  .addNode("chatbot", chatbotNode)
  .addEdge(START, "chatbot")
  .addEdge("chatbot", END);

// Compile the graph
const app = graph.compile();

// Run the workflow
async function runWorkflow() {
  try {
    const inputs = {
      messages: [{ role: "user", content: "Hello, how are you?" }],
    };
    const finalState = await app.invoke(inputs);
    console.log("Final State:", JSON.stringify(finalState, null, 2));
    return finalState;
  } catch (error) {
    console.error("Error running workflow:", error);
    throw error;
  }
}

// Execute the workflow
runWorkflow()
  .then((res) => {
    console.log("Workflow completed successfully:", res);
  })
  .catch((err) => {
    console.error("Error running workflow:", err);
  });
