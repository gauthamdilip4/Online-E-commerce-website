import brassLampImg from '../assets/images/product_brass_lamp_1795737551222.jpg';
import ceramicPourOverImg from '../assets/images/product_ceramic_pour_over_1795737551566.jpg';
import stonewareVaseImg from '../assets/images/product_stoneware_vase_1795737551847.jpg';
import teakDeskTrayImg from '../assets/images/product_teak_desk_tray_1795737552390.jpg';
import linenThrowImg from '../assets/images/product_linen_throw_1795737553617.jpg';
import incenseHolderImg from '../assets/images/product_incense_holder_1795737553062.jpg';
import { ProductCategory } from '../types/ecommerce';

export const PRODUCT_CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Lighting',
  'Ceramics',
  'Workspace',
];

export const FREE_SHIPPING_THRESHOLD_INR = 2999;
export const STANDARD_SHIPPING_INR = 149;

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calculateShippingInr(subtotalInr: number): number {
  if (subtotalInr <= 0 || subtotalInr >= FREE_SHIPPING_THRESHOLD_INR) {
    return 0;
  }
  return STANDARD_SHIPPING_INR;
}

const PRODUCT_IMAGE_MAP: Record<string, string> = {
  'kansa-dome-lamp': brassLampImg,
  'jaipur-pour-over-set': ceramicPourOverImg,
  'deccan-teak-valet': teakDeskTrayImg,
  'fluted-bone-vessel': stonewareVaseImg,
  'basalt-brass-incense': incenseHolderImg,
  'kutch-handloom-throw': linenThrowImg,
};

export function resolveProductImage(imageKey: string): string {
  return PRODUCT_IMAGE_MAP[imageKey] ?? '';
}
