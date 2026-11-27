export const BASE = '/preview/admin'

export const rewardsSections = [
  { slug: 'overview', label: 'Overview' },
  { slug: 'reward-rules', label: 'Reward Rules' },
  { slug: 'sales', label: 'Sales' },
  { slug: 'points-tokens', label: 'Points & Tokens' },
  { slug: 'product-catalogue', label: 'Product Catalogue' },
  { slug: 'cart-requests', label: 'Cart Requests' },
  { slug: 'gift-catalogue', label: 'Gift Catalogue' },
  { slug: 'redemption-requests', label: 'Redemption Requests' },
  { slug: 'offers-schemes', label: 'Offers & Schemes' },
  { slug: 'app-content', label: 'App Content Control' },
  { slug: 'notifications', label: 'Notifications' },
  { slug: 'reports', label: 'Reports & History' },
  { slug: 'configuration', label: 'Configuration' },
] as const

export const rewardsLabel = (slug: string) => rewardsSections.find((l) => l.slug === slug)
