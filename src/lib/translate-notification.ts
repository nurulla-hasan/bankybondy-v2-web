import type { NotificationItem } from "@/types";

type TranslateFn = (
  key: string,
  values?: Record<string, string | number>
) => string;

const MATCH_LABELED_RE =
  /^Aparecieron nuevos matches para tu v[íi]nculo \(Ofrezco:\s*(.+?)\s*·\s*Busco:\s*(.+?)\)\.?$/;
const MATCH_PLAIN_RE = /^Aparecieron nuevos matches para tu v[íi]nculo\.?$/;
const PLAN_LIMIT_PREMIUM_RE = /Llegaste a (\d+) v[íi]nculos!.*Premium/i;
const PLAN_LIMIT_STANDARD_RE = /Llegaste a (\d+) v[íi]nculos.*Standard/i;

const STATIC_NOTIFICATION_KEYS: Record<
  string,
  { titleKey: string; messageKey: string; expectedTitle?: string }
> = {
  ENCOUNTER: {
    titleKey: "notificationItems.encounterTitle",
    messageKey: "notificationItems.encounterMessage",
  },
  GIFT_RECEIVED: {
    titleKey: "notificationItems.giftReceivedTitle",
    messageKey: "notificationItems.giftReceivedMessage",
  },
  GIFT_GIVEN: {
    titleKey: "notificationItems.giftGivenTitle",
    messageKey: "notificationItems.giftGivenMessage",
  },
  DOUBLE_SURPRISE: {
    titleKey: "notificationItems.doubleSurpriseTitle",
    messageKey: "notificationItems.doubleSurpriseMessage",
  },
  TRADE_PROPOSED: {
    titleKey: "notificationItems.tradeProposedTitle",
    messageKey: "notificationItems.tradeProposedMessage",
  },
  TRADE_COMPLETED: {
    titleKey: "notificationItems.tradeCompletedTitle",
    messageKey: "notificationItems.tradeCompletedMessage",
  },
  TRADE_REMINDER: {
    titleKey: "notificationItems.tradeReminderTitle",
    messageKey: "notificationItems.tradeReminderMessage",
  },
  REVIEW: {
    titleKey: "notificationItems.reviewTitle",
    messageKey: "notificationItems.reviewMessage",
  },
  FRIEND_REQUEST: {
    titleKey: "notificationItems.friendRequestTitle",
    messageKey: "notificationItems.friendRequestMessage",
  },
  FRIEND_ACCEPTED: {
    titleKey: "notificationItems.friendAcceptedTitle",
    messageKey: "notificationItems.friendAcceptedMessage",
  },
  GENERAL: {
    titleKey: "notificationItems.tradeRejectedTitle",
    messageKey: "notificationItems.tradeRejectedMessage",
    expectedTitle: "Un trueque no se concretó",
  },
};

function translateToken(token: string, t: TranslateFn): string {
  const trimmed = token.trim();
  if (trimmed === "Nada") return t("bondEmpty");
  if (trimmed === "Sorpresa") return t("bondSurprise");
  return trimmed;
}

/**
 * Translates backend-authored Spanish notification templates into the user's active
 * locale while preserving dynamic bond offer/want labels and falling back to raw
 * `title`/`message` for any custom or unrecognized notifications.
 */
export function translateNotification(
  item: Pick<NotificationItem, "type" | "title" | "message">,
  t: TranslateFn
): { title: string; message?: string } {
  const rawTitle = item.title?.trim() ?? "";
  const rawMessage = item.message?.trim() ?? "";

  if (item.type === "MATCH") {
    const title =
      rawTitle === "Nuevo match" ? t("notificationItems.matchTitle") : rawTitle;
    const labeled = rawMessage.match(MATCH_LABELED_RE);
    if (labeled) {
      return {
        title,
        message: t("notificationItems.matchMessageLabeled", {
          offer: translateToken(labeled[1], t),
          want: translateToken(labeled[2], t),
        }),
      };
    }
    if (MATCH_PLAIN_RE.test(rawMessage)) {
      return { title, message: t("notificationItems.matchMessage") };
    }
    return { title, message: item.message };
  }

  if (item.type === "SUBSCRIPTION" && rawTitle === "Llegaste al tope de tu plan") {
    const title = t("notificationItems.planLimitTitle");
    const prem = rawMessage.match(PLAN_LIMIT_PREMIUM_RE);
    if (prem) {
      return {
        title,
        message: t("notificationItems.planLimitPremiumMessage", {
          limit: prem[1],
        }),
      };
    }
    const std = rawMessage.match(PLAN_LIMIT_STANDARD_RE);
    if (std) {
      return {
        title,
        message: t("notificationItems.planLimitStandardMessage", {
          limit: std[1],
        }),
      };
    }
    return { title, message: item.message };
  }

  const staticEntry = STATIC_NOTIFICATION_KEYS[item.type];
  if (
    staticEntry &&
    (!staticEntry.expectedTitle || staticEntry.expectedTitle === rawTitle)
  ) {
    return {
      title: t(staticEntry.titleKey),
      message: rawMessage ? t(staticEntry.messageKey) : undefined,
    };
  }

  return { title: item.title, message: item.message };
}
