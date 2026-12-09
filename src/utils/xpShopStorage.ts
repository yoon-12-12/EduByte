const STORAGE_KEY =
  "edubyte_shop";

export type ShopConsumableId =
  | "wrong-answer-shield"
  | "hint-token";

const CONSUMABLE_STORAGE_KEYS: Record<
  ShopConsumableId,
  string
> = {
  "wrong-answer-shield":
    "edubyte_shop_wrong_answer_shield",
  "hint-token":
    "edubyte_shop_hint_token",
};

export interface ShopData {
  themes: string[];
}

export function getShopData(): ShopData {
  const data =
    localStorage.getItem(STORAGE_KEY);

  return data
    ? JSON.parse(data)
    : {
        themes: ["default"],
      };
}

export function unlockTheme(
  theme: string
) {
  const data =
    getShopData();

  if (
    !data.themes.includes(theme)
  ) {
    data.themes.push(theme);
  }

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(data)
  );
}

export function hasTheme(
  theme: string
) {
  return getShopData().themes.includes(
    theme
  );
}

export function clearShopInventory() {
  localStorage.removeItem(
    "edubyte_shop_inventory"
  );

  clearShopConsumables();
}

export function getShopItemCount(
  item: ShopConsumableId
): number {
  const saved =
    localStorage.getItem(
      CONSUMABLE_STORAGE_KEYS[item]
    );

  if (saved === null) {
    return 0;
  }

  const count = Number(saved);

  if (
    !Number.isSafeInteger(count) ||
    count < 0
  ) {
    throw new Error(
      `Invalid quantity for shop item: ${item}`
    );
  }

  return count;
}

export function addShopItem(
  item: ShopConsumableId,
  amount = 1
) {
  if (
    !Number.isSafeInteger(amount) ||
    amount <= 0
  ) {
    throw new RangeError(
      "Shop item amount must be a positive integer."
    );
  }

  const nextCount =
    getShopItemCount(item) + amount;

  if (!Number.isSafeInteger(nextCount)) {
    throw new RangeError(
      "Shop item quantity exceeds the supported range."
    );
  }

  localStorage.setItem(
    CONSUMABLE_STORAGE_KEYS[item],
    String(nextCount)
  );
}

export function consumeShopItem(
  item: ShopConsumableId
): boolean {
  const currentCount =
    getShopItemCount(item);

  if (currentCount === 0) {
    return false;
  }

  localStorage.setItem(
    CONSUMABLE_STORAGE_KEYS[item],
    String(currentCount - 1)
  );

  return true;
}

export function clearShopConsumables() {
  Object.values(
    CONSUMABLE_STORAGE_KEYS
  ).forEach((key) => {
    localStorage.removeItem(key);
  });
}