
export enum Category {
  ALL = 'ທັງໝົດ',
  DAIRY = 'ນົມນ້ຳ ແລະ ນົມຝຸ່ນ',
  COSMETICS = 'ຜະລິດຕະພັນຄີມອາບນ້ຳ, ຄີມບຳລຸງຜິວ, ນ້ຳຢາປັບຜ້າອຸ່ມ',
  KIDS = 'ແພມເພີສ ແລະ ຜະລິດຕະພັນເຄື່ອງໃຊ້ສຳລັບເດັກອ່ອນ',
  BEDDING = 'ບ່ອນນອນ, ເຄື່ອງຢ່າຍ',
  CLOTHING = 'ເຄື່ອງນຸ່ງ ແລະ ເກີບ',
  PROMOTION = 'ສີນຄ້າໂປໂມຊັນ ແລະ ຂອງແຖມ'
}

export interface Product {
  id: string;
  barcode: string;
  name: string;
  category: Category;
  price: number;
  image?: string;
  createdAt: number;
}

export type ViewState = 'landing' | 'customer' | 'owner_login' | 'dashboard' | 'reports' | 'settings';
