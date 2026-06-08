import { EventEmitter } from "node:events";

export interface ServerEvent {
  type: string;
  payload: unknown;
  createdAt: string;
}

class AgnetEventBus extends EventEmitter {
  publish(type: string, payload: unknown): void {
    const event: ServerEvent = { type, payload, createdAt: new Date().toISOString() };
    this.emit("event", event);
  }
}

export const eventBus = new AgnetEventBus();
