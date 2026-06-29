import 'dotenv/config';
import { ChatOpenRouter } from "@langchain/openrouter";

const model = new ChatOpenRouter({
    model: "cohere/north-mini-code:free",
    apiKey: process.env.OPENROUTER_API_KEY,
});

const planResponse = await model.invoke(
    `You are a helpful study coach. Produce a JSON array of 4-6 general
     study plan steps that would help someone build strong study habits.
     Respond ONLY with valid JSON, no explanation, no markdown formatting.
     Example format:
     ["Set specific goals for each session", "Use active recall instead of rereading", ...]`
);

let steps;
try {
    steps = JSON.parse(planResponse.content);
} catch (e) {
    console.error("Couldn't parse the plan as JSON. Raw response was:");
    console.error(planResponse.content);
    process.exit(1);
}

console.log("=== General Study Plan ===");
steps.forEach((step, i) => console.log(`${i + 1}. ${step}`));

const applications = [];
for (const step of steps) {
    const result = await model.invoke(
        `Here is a general study habit: "${step}".
         In 2-3 sentences, explain how to apply this specifically to studying math.
         Be concise and practical — no extra commentary, just the explanation.`
    );
    applications.push(result.content);
}

console.log("\n=== How to Apply This Plan to Studying Math ===\n");
steps.forEach((step, i) => {
    console.log(`Habit: ${step}`);
    console.log(`Applied to math: ${applications[i]}`);
    console.log("---");
});