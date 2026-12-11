'use client';

import { useGameStore } from '@/store/useGameStore';
import { MODALS } from '@/constants/gameConstants';
import { FreeCoinsIcon, LuckyWheelIcon, ShopIcon } from './ArcadeIcons';

const SIDEBAR_ITEMS = [
  {
    id: MODALS.FREE_COINS,
    label: 'Free Coins',
    Icon: FreeCoinsIcon,
  },
  {
    id: MODALS.LUCKY_WHEEL,
    label: 'Lucky Wheel',
    Icon: LuckyWheelIcon,
  },
  {
    id: MODALS.SHOP,
    label: 'Shop',
    Icon: ShopIcon,
  },
];

export default function LeftSidebar() {
  const openModal = useGameStore((s) => s.openModal);

  return (
    <aside className="flex flex-col gap-2.5 sm:gap-3">
      {SIDEBAR_ITEMS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => openModal(id)}
          className="group flex w-20 sm:w-24 flex-col items-center rounded-2xl border-2 border-[#081a40] bg-[#0e2d66]/95 px-2 py-2 shadow-[0_5px_0_#071533] transition hover:brightness-110 active:translate-y-0.5"
        >
          <Icon className="h-10 w-10 sm:h-11 sm:w-11 transition-transform group-hover:scale-105" />
          <span className="mt-0.5 text-[11px] font-extrabold tracking-tight text-white drop-shadow">
            {label}
          </span>
        </button>
      ))}
    </aside>
  );
}
