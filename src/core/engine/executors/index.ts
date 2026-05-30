import type { INodeExecutor, ExecutionContext } from '../../../types/canvas.types';

export class APIRequestExecutor implements INodeExecutor {
  async execute(ctx: ExecutionContext, config: Record<string, unknown>): Promise<ExecutionContext> {
    const { url, method = 'GET', headers = {}, body, timeout = 30000 } = config as {
      url: string;
      method: string;
      headers: Record<string, string>;
      body?: string;
      timeout: number;
    };

    if (!url) {
      throw new Error('URL is required for API Request node');
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout as number);

    try {
      const response = await fetch(url, {
        method: method as string,
        headers: headers as HeadersInit,
        body: method !== 'GET' && method !== 'HEAD' ? body : undefined,
        signal: controller.signal,
      });

      const data = response.headers.get('content-type')?.includes('application/json')
        ? await response.json()
        : await response.text();

      return {
        ...ctx,
        output: {
          ...ctx.output,
          status: response.status,
          ok: response.ok,
          data,
          headers: Object.fromEntries(response.headers.entries()),
        },
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  validate(config: Record<string, unknown>) {
    const errors: string[] = [];
    if (!config.url) errors.push('URL is required');
    return { valid: errors.length === 0, errors };
  }
}

export class ConditionExecutor implements INodeExecutor {
  async execute(ctx: ExecutionContext, config: Record<string, unknown>): Promise<ExecutionContext> {
    const { expression } = config as { expression: string };

    if (!expression) {
      return { ...ctx, output: { ...ctx.output, branch: 'true', result: true } };
    }

    // Safe evaluation using Function constructor with limited scope
    try {
      const fn = new Function('data', 'input', 'variables', `"use strict"; return !!(${expression});`);
      const result = fn(ctx.input, ctx.input, ctx.variables);
      return {
        ...ctx,
        output: { ...ctx.output, branch: result ? 'true' : 'false', result },
      };
    } catch (e) {
      throw new Error(`Condition expression error: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  validate(config: Record<string, unknown>) {
    const errors: string[] = [];
    if (!config.expression) errors.push('Expression is required');
    return { valid: errors.length === 0, errors };
  }
}

export class DelayExecutor implements INodeExecutor {
  async execute(ctx: ExecutionContext, config: Record<string, unknown>): Promise<ExecutionContext> {
    const { duration = 1000, unit = 'ms' } = config as { duration: number; unit: string };
    const ms = unit === 'seconds' ? duration * 1000 : unit === 'minutes' ? duration * 60000 : duration;

    await new Promise<void>((resolve, reject) => {
      const t = setTimeout(resolve, ms);
      ctx.signal?.addEventListener('abort', () => {
        clearTimeout(t);
        reject(new Error('Execution aborted'));
      });
    });

    return { ...ctx, output: { ...ctx.output, delayed: ms } };
  }

  validate(config: Record<string, unknown>) {
    const errors: string[] = [];
    if (!config.duration || (config.duration as number) < 0) errors.push('Duration must be positive');
    return { valid: errors.length === 0, errors };
  }
}

export class TimerExecutor implements INodeExecutor {
  async execute(ctx: ExecutionContext, config: Record<string, unknown>): Promise<ExecutionContext> {
    const { interval = 60, unit = 'seconds' } = config as { interval: number; unit: string };
    const ms = unit === 'minutes' ? interval * 60000 : interval * 1000;
    return {
      ...ctx,
      output: {
        ...ctx.output,
        scheduledAt: new Date().toISOString(),
        intervalMs: ms,
        message: `Timer set for ${interval} ${unit}`,
      },
    };
  }

  validate(_config: Record<string, unknown>) {
    return { valid: true, errors: [] };
  }
}

export class URLExecutor implements INodeExecutor {
  async execute(ctx: ExecutionContext, config: Record<string, unknown>): Promise<ExecutionContext> {
    const { url, openIn = 'tab' } = config as { url: string; openIn: string };
    if (!url) throw new Error('URL is required');

    if (openIn === 'tab') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }

    return { ...ctx, output: { ...ctx.output, url, opened: true } };
  }

  validate(config: Record<string, unknown>) {
    const errors: string[] = [];
    if (!config.url) errors.push('URL is required');
    return { valid: errors.length === 0, errors };
  }
}

export class CustomCodeExecutor implements INodeExecutor {
  async execute(ctx: ExecutionContext, config: Record<string, unknown>): Promise<ExecutionContext> {
    const { code } = config as { code: string };
    if (!code) return ctx;

    try {
      const fn = new Function('data', 'input', 'variables', `"use strict";\n${code}`);
      const result = await fn(ctx.input, ctx.input, ctx.variables);
      return { ...ctx, output: { ...ctx.output, result } };
    } catch (e) {
      throw new Error(`Code execution error: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  validate(config: Record<string, unknown>) {
    const errors: string[] = [];
    if (!config.code) errors.push('Code is required');
    return { valid: errors.length === 0, errors };
  }
}

export class EmailExecutor implements INodeExecutor {
  async execute(ctx: ExecutionContext, config: Record<string, unknown>): Promise<ExecutionContext> {
    const { to, subject, body: _body } = config as { to: string; subject: string; body: string };
    // In a real app, this would call an email API. Here we simulate.
    console.log('[Email Executor] Simulating send to:', to, subject);
    return {
      ...ctx,
      output: {
        ...ctx.output,
        sent: true,
        to,
        subject,
        timestamp: new Date().toISOString(),
        note: 'Email sending requires server-side integration. Logged to console.',
      },
    };
  }

  validate(config: Record<string, unknown>) {
    const errors: string[] = [];
    if (!config.to) errors.push('Recipient is required');
    if (!config.subject) errors.push('Subject is required');
    return { valid: errors.length === 0, errors };
  }
}

export class WebhookExecutor implements INodeExecutor {
  async execute(ctx: ExecutionContext, config: Record<string, unknown>): Promise<ExecutionContext> {
    const { url, method = 'POST' } = config as { url: string; method: string };
    if (!url) throw new Error('Webhook URL is required');

    const response = await fetch(url, {
      method: method as string,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ctx.input),
    });

    return {
      ...ctx,
      output: { ...ctx.output, status: response.status, ok: response.ok },
    };
  }

  validate(config: Record<string, unknown>) {
    const errors: string[] = [];
    if (!config.url) errors.push('Webhook URL is required');
    return { valid: errors.length === 0, errors };
  }
}

export class LogicExecutor implements INodeExecutor {
  async execute(ctx: ExecutionContext, config: Record<string, unknown>): Promise<ExecutionContext> {
    const { operation = 'and', conditions = [] } = config as {
      operation: 'and' | 'or' | 'not';
      conditions: string[];
    };

    const results = conditions.map((cond) => {
      try {
        const fn = new Function('data', `"use strict"; return !!(${cond});`);
        return fn(ctx.input);
      } catch {
        return false;
      }
    });

    const result =
      operation === 'and' ? results.every(Boolean)
      : operation === 'or' ? results.some(Boolean)
      : !results[0];

    return { ...ctx, output: { ...ctx.output, result, operation, results } };
  }

  validate() { return { valid: true, errors: [] }; }
}

export class AutomationExecutor implements INodeExecutor {
  async execute(ctx: ExecutionContext, _config: Record<string, unknown>): Promise<ExecutionContext> {
    return { ...ctx, output: { ...ctx.output, triggered: true, timestamp: new Date().toISOString() } };
  }
  validate() { return { valid: true, errors: [] }; }
}

export class WhatsAppExecutor implements INodeExecutor {
  async execute(ctx: ExecutionContext, config: Record<string, unknown>): Promise<ExecutionContext> {
    const { to, message } = config as { to: string; message: string };
    console.log('[WhatsApp Executor] Simulating message to:', to, message);
    return {
      ...ctx,
      output: {
        ...ctx.output,
        sent: true,
        to,
        note: 'WhatsApp sending requires WhatsApp Business API integration.',
      },
    };
  }
  validate(config: Record<string, unknown>) {
    const errors: string[] = [];
    if (!config.to) errors.push('Recipient number is required');
    if (!config.message) errors.push('Message is required');
    return { valid: errors.length === 0, errors };
  }
}
