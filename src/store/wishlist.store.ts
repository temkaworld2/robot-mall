import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";

export interface IWishlistItem {
  productId: string;
  productName?: string;
  unitPrice?: number;
  productImgUrl?: string;
}

export const wishlistItemsAtom = atomWithStorage<IWishlistItem[]>("escalator-cleaning-wishlist", []);
export const wishlistCountAtom = atom((get) => get(wishlistItemsAtom).length);
