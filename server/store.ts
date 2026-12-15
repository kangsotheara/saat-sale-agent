// One private test thread per Page. Conditional writes serialize webhook and agent changes.
export type Media = {
  id: string;
  kind: string;
  mime?: string;
  pending?: string;
  attempts?: number;
  retryAt?: number;
  failed?: boolean;
};
export type Message = {
  id: string;
  mid?: string;
  at: number;
  out: boolean;
  text: string;
  media: Media[];
  seen?: boolean;
  status: string;
  reason?: string;
};
export type State = {
  session?: string;
  deviceMode?: "remember" | "temporary";
  deviceInvite?: { hash: string; until: number };
  inboxGrant?: { hash: string; until: number; expires: number };
  inboxSession?: { hash: string; expires: number };
  psid?: string;
  pair?: { digest: string; expires: number };
  lead?: any;
  referral?: any;
  messages: Message[];
  received?: number;
  verified?: number;
  lastWebhook?: number;
  connection?: any;
  read?: number;
  delivered?: number;
  deliveredIds?: string[];
  profileTried?: boolean;
};
export type Query = (
  sql: string,
  ...args: (string | number)[]
) => Promise<any[]>;
export type Objects = {
  put: (key: string, data: Uint8Array) => Promise<void>;
  get: (key: string) => Promise<Uint8Array>;
};
export async function store(query: Query, key: string) {
  await query(
    "CREATE TABLE IF NOT EXISTS messenger_test (scope TEXT PRIMARY KEY, revision INTEGER NOT NULL, body TEXT NOT NULL)",
  );
  await query(
    "INSERT INTO messenger_test(scope,revision,body) VALUES(?,0,?) ON CONFLICT(scope) DO NOTHING",
    key,
    JSON.stringify({ messages: [] }),
  );
  async function read() {
    const [row] = await query(
      "SELECT revision, body FROM messenger_test WHERE scope=?",
      key,
    );
    return { rev: Number(row.revision), state: JSON.parse(row.body) as State };
  }
  async function update<T>(fn: (s: State) => T) {
    for (let i = 0; i < 20; i++) {
      const { rev, state } = await read();
      const before = JSON.stringify(state);
      const result = fn(state);
      const after = JSON.stringify(state);
      if (before === after) return result;
      if (
        (
          await query(
            "UPDATE messenger_test SET body=?, revision=revision+1 WHERE scope=? AND revision=? RETURNING revision",
            after,
            key,
            rev,
          )
        ).length
      )
        return result;
    }
    throw Error("Busy");
  }
  return { read, update };
}
export type DB = Awaited<ReturnType<typeof store>>;
export class Problem extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
export function requireThat(
  test: unknown,
  code = 400,
  why = "Invalid request",
): asserts test {
  if (!test) throw new Problem(code, why);
}
export const bytes = (s: string) => new TextEncoder().encode(s);
export const hex = (buffer: ArrayBuffer) =>
  Array.from(new Uint8Array(buffer), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
export async function digest(s: string) {
  return hex(await crypto.subtle.digest("SHA-256", bytes(s)));
}
export function equal(a: string, b: string) {
  if (!a || !b || a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}
export async function sign(secret: string, data: Uint8Array) {
  const key = await crypto.subtle.importKey(
    "raw",
    bytes(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return hex(await crypto.subtle.sign("HMAC", key, new Uint8Array(data)));
}
export async function limited(
  body: ReadableStream<Uint8Array> | null,
  limit: number,
) {
  requireThat(body);
  const reader = body.getReader(),
    chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {
      await reader.cancel();
      throw new Problem(413, "Upload too large");
    }
    chunks.push(value);
  }
  const result = new Uint8Array(size);
  let offset = 0;
  for (const part of chunks) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
}
