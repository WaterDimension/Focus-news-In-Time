import { z } from "zod";
import { createJsonMessage, createTextMessage } from "../anthropic/messages.js";
import { buildAgentContext } from "./contextBuilder.js";
import { PLANNER_SYSTEM_PROMPT, EVALUATOR_SYSTEM_PROMPT } from "./prompts.js";
import { runReactLoop } from "./reactLoop.js";

const PlanSchema = z.object({
  goal: z.string(),
  steps: z.array(z.object({ id: z.number(), title: z.string(), instruction: z.string(), expectedEvidence: z.string().optional() })),
  successCriteria: z.array(z.string()),
});

const EvalSchema = z.object({
  satisfied: z.boolean(),
  missing: z.array(z.string()),
  finalAnswer: z.string(),
});

export async function runPlanAndExecute(userInput: string): Promise<string> {
  const context = await buildAgentContext(userInput);
  const plan = await createJsonMessage({
    system: PLANNER_SYSTEM_PROMPT,
    user: `User goal: ${userInput}\nReturn JSON: {"goal": string, "steps": [{"id": number, "title": string, "instruction": string, "expectedEvidence"?: string}], "successCriteria": string[]}`,
    schema: PlanSchema,
  });

  const stepOutputs: string[] = [];
  for (const step of plan.steps) {
    const output = await runReactLoop(`${context}\n\nExecute plan step ${step.id}: ${step.title}\n${step.instruction}\nExpected evidence: ${step.expectedEvidence ?? "n/a"}`);
    stepOutputs.push(`## Step ${step.id}: ${step.title}\n${output}`);
  }

  const evaluation = await createJsonMessage({
    system: EVALUATOR_SYSTEM_PROMPT,
    user: `Original goal: ${userInput}\nSuccess criteria: ${plan.successCriteria.join("; ")}\nStep outputs:\n${stepOutputs.join("\n\n")}\nReturn JSON: {"satisfied": boolean, "missing": string[], "finalAnswer": string}`,
    schema: EvalSchema,
  });

  if (evaluation.satisfied) return evaluation.finalAnswer;
  const repair = await createTextMessage({
    system: context,
    user: `The plan execution missed: ${evaluation.missing.join("; ")}\nOriginal goal: ${userInput}\nStep outputs:\n${stepOutputs.join("\n\n")}\nProduce the best final answer and clearly state any limitations.`,
    useThinking: true,
  });
  return repair;
}
