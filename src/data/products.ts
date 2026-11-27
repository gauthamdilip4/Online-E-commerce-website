import brassLampImg from '../assets/images/product_brass_lamp_1795737551222.jpg';
import ceramicPourOverImg from '../assets/images/product_ceramic_pour_over_1795737551566.jpg';
import stonewareVaseImg from '../assets/images/product_stoneware_vase_1795737551847.jpg';
import teakDeskTrayImg from '../assets/images/product_teak_desk_tray_1795737552390.jpg';
import linenThrowImg from '../assets/images/product_linen_throw_1795737553617.jpg';
import incenseHolderImg from '../assets/images/product_incense_holder_1795737553062.jpg';
import {
  calculateShippingInr,
  CATALOG_ITEMS,
  formatINR,
  FREE_SHIPPING_THRESHOLD_INR,
  STANDARD_SHIPPING_INR,
} from './catalog';
import { Product, ProductCategory } from '../types/ecommerce';

export {
  calculateShippingInr,
  formatINR,
  FREE_SHIPPING_THRESHOLD_INR,
  STANDARD_SHIPPING_INR,
};

export const PRODUCT_CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Lighting',
  'Ceramics',
  'Workspace',
];

const PRODUCT_IMAGES: Record<string, string> = {
  'kansa-dome-lamp': brassLampImg,
  'jaipur-pour-over-set': ceramicPourOverImg,
  'deccan-teak-valet': teakDeskTrayImg,
  'fluted-bone-vessel': stonewareVaseImg,
  'basalt-brass-incense': incenseHolderImg,
  'kutch-handloom-throw': linenThrowImg,
};

export const PRODUCTS: Product[] = CATALOG_ITEMS.map((item) => ({
  ...item,
  image: PRODUCT_IMAGES[item.id] ?? '',
}));

export const DEMO_ACCOUNTS = [
  {
    name: 'Aarav Mehta',
    email: 'aarav.mehta@example.in',
  },
  {
    name: 'Diya Nair',
    email: 'diya.nair@example.in',
  },
];
