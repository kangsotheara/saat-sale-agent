import { bytes, digest, sign, limited, requireThat, Problem } from "./store.ts";
import type { Media, Objects } from "./store.ts";
export type Config = {
  META_APP_ID: string;
  META_APP_SECRET: string;
  META_PAGE_ID: string;
  META_PAGE_ACCESS_TOKEN: string;
  META_VERIFY_TOKEN: string;
  LIVE_AGENT: string;
  LIVE_KEY: string;
  APP_ORIGIN: string;
  MARKET: string;
  TEST_PSID?: string;
  SESSION_SECRET: string;
};
export const day = 86400000;
export const version = "v27.0";
async function stableId(page: string) {
  const h = await digest("page/" + page);
  return [
    h.slice(0, 8),
    h.slice(8, 12),
    h.slice(12, 16),
    h.slice(16, 20),
    h.slice(20, 32),
  ].join("-");
}
const root = "https://graph.facebook.com/" + version + "/";
function transportError(e: unknown) {
  const message = String(e);
  if (/redirect/i.test(message)) return "redirect";
  if (/timeout/i.test(message)) return "timeout";
  if (/illegal invocation|this value|receiver/i.test(message))
    return "fetch binding";
  if (/header|character/i.test(message)) return "header format";
  if (/signal/i.test(message)) return "abort signal";
  if (/network|dns|connect|socket/i.test(message)) return "network";
  if (/quota|too many/i.test(message)) return "quota";
  return e instanceof TypeError ? "request type" : "transport";
}
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
export type Convert = (data: Uint8Array) => Promise<Uint8Array>;
export function meta(
  env: Config,
  objects: Objects,
  convert: Convert,
  http: typeof fetch = (...args) => fetch(...args),
) {
  const page = env.META_PAGE_ID,
    token = env.META_PAGE_ACCESS_TOKEN;
  async function graph(
    path: string,
    params: Record<string, string>,
    body?: BodyInit,
    auth = token,
  ) {
    const url = new URL(root + path);
    url.search = new URLSearchParams({
      ...params,
      appsecret_proof: await sign(env.META_APP_SECRET, bytes(auth)),
    }).toString();
    const headers = new Headers({ Authorization: "Bearer " + auth });
    if (typeof body === "string")
      headers.set("content-type", "application/json");
    for (let i = 0; ; i++) {
      let response: Response;
      try {
        response = await http(url, {
          headers,
          method: body ? "POST" : "GET",
          body,
          redirect: "manual",
          signal: AbortSignal.timeout(12000),
        });
      } catch (e) {
        if (!body && i < 2) {
          await pause(300 * (i + 1));
          continue;
        }
        throw new Problem(
          502,
          body
            ? "Send outcome unknown. Check Messenger before retrying."
            : "Meta " + path.split("/").at(-1) + " · " + transportError(e),
        );
      }
      // Never replay a POST on a timeout or 5xx. Only an explicit backoff response is retried.
      if (
        i < 2 &&
        (response.status === 429 || (!body && response.status >= 500))
      ) {
        const seconds = Number(response.headers.get("retry-after") || 2 ** i);
        if (seconds <= 5) {
          await pause(1000 * seconds);
          continue;
        }
      }
      const json: any = await response.json().catch(() => null);
      if (!json || !response.ok || json.error) {
        const code = Number(json?.error?.code) || response.status;
        const msg = String(json?.error?.message || "");
        const detail =
          [
            "appsecret_proof",
            "pages_manage_metadata",
            "pages_read_engagement",
            "pages_messaging",
            "Invalid OAuth",
            "unsupported get request",
            "Invalid parameter",
            "callback",
            "access token",
            "Unsupported post request",
            "nonexisting field",
            "permissions",
            "verification",
            "whitelist",
            "API version",
            "Object with ID",
            "cannot be loaded",
          ].find((k) => msg.toLowerCase().includes(k.toLowerCase())) ||
          "request";
        const sub = Number(json?.error?.error_subcode) || 0;
        throw new Problem(
          502,
          body && (!json || response.status >= 500)
            ? "Send outcome unknown. Check Messenger before retrying."
            : "Meta " +
              path.split("/").at(-1) +
              " rejected (" +
              code +
              "/" +
              sub +
              " " +
              detail +
              ")",
        );
      }
      return json;
    }
  }
  async function download(raw: string, kind: string, id: string) {
    // Facebook CDN links are temporary credentials. Never forward cookies or the Page token.
    const url = new URL(raw);
    requireThat(
      url.protocol === "https:" &&
        !url.port &&
        !url.username &&
        !url.password &&
        /(^|\.)(fbcdn\.net|fbsbx\.com|cdninstagram\.com|facebook\.com)$/.test(
          url.hostname,
        ),
    );
    const res = await http(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(14000),
    });
    requireThat(res.ok);
    const data = await limited(res.body, 10 * 1024 * 1024);
    requireThat(data.length);
    return save(
      data,
      kind,
      res.headers.get("content-type")?.split(";")[0] || "",
      id,
    );
  }
  async function save(
    data: Uint8Array,
    kind: string,
    mime: string,
    id: string,
  ): Promise<Media> {
    if (kind === "audio") {
      const original = data;
      data = await convert(data);
      if (
        data !== original ||
        !/^audio\/(aac|mp4|ogg|webm|mpeg|wav|x-m4a|amr)$/.test(mime)
      )
        mime = "audio/mpeg";
    } else if (kind === "image") {
      requireThat(
        /^image\/(jpeg|png|webp|gif)$/.test(mime),
        415,
        "Use JPEG, GIF, WebP or PNG",
      );
    } else if (kind === "video" && mime === "video/mp4") {
    } else {
      kind = "file";
      mime = mime === "application/pdf" ? mime : "application/octet-stream";
    }
    await objects.put(id, data);
    return { kind, id, mime };
  }
  async function check(provision = false) {
    const info = (
      await graph(
        "debug_token",
        { input_token: token },
        undefined,
        env.META_APP_ID + "|" + env.META_APP_SECRET,
      )
    ).data;
    requireThat(
      info?.is_valid &&
        String(info.app_id) === env.META_APP_ID &&
        (!info.profile_id || String(info.profile_id) === page),
      403,
      "Invalid token or wrong app",
    );
    const me: any = await graph("me", { fields: "id,name,picture" }).catch(
      async () =>
        info.profile_id
          ? { id: String(info.profile_id) }
          : graph("me", { fields: "id" }),
    );
    requireThat(me.id === page, 409, "Page token belongs to another Page");
    const scopes = info.scopes || [];
    const appToken = env.META_APP_ID + "|" + env.META_APP_SECRET;
    const endpoint = env.APP_ORIGIN + "/webhooks/meta";
    const appSubscription = async () => {
      const appSubs = (
        await graph(env.META_APP_ID + "/subscriptions", {}, undefined, appToken)
      ).data;
      return appSubs.find((a: any) => a.object === "page");
    };
    let original = await appSubscription();
    requireThat(
      !original || original.callback_url === endpoint,
      409,
      "Another callback is registered. No changes made.",
    );
    const appFields = () => (original?.fields || []).map((f: any) => f.name);
    const fields = [
      "messages",
      "message_deliveries",
      "message_reads",
      "messaging_referrals",
    ];
    if (provision) {
      requireThat(
        scopes.includes("pages_messaging"),
        403,
        "Missing pages_messaging",
      );
      const requested = [...new Set([...fields, ...appFields()])];
      await graph(
        env.META_APP_ID + "/subscriptions",
        {},
        new URLSearchParams({
          object: "page",
          callback_url: endpoint,
          verify_token: env.META_VERIFY_TOKEN,
          fields: requested.join(","),
        }),
        appToken,
      );
      original = await appSubscription();
    }
    // Messenger dashboard tokens can send replies without pages_manage_metadata.
    // Keep app-level verification distinct from Page-level event proof.
    let confirmed: string[] | null = null;
    if (scopes.includes("pages_manage_metadata")) {
      const readFields = async () =>
        (
          await graph(page + "/subscribed_apps", {
            fields: "id,subscribed_fields",
          })
        ).data.find((x: any) => String(x.id) === env.META_APP_ID)
          ?.subscribed_fields || [];
      try {
        confirmed = await readFields();
        if (provision) {
          const merged = [...new Set([...fields, ...(confirmed || [])])];
          await graph(
            page + "/subscribed_apps",
            {},
            new URLSearchParams({ subscribed_fields: merged.join(",") }),
          );
          confirmed = await readFields();
        }
      } catch (e) {
        if (
          !(e instanceof Problem && e.message.includes("pages_manage_metadata"))
        )
          throw e;
      }
    }
    const enabled =
      original?.active !== false && original?.callback_url === endpoint
        ? appFields().filter((f: string) => !confirmed || confirmed.includes(f))
        : [];
    let picture;
    if (me.picture?.data?.url)
      picture = await download(
        me.picture.data.url,
        "image",
        await stableId(env.META_PAGE_ID),
      ).catch(() => undefined);
    return {
      name: me.name || (page === "1040155549177218" ? "Saat Industries" : page),
      picture,
      scopes,
      fields: enabled,
      pageChecked: confirmed !== null,
      expires: info.expires_at * 1000 || null,
      checked: Date.now(),
      valid: true,
      ready: scopes.includes("pages_messaging") && enabled.includes("messages"),
    };
  }
  async function profile(psid: string) {
    const user = await graph(psid, {
      fields: "first_name,last_name,profile_pic",
    });
    const name = [user.first_name, user.last_name].filter(Boolean).join(" ");
    const picture = user.profile_pic
      ? await download(user.profile_pic, "image", crypto.randomUUID()).catch(
          () => undefined,
        )
      : undefined;
    return { name, picture };
  }
  async function send(psid: string, text: string, media?: Media) {
    const recipient = { id: psid },
      messaging_type = "RESPONSE";
    let body: BodyInit;
    if (media) {
      const form = new FormData();
      form.set("recipient", JSON.stringify(recipient));
      form.set("messaging_type", messaging_type);
      form.set(
        "message",
        JSON.stringify({
          attachment: { type: media.kind, payload: { is_reusable: false } },
        }),
      );
      const ext: Record<string, string> = {
        "audio/mpeg": "mp3",
        "image/png": "png",
        "image/jpeg": "jpg",
        "image/webp": "webp",
        "image/gif": "gif",
        "application/pdf": "pdf",
        "video/mp4": "mp4",
      };
      form.set(
        "filedata",
        new Blob([new Uint8Array(await objects.get(media.id))], {
          type: media.mime,
        }),
        "saat." + (ext[media.mime!] || "bin"),
      );
      body = form;
    } else
      body = JSON.stringify({ recipient, messaging_type, message: { text } });
    const data = await graph(page + "/messages", {}, body);
    requireThat(
      data.message_id && data.recipient_id === psid,
      502,
      "Send outcome unknown. Check Messenger before retrying.",
    );
    return data.message_id as string;
  }
  return { download, save, check, profile, send };
}
