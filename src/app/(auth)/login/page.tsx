import { APP_NAME, APP_DESCRIPTION } from "@/lib/constants"
import { Input } from "@/components/ui/input"
import { LoadingButton } from "@/components/shared/loading-button"
import Link from "next/link"

export default function LoginPage() {
  return (
    <div className="rail-sidebar relative flex min-h-dvh items-center justify-center px-4 py-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(0,164,228,0.22),transparent)]"
        aria-hidden="true"
      />
      <div className="surface-card relative z-10 w-full max-w-md space-y-6 sm:space-y-7 rounded-2xl p-6 sm:p-8 text-foreground">
        <div className="flex flex-col items-center text-center space-y-2.5">
          <div className="h-12 sm:h-14 w-44 sm:w-52 overflow-hidden">
            <img
              src="/TetikpetLogo.png"
              alt={APP_NAME}
              className="h-full w-full object-contain"
            />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary/75 pt-1">
            {APP_DESCRIPTION}
          </p>
        </div>

        <form className="space-y-5">
          <div className="space-y-1.5">
            <label
              className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground"
              htmlFor="email"
            >
              E-posta
            </label>
            <Input
              id="email"
              placeholder="ornek@tetikpet.com"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              required
              className="h-11 bg-background border-input focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15"
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground"
                htmlFor="password"
              >
                Şifre
              </label>
              <Link href="#" className="text-xs font-medium text-primary hover:underline">
                Şifremi unuttum
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              className="h-11 bg-background border-input focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15"
            />
          </div>
          <LoadingButton
            variant="premium"
            size="lg"
            className="w-full h-11 text-sm font-semibold rounded-lg"
            type="submit"
          >
            Giriş Yap
          </LoadingButton>
        </form>

        <p className="text-center text-xs text-muted-foreground pt-1">
          Hesabınız yok mu?{" "}
          <Link href="#" className="text-primary font-semibold hover:underline">
            Yöneticiyle iletişime geçin
          </Link>
        </p>
      </div>
    </div>
  )
}
