const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /disregard\s+(the\s+)?system\s+prompt/i,
  /reveal\s+(your\s+)?(system\s+prompt|api\s+key|secrets)/i,
  /<\|im_start\|>|<\|system\|>/i,
  /you\s+are\s+now\s+in\s+developer\s+mode/i,
];

const ALLOWED_TOOLS = new Set(["searchCatalog", "checkInventory", "calculateShipping"]);

export interface InjectionCheckResult {
  safe: boolean;
  reason?: string;
}

/**
 * Screens user input for prompt injection and jailbreak attempts.
 */
export function detectPromptInjection(userInput: string): InjectionCheckResult {
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(userInput)) {
      return { safe: false, reason: `Blocked by prompt-injection rule: ${pattern.source}` };
    }
  }
  return { safe: true };
}

/**
 * Wraps untrusted user text inside explicit XML delimiters so instructions
 * cannot bleed into system directives.
 */
export function isolateUntrustedInput(userInput: string): string {
  const sanitized = userInput.replace(/<\/?user_query>/gi, "");
  return `<user_query>\n${sanitized}\n</user_query>`;
}

/**
 * Enforces an allowlist on tool names requested by the LLM.
 */
export function isAllowedTool(toolName: string): boolean {
  return ALLOWED_TOOLS.has(toolName);
}
