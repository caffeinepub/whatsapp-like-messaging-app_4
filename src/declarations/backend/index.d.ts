import type { Actor, HttpAgent } from "@dfinity/agent";
import type { _SERVICE } from "./backend.did";

export { idlFactory } from "./backend.did";
export const canisterId: string;
export declare const createActor: (canisterId: string, options?: {
  agent?: HttpAgent;
  agentOptions?: import("@dfinity/agent").HttpAgentOptions;
  actorOptions?: import("@dfinity/agent").ActorConfig;
}) => Actor & _SERVICE;
