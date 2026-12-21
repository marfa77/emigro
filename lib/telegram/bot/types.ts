import type { InvestLocale, InvestPageKey } from "@/lib/investment/golden-visa-2026";

export type BotApp = "request" | "assist" | "property" | "news" | "city" | "tax";

export type AssistPlanTier = "partner-match" | "route-check" | "accompaniment";

export type BotUserCtx = {
  userId: number;
  chatId: number;
  username?: string;
  firstName?: string;
  lastName?: string;
};

export type BotSession = {
  telegramUserId: number;
  app: BotApp;
  step: string;
  payload: Record<string, unknown>;
  expiresAt: string;
};

export type BotIncoming =
  | { kind: "message"; text: string }
  | { kind: "callback"; id: string; data: string }
  | {
      kind: "media";
      caption: string;
      photoFileId?: string;
      documentFileId?: string;
      mimeType?: string;
      fileName?: string;
    };

export type BotDeepLink =
  | { app: "home" }
  | { app: "news"; topicKey?: string }
  | { app: "assist"; country?: string; tier?: AssistPlanTier }
  | { app: "request"; country?: string; source?: string; goal?: string }
  | { app: "status" }
  | { app: "property"; dest?: "uae" | "thailand" }
  | { app: "city"; countryKey?: string }
  | { app: "invest"; key: InvestPageKey; locale: InvestLocale }
  | { app: "wizard"; mode: "hub" | "corridor"; sessionId: string }
  | { app: "tax"; year?: number }
  | { app: "camino" };

export type TelegramMessage = {
  message_id?: number;
  text?: string;
  caption?: string;
  voice?: { file_id: string; mime_type?: string };
  photo?: Array<{ file_id: string }>;
  document?: { file_id: string; mime_type?: string; file_name?: string };
  chat?: { id?: number | string; type?: string };
  from?: { id?: number | string; username?: string; first_name?: string; last_name?: string };
};

export type TelegramUpdate = {
  update_id?: number;
  message?: TelegramMessage;
  edited_message?: TelegramMessage;
  callback_query?: {
    id: string;
    data?: string;
    from?: { id?: number | string; username?: string; first_name?: string };
    message?: TelegramMessage;
  };
};
