import './globals.css'
import { Inter } from 'next/font/google'
import Header from '../components/Header'
import Footer from '../components/Footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'A&B Taxi - Professional Taxi & Transportation Services',
  description: 'Book reliable taxi rides, schedule transportation, and enjoy professional service with A&B Taxi. Available 24/7 with modern fleet and experienced drivers.',
  keywords: 'taxi, transportation, ride booking, airport transfer, city rides, professional drivers',
  openGraph: {
    title: 'A&B Taxi - Professional Transportation Services',
    description: 'Book reliable taxi rides and transportation services. Available 24/7 with professional drivers.',
    type: 'website',
    locale: 'en_US',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="canonical" href="https://abtaxi.com" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="index, follow" />
      </head>
      <body className={inter.className}>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  )
}
