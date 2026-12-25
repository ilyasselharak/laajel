"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/** The shopper's delivery city, kept on their phone so every page shows their own delay. */
export const useCity = create<{ city: string; setCity: (city: string) => void }>()(
  persist((set) => ({ city: "", setCity: (city) => set({ city }) }), { name: "laajel-city", storage: createJSONStorage(() => localStorage) }),
);
