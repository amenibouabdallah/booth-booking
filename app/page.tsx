import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-800 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">J</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900">Jet'Xpo</h1>
          </div>
          <div className="flex gap-4">
            <Link href="/login">
              <Button variant="ghost" className="text-slate-700">
                Login
              </Button>
            </Link>
            <Link href="/register">
              <Button className="bg-red-800 hover:bg-red-900 text-white">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4">
        {/* Hero Section */}
        <div className="py-20">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div>
                <p className="text-red-800 font-semibold text-sm uppercase tracking-wide mb-2">Event Booking</p>
                <h2 className="text-5xl font-bold text-slate-900 leading-tight">Book Your Booth at Jet'Xpo 2025</h2>
              </div>
              <p className="text-lg text-slate-600">
                Join the most innovative event in Tunisia. Secure your booth at Cité Culturelle de Tunis and connect
                with industry leaders, startups, and enterprises.
              </p>
              <div className="flex gap-4 pt-4">
                <Link href="/login">
                  <Button className="bg-red-800 hover:bg-red-900 text-white px-8 py-6 text-lg">Book Your Booth</Button>
                </Link>
              </div>
            </div>

            {/* Event Highlight Card */}
            <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-lg">
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-lg p-6 border border-red-100">
                  <h3 className="font-bold text-slate-900 mb-3">Event Details</h3>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-red-800 rounded-full" />
                      <span className="text-slate-700">
                        <strong>Venue:</strong> Cité Culturelle de Tunis
                      </span>
                    </li>
                    <li className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-red-800 rounded-full" />
                      <span className="text-slate-700">
                        <strong>Total Booths:</strong> 20 premium spots
                      </span>
                    </li>
                    <li className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-red-800 rounded-full" />
                      <span className="text-slate-700">
                        <strong>Sizes:</strong> 3m to 15m booths
                      </span>
                    </li>
                    <li className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-red-800 rounded-full" />
                      <span className="text-slate-700">
                        <strong>Real-time:</strong> Live booth availability
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-sm text-red-900">
                    <strong>Early Bird Offer:</strong> Book now and get premium placement!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="py-20 border-t border-slate-200">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Why Choose Jet'Xpo?</h2>
            <p className="text-lg text-slate-600">Everything you need for a successful event presence</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: "🎯",
                title: "Real-Time Availability",
                description: "See booth availability instantly and book immediately",
              },
              {
                icon: "📍",
                title: "Prime Locations",
                description: "Choose from strategically placed booths with optimal visibility",
              },
              {
                icon: "🚀",
                title: "Easy Management",
                description: "Manage your booth booking with a simple, intuitive interface",
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="bg-white rounded-lg border border-slate-200 p-6 hover:border-red-300 hover:shadow-lg transition-all"
              >
                <div className="text-3xl mb-4">{feature.icon}</div>
                <h3 className="font-bold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-slate-600 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="py-16 bg-gradient-to-r from-red-800 to-red-900 rounded-xl mb-20">
          <div className="text-center space-y-6 text-white">
            <h2 className="text-3xl font-bold">Ready to Showcase Your Brand?</h2>
            <p className="text-red-100 text-lg max-w-2xl mx-auto">
              Join 15 companies already booked for Jet'Xpo 2025. Secure your booth today!
            </p>
            <Link href="/login">
              <Button className="bg-white text-red-800 hover:bg-slate-100 px-8 py-6 text-lg">
                Book Your Booth Now
              </Button>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 border-t border-slate-800">
        <div className="container mx-auto px-4 text-center">
          <p>Jet'Xpo 2025 • Cité Culturelle de Tunis</p>
          <p className="text-sm mt-2">© 2025 All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
