import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";
import type { ICartItem } from "@/types/commerce";

export const cartItemsAtom = atomWithStorage<ICartItem[]>("escalator-cleaning-cart", []);

export const cartDrawerOpenAtom = atom(false);

export const cartTotalAtom = atom((get) =>
  get(cartItemsAtom).reduce((sum, item) => sum + (item.unitPrice || 0) * (item.count || 1), 0)
);

export const cartCountAtom = atom((get) =>
  get(cartItemsAtom).reduce((sum, item) => sum + (item.count || 0), 0)
);
