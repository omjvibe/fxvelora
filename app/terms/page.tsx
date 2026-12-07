import { Navbar } from "@/components/navbar"
import { Ticker } from "@/components/ticker"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"

export default function TermsPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Ticker />

      <section className="container mx-auto px-4 py-16 md:py-24 max-w-4xl">
        <h1 className="text-4xl font-bold text-foreground mb-4">Terms of Service</h1>
        <p className="text-sm text-muted-foreground mb-8">
          Effective Date: December 2026 &middot; Operated by FX Velora LTD. (fxvelora.com)
        </p>

        <Card>
          <CardContent className="p-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-foreground">1. Acceptance of Terms</h2>
              <p>
                By accessing or using the FXVelora platform at fxvelora.com, you agree to be bound by these Terms of
                Service and all applicable financial compliance, AML, and KYC regulations.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-foreground">2. Eligibility &amp; Account Security</h2>
              <p>
                You must be at least 18 years old and legally permitted to participate in financial and digital asset
                trading in your jurisdiction. You are responsible for safeguarding your account credentials, withdrawal
                PINs, and verification details.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-foreground">3. Risk Disclosure</h2>
              <p>
                Trading forex, digital assets, equities, and structured investment portfolios carries market risk and
                may result in loss of principal. Past performance is not indicative of future returns.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-foreground">4. Deposits, Withdrawals &amp; Verification</h2>
              <p>
                All withdrawals require completed KYC identity verification and fulfillment of minimum platform trading
                activity requirements. FXVelora processes approved withdrawal requests within 24–48 hours.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-foreground">5. Contact</h2>
              <p>
                For questions regarding these terms, contact{" "}
                <a href="mailto:support@fxvelora.com" className="text-primary underline">
                  support@fxvelora.com
                </a>
                .
              </p>
            </section>
          </CardContent>
        </Card>
      </section>

      <Footer />
    </div>
  )
}
