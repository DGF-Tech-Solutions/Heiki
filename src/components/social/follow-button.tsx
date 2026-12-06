"use client";

/**
 * Pulsante segui.
 *
 * Lo stato cambia subito e la richiesta parte dopo: seguire qualcuno e' un
 * gesto piccolo e aspettare il server lo fa sembrare guasto. Se la richiesta
 * fallisce si torna indietro e si dice perche'.
 */

import { useState, useTransition } from "react";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";
import { toggleFollowAction } from "@/lib/social/actions";
import { Button } from "../ui";

const TESTI = testi({
  it: {
    nonRiuscito: "Non è stato possibile completare l'operazione.",
    seguiGia: "Segui già",
    segui: "Segui",
  },
  en: {
    nonRiuscito: "The operation couldn't be completed.",
    seguiGia: "Following",
    segui: "Follow",
  },
  fr: {
    nonRiuscito: "L'opération n'a pas pu aboutir.",
    seguiGia: "Abonné",
    segui: "Suivre",
  },
  de: {
    nonRiuscito: "Der Vorgang konnte nicht abgeschlossen werden.",
    seguiGia: "Folge ich",
    segui: "Folgen",
  },
  ja: {
    nonRiuscito: "操作を完了できませんでした。",
    seguiGia: "フォロー中",
    segui: "フォロー",
  },
  ko: {
    nonRiuscito: "작업을 완료할 수 없습니다.",
    seguiGia: "팔로잉",
    segui: "팔로우",
  },
  "zh-TW": {
    nonRiuscito: "無法完成操作。",
    seguiGia: "追蹤中",
    segui: "追蹤",
  },
  es: {
    nonRiuscito: "No se pudo completar la operación.",
    seguiGia: "Siguiendo",
    segui: "Seguir",
  },
  pt: {
    nonRiuscito: "Não foi possível concluir a operação.",
    seguiGia: "Seguindo",
    segui: "Seguir",
  },
  ru: {
    nonRiuscito: "Не удалось выполнить операцию.",
    seguiGia: "Вы подписаны",
    segui: "Подписаться",
  },
  id: {
    nonRiuscito: "Operasi tidak dapat diselesaikan.",
    seguiGia: "Mengikuti",
    segui: "Ikuti",
  },
  th: {
    nonRiuscito: "ไม่สามารถดำเนินการให้เสร็จได้",
    seguiGia: "กำลังติดตาม",
    segui: "ติดตาม",
  },
  "zh-CN": {
    nonRiuscito: "无法完成操作。",
    seguiGia: "已关注",
    segui: "关注",
  },
});

export function FollowButton({
  username,
  initialFollowing,
  initialFollowers,
}: {
  username: string;
  initialFollowing: boolean;
  initialFollowers: number;
}) {
  const t = TESTI[useLocale()];
  const [following, setFollowing] = useState(initialFollowing);
  const [followers, setFollowers] = useState(initialFollowers);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function toggle() {
    const previous = following;
    const previousCount = followers;

    setError(null);
    setFollowing(!previous);
    setFollowers(previousCount + (previous ? -1 : 1));

    startTransition(async () => {
      const result = await toggleFollowAction(username);
      if (!result.ok) {
        setFollowing(previous);
        setFollowers(previousCount);
        setError(result.error ?? t.nonRiuscito);
      }
    });
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <Button variant={following ? "outline" : "primary"} onClick={toggle} disabled={pending}>
        {following ? t.seguiGia : t.segui}
        <span className="font-mono text-[11px] opacity-70">{followers}</span>
      </Button>
      {error ? <span className="text-[12px] text-hot">{error}</span> : null}
    </span>
  );
}
