import brassLampImg from '../assets/images/product_brass_lamp_1795737551222.jpg';
import ceramicPourOverImg from '../assets/images/product_ceramic_pour_over_1795737551566.jpg';
import stonewareVaseImg from '../assets/images/product_stoneware_vase_1795737551847.jpg';
import teakDeskTrayImg from '../assets/images/product_teak_desk_tray_1795737552390.jpg';
import linenThrowImg from '../assets/images/product_linen_throw_1795737553617.jpg';
import incenseHolderImg from '../assets/images/product_incense_holder_1795737553062.jpg';
import { Product, ProductCategory } from '../types/ecommerce';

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

export const PRODUCTS: Product[] = [
  {
    id: 'kansa-dome-lamp',
    sku: 'SO-LGT-01',
    title: 'Kansa Spun Brass Dome Lamp',
    category: 'Lighting',
    priceInr: 7450,
    shortDescription: 'Hand-spun solid brushed brass table lamp with warm ambient diffusion.',
    fullDescription:
      'Lathe-spun in small batches by third-generation metalworkers in Moradabad, the Kansa Dome Lamp casts a gentle, glare-free pool of warm light across desks and bedside consoles. Fitted with a braided cotton cord, solid brass toggle switch, and warm 2700K LED bulb.',
    origin: 'Moradabad, Uttar Pradesh',
    availability: 'In Stock',
    image: brassLampImg,
    imageAlt: 'Kansa spun brushed brass dome desk lamp on a light limestone table',
    specs: [
      { label: 'Material', value: 'Solid Brushed Brass' },
      { label: 'Dimensions', value: '28 cm D × 34 cm H' },
      { label: 'Cord & Plug', value: '2.2 m Braided Cotton, Type-D India' },
      { label: 'Bulb', value: 'E27 Warm 2700K Included' },
    ],
    featuredRank: 1,
  },
  {
    id: 'jaipur-pour-over-set',
    sku: 'SO-CER-02',
    title: 'Aravalli Speckled Pour-Over Set',
    category: 'Ceramics',
    priceInr: 3290,
    shortDescription: 'Wheel-thrown charcoal stoneware V60 dripper and 600 ml server.',
    fullDescription:
      'Crafted from iron-rich Rajasthan clay and fired at 1240°C in reduction, this two-piece pour-over ritual set retains brewing temperature longer than glass. Internal spiral ribs regulate extraction flow for single-origin Indian estate roasts.',
    origin: 'Jaipur, Rajasthan',
    availability: 'In Stock',
    image: ceramicPourOverImg,
    imageAlt: 'Charcoal speckled ceramic coffee pour-over dripper and server carafe on stone',
    specs: [
      { label: 'Material', value: 'High-fired Stoneware Clay' },
      { label: 'Capacity', value: '600 ml Server (2–3 Cups)' },
      { label: 'Filter Fit', value: 'Standard Size 02 Paper Cone' },
      { label: 'Care', value: 'Dishwasher & Microwave Safe' },
    ],
    featuredRank: 2,
  },
  {
    id: 'deccan-teak-valet',
    sku: 'SO-WRK-03',
    title: 'Deccan Teak Desk Valet Tray',
    category: 'Workspace',
    priceInr: 2650,
    shortDescription: 'CNC-milled reclaimed Indian teak organizer with pen and phone bays.',
    fullDescription:
      'Milled from seasoned, FSC-certified reclaimed teak and hand-finished with food-grade beeswax oil, this four-compartment tray anchors daily pocket essentials—fountain pens, watch, keys, and phone—without visual clutter.',
    origin: 'Bengaluru, Karnataka',
    availability: 'In Stock',
    image: teakDeskTrayImg,
    imageAlt: 'Dark teak wood desk valet tray holding a brass pen, watch, keys, and phone',
    specs: [
      { label: 'Material', value: 'Seasoned Reclaimed Teak' },
      { label: 'Dimensions', value: '26 cm × 17 cm × 2.4 cm' },
      { label: 'Base', value: 'Natural Cork Anti-Slip Pad' },
      { label: 'Finish', value: 'Matte Cold-Pressed Beeswax' },
    ],
    featuredRank: 3,
  },
  {
    id: 'fluted-bone-vessel',
    sku: 'SO-CER-04',
    title: 'Narmada Fluted Stoneware Vessel',
    category: 'Ceramics',
    priceInr: 4100,
    shortDescription: 'Architectural hand-carved matte bone stoneware sculpture vase.',
    fullDescription:
      'Each Narmada vessel is slip-cast and hand-carved before bisque firing, giving its asymmetric vertical flutes subtle variation under shifting daylight. Glazed internally for fresh botanicals while leaving the exterior raw and tactile.',
    origin: 'Pondicherry Studio',
    availability: 'Limited Run',
    image: stonewareVaseImg,
    imageAlt: 'Sculptural fluted matte bone-white ceramic vase on a stone plinth',
    specs: [
      { label: 'Material', value: 'Unbleached Porcelain Stoneware' },
      { label: 'Dimensions', value: '15 cm W × 26 cm H' },
      { label: 'Watertight', value: 'Glazed Interior Cavity' },
      { label: 'Weight', value: '1.35 kg' },
    ],
    featuredRank: 4,
  },
  {
    id: 'basalt-brass-incense',
    sku: 'SO-LGT-05',
    title: 'Basalt & Brass Incense Plinth',
    category: 'Lighting',
    priceInr: 1850,
    shortDescription: 'Split black volcanic basalt block paired with a milled brass burner cube.',
    fullDescription:
      'Combining rough-hewn Deccan basalt with a precision-bored solid brass cube, this incense plinth catches ash cleanly along its recessed stone channel while lending grounded sculptural weight to reading shelves or studio desks.',
    origin: 'Pune, Maharashtra',
    availability: 'In Stock',
    image: incenseHolderImg,
    imageAlt: 'Black volcanic basalt and solid brass geometric incense holder with rising smoke',
    specs: [
      { label: 'Material', value: 'Deccan Basalt & Solid Brass' },
      { label: 'Dimensions', value: '12 cm × 9 cm × 3.2 cm' },
      { label: 'Bore Size', value: '2.5 mm Standard Bamboo Stick' },
      { label: 'Weight', value: '680 g' },
    ],
    featuredRank: 5,
  },
  {
    id: 'kutch-handloom-throw',
    sku: 'SO-WRK-06',
    title: 'Kutch Raw Linen Study Throw',
    category: 'Workspace',
    priceInr: 3890,
    shortDescription: 'Breathable handloom organic cotton-flax throw in oatmeal and slate stripe.',
    fullDescription:
      'Woven on traditional pit looms using unbleached Kala cotton and long-staple flax linen, this medium-weight throw softens with every wash. Sized generously for studio reading chairs, daybeds, or cool evening workspaces.',
    origin: 'Bhujodi, Gujarat',
    availability: 'In Stock',
    image: linenThrowImg,
    imageAlt: 'Folded oatmeal and slate-grey striped handloom cotton-linen throw blanket',
    specs: [
      { label: 'Material', value: '60% Organic Cotton, 40% Flax Linen' },
      { label: 'Dimensions', value: '140 cm × 210 cm' },
      { label: 'Dye', value: 'Undyed Natural & Mineral Slate' },
      { label: 'Care', value: 'Cold Gentle Wash, Line Dry' },
    ],
    featuredRank: 6,
  },
];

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
