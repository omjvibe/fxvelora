import { Navbar } from "@/components/navbar"
import { Ticker } from "@/components/ticker"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"

export default function PrivacyPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Ticker />

      <section className="container mx-auto px-4 py-16 md:py-24 max-w-4xl">
        <h1 className="text-4xl font-bold text-foreground mb-4">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground mb-8">
          Effective Date: December 2026 &middot; FX Velora LTD. (fxvelora.com)
        </p>

        <Card>
          <CardContent className="p-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-foreground">1. Information We Collect</h2>
              <p>
                FXVelora collects account registration information (name, email, phone number, country), KYC verification
                documents, and transaction records strictly necessary to provide secure trading and investment services.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-foreground">2. How We Use Your Data</h2>
              <p>
                Your information is used to authenticate access, execute deposits, trades, and withdrawals, comply with
                Anti-Money Laundering (AML) obligations, and deliver transactional notifications from fxvelora.com.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-foreground">3. Data Protection &amp; Encryption</h2>
              <p>
                All communications and stored identity records are protected with 256-bit TLS/SSL encryption and strict
                row-level access controls. We never sell personal client information to third parties.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-foreground">4. Contact Privacy Team</h2>
              <p>
                To request data access, updates, or deletion, please contact{" "}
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
