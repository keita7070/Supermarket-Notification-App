const CATEGORY_EMOJI: Record<string, string> = {
  精肉: "🥩",
  青果: "🥬",
  惣菜: "🍱",
  鮮魚: "🐟",
  パン: "🍞",
  乳製品: "🧀",
};
const DEFAULT_CATEGORY_EMOJI = "🛒";

export function categoryEmoji(category: string): string {
  return CATEGORY_EMOJI[category] ?? DEFAULT_CATEGORY_EMOJI;
}

export function formatDiscountBadge(discountPercentage: number): string {
  return `${Math.round(discountPercentage)}%OFF`;
}

export function formatRemainingTime(saleEndAt: string | null, now: Date = new Date()): string {
  if (!saleEndAt) return "販売時間未設定";

  const diffMs = new Date(saleEndAt).getTime() - now.getTime();
  if (diffMs <= 0) return "販売終了";

  const diffMinutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;

  if (hours === 0) return `あと${minutes}分`;
  return `あと${hours}時間${minutes}分`;
}
