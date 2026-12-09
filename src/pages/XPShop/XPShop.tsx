import { useState } from "react";

import MainLayout from "../../components/layout/MainLayout";
import PageHeader from "../../components/common/PageHeader";

import {
  getAvailableXP,
  removeXP,
  addXPBooster,
  getXPBoosterCount,
} from "../../utils/quizStorage";
import {
  addShopItem,
  getShopItemCount,
  type ShopConsumableId,
} from "../../utils/xpShopStorage";

interface ShopItemDetails {
  id: number;
  name: string;
  description: string;
  price: number;
  rarity: string;
}

type ShopItem =
  ShopItemDetails &
    (
      | {
          type: "booster" | "collectible";
        }
      | {
          type: "consumable";
          consumableId: ShopConsumableId;
        }
    );

const SHOP_STORAGE =
  "edubyte_shop_inventory";

const shopItems: ShopItem[] = [
  {
    id: 1,
    name: "🔥 XP 부스터",
    description:
      "열심히 공부한 당신의 상징",
    price: 100,
    rarity: "일반",
    type: "booster",
  },

  {
    id: 2,
    name: "⚡ 집중력 배지",
    description:
      "집중 학습 달성 기념",
    price: 300,
    rarity: "희귀",
    type: "collectible",
  },

  {
    id: 3,
    name: "🏆 마스터 트로피",
    description:
      "고득점 학습자 전용",
    price: 700,
    rarity: "영웅",
    type: "collectible",
  },

  {
    id: 4,
    name: "👑 전설 칭호",
    description:
      "최고 수준 학습자",
    price: 1500,
    rarity: "전설",
    type: "collectible",
  },
  {
    id: 5,
    name: "🛡️ 오답 방어막",
    description:
      "활성화한 뒤 틀린 답을 한 번 맞아도 연속 정답 기록을 지켜줍니다.",
    price: 350,
    rarity: "영웅",
    type: "consumable",
    consumableId: "wrong-answer-shield",
  },
  {
    id: 6,
    name: "💡 힌트권",
    description:
      "사용한 문제의 오답 선택지를 최대 2개 제거합니다.",
    price: 200,
    rarity: "희귀",
    type: "consumable",
    consumableId: "hint-token",
  },
];

export default function XPShop() {
  const [xp, setXP] =
    useState(getAvailableXP);

  const [inventory, setInventory] =
    useState<number[]>(() => {
      const saved =
        localStorage.getItem(
          SHOP_STORAGE
        );

      return saved
        ? JSON.parse(saved)
        : [];
    });

  const saveInventory = (
    nextInventory: number[]
  ) => {
    localStorage.setItem(
      SHOP_STORAGE,
      JSON.stringify(
        nextInventory
      )
    );

    setInventory(
      nextInventory
    );
  };

  const handleBuy = (
    item: ShopItem
  ) => {
    const isUniqueCollectible =
      item.type === "collectible";

    if (
      isUniqueCollectible &&
      inventory.includes(item.id)
    ) {
      alert(
        "이미 보유 중인 아이템입니다."
      );
      return;
    }

    const currentXP =
      getAvailableXP();

    if (currentXP < item.price) {
      alert("XP가 부족합니다.");
      return;
    }

    removeXP(item.price);

    if (item.type === "booster") {
      addXPBooster();
    } else if (item.type === "consumable") {
      addShopItem(item.consumableId);
    }

    if (item.type !== "consumable") {
      saveInventory([
        ...inventory,
        item.id,
      ]);
    }

    setXP(getAvailableXP());

    alert(`${item.name} 구매 완료`);
  };

  const getOwnedCount = (
    item: ShopItem
  ) => {
    if (item.type === "booster") {
      return getXPBoosterCount();
    }

    if (item.type === "consumable") {
      return getShopItemCount(
        item.consumableId
      );
    }

    return inventory.filter(
      (id) => id === item.id
    ).length;
  };

  const getRarityColor = (
    rarity: string
  ) => {
    switch (rarity) {
      case "전설":
        return "text-yellow-500";

      case "영웅":
        return "text-purple-500";

      case "희귀":
        return "text-blue-500";

      default:
        return "text-green-500";
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">

        <PageHeader
          title="XP 상점"
          description="학습 XP로 다양한 아이템을 구매하세요."
        />

        <div
          className="
            bg-white
            dark:bg-slate-900

            rounded-xl
            border
            border-slate-200
            dark:border-slate-700

            p-6
          "
        >
          <h2
            className="
              text-2xl
              font-bold
            "
          >
            사용 가능 XP
          </h2>

          <p
            className="
              text-4xl
              font-bold
              mt-4

              text-blue-600
            "
          >
            {xp}
          </p>
        </div>

        <div
          className="
            grid
            lg:grid-cols-2
            gap-5
          "
        >
          {shopItems.map(
            (item) => (
              <div
                key={item.id}
                className="
                  bg-white
                  dark:bg-slate-900

                  rounded-xl

                  border
                  border-slate-200
                  dark:border-slate-700

                  p-5
                "
              >
                <div className="flex justify-between">

                  <h2
                    className="
                      text-xl
                      font-bold
                    "
                  >
                    {item.name}
                  </h2>

                  <span
                    className={getRarityColor(
                      item.rarity
                    )}
                  >
                    {item.rarity}
                  </span>

                </div>

                <p
                  className="
                    mt-3
                    text-slate-600
                    dark:text-slate-400
                  "
                >
                  {item.description}
                </p>

                <div className="mt-4">

                  <p
                    className="
                      font-bold
                      text-blue-600
                    "
                  >
                    {item.price} XP
                  </p>

                  <p
                    className="
                      text-sm
                      mt-1
                    "
                  >
                    보유 :
                    {" "}
                    {getOwnedCount(item)}
                    개
                  </p>

                </div>

                <button
                  onClick={() =>
                    handleBuy(item)
                  }
                  disabled={
                    item.type === "collectible" &&
                    inventory.includes(
                      item.id
                    )
                  }
                  className={`
                    mt-5
                    w-full
                    py-3
                    rounded-lg
                    text-white
                    font-semibold
                    transition-colors

                    ${
                      item.type === "collectible" &&
                      inventory.includes(
                        item.id
                      )
                        ? "bg-slate-400 cursor-not-allowed"
                        : "bg-blue-600 hover:bg-blue-700"
                    }
                  `}
                >
                  {item.type === "collectible" &&
                  inventory.includes(
                    item.id
                  )
                    ? "보유 중"
                    : "구매하기"}
                </button>

              </div>
            )
          )}
        </div>

      </div>
    </MainLayout>
  );
}