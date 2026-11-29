import { ContractorProvider } from '@/components/contractor/contractor-store'
import type { ContractorAppState } from '@/lib/server/contractor-app'
import { BottomNavigation } from './bottom-navigation'
import { CartProvider } from '@/components/contractor/cart/cart-store'

export function ContractorAppShell({
  initialState,
  children,
}: {
  initialState: ContractorAppState
  children: React.ReactNode
}) {
  return (
    <ContractorProvider initialState={initialState}>
      <CartProvider>
        <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-app-bg text-ink md:my-0 md:shadow-[0_0_60px_rgba(24,35,67,0.10)]">
          <div className="flex flex-1 flex-col pb-[calc(4.75rem+env(safe-area-inset-bottom))]">{children}</div>
          <BottomNavigation />
        </div>
      </CartProvider>
    </ContractorProvider>
  )
}
