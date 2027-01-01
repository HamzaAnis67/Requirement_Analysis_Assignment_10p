export const TEST_DATA = {
  baseUrl: 'https://www.daraz.pk/',
  expectedHomeTitlePattern: /Daraz\.pk/i,
  searchKeyword: 'electronics',
  preferredBrands: ['Samsung', 'Xiaomi', 'Anker', 'Audionic', 'Ronin', 'Baseus'],
  priceFilter: {
    min: 500,
    max: 5000,
  },
  freeShippingPattern: /free\s*(shipping|delivery)/i,
} as const;
