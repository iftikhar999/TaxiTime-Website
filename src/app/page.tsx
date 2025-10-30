'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { siteConfig } from '../config/site';

const features = [
  {
    title: '24/7 Availability',
    description: 'Round-the-clock dispatch operations with real humans overseeing every ride.',
    icon: (
      <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    title: 'Professional Drivers',
    description: 'Background-checked, licensed, and continuously trained to meet regulatory standards.',
    icon: (
      <svg className="w-8 h-8 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    title: 'Transparent Pricing',
    description: 'Live tariff engine with distance, time, and surcharge rules published upfront.',
    icon: (
      <svg className="w-8 h-8 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
      </svg>
    ),
  },
];

const services = [
  { title: 'City Rides', description: 'On-demand urban transport with guaranteed ETAs.' },
  { title: 'Airport Transfer', description: 'Dedicated arrival & departure flows with meet-and-greet options.' },
  { title: 'Corporate Travel', description: 'Centralised billing, policy controls, and executive fleets.' },
  { title: 'Scheduled Rides', description: 'Pre-booked rides with real-time tracking and alerts.' },
];

export default function Home() {
  const router = useRouter();
  const [bookingForm, setBookingForm] = React.useState({
    pickup: '',
    dropoff: '',
    datetime: '',
    passengers: '1',
    vehicleType: 'standard',
  });

  const handleBookingSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams(bookingForm);
    router.push(`/book?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="relative overflow-hidden bg-primary-900 text-white">
        <div className="absolute inset-0 bg-primary-900/80" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="inline-flex items-center rounded-full bg-primary-800 px-4 py-1 text-sm font-medium uppercase tracking-wide text-primary-100">
                A&B Taxi Platform
              </span>
              <h1 className="text-4xl md:text-5xl font-bold leading-tight">
                Seamless mobility for passengers, partners, and operators.
              </h1>
              <p className="text-lg text-primary-100">
                Dispatch, billing, analytics, and passenger experience delivered in one connected taxi platform.
                Book instantly, monitor every ride, and grow your fleet with enterprise-grade tooling.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/book" className="btn-primary">
                  Book a Ride
                </Link>
                <Link href="/company-signup" className="btn-secondary">
                  Partner with Us
                </Link>
              </div>
            </div>

            <div className="card bg-white text-gray-900">
              <h2 className="text-xl font-semibold mb-4">Quick booking</h2>
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <div>
                  <label className="form-label">Pickup Location</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Enter pickup address"
                    value={bookingForm.pickup}
                    onChange={(event) =>
                      setBookingForm((prev) => ({ ...prev, pickup: event.target.value }))
                    }
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Drop-off Location</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Enter destination"
                    value={bookingForm.dropoff}
                    onChange={(event) =>
                      setBookingForm((prev) => ({ ...prev, dropoff: event.target.value }))
                    }
                    required
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Date &amp; Time</label>
                    <input
                      type="datetime-local"
                      className="input"
                      value={bookingForm.datetime}
                      onChange={(event) =>
                        setBookingForm((prev) => ({ ...prev, datetime: event.target.value }))
                      }
                    />
                  </div>
                  <div>
                    <label className="form-label">Vehicle Type</label>
                    <select
                      className="input"
                      value={bookingForm.vehicleType}
                      onChange={(event) =>
                        setBookingForm((prev) => ({ ...prev, vehicleType: event.target.value }))
                      }
                    >
                      <option value="standard">Standard</option>
                      <option value="premium">Premium</option>
                      <option value="luxury">Luxury</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="btn-primary w-full">
                  Continue to Booking
                </button>
                <p className="text-xs text-gray-500">
                  You&apos;ll be redirected to the booking wizard where you can confirm your trip details.
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Why choose A&amp;B Taxi?</h2>
            <p className="mt-3 text-lg text-gray-600 max-w-3xl mx-auto">
              Built on the same design system as our owner and admin panels, ensuring a unified brand and customer experience across every touchpoint.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div key={feature.title} className="card text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-50">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Our services</h2>
            <p className="text-lg text-gray-600">
              Comprehensive mobility solutions across passenger, corporate, and partner channels.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service) => (
              <div key={service.title} className="card text-center">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{service.title}</h3>
                <p className="text-sm text-gray-600">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-primary-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-white p-8 shadow-sm md:p-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
              <div className="space-y-4">
                <h2 className="text-3xl font-bold text-gray-900">Powered by live analytics &amp; automation</h2>
                <p className="text-gray-600">
                  Dispatchers receive real-time dashboards, owners manage compliance and billing, and passengers enjoy self-service tools—all within the same design language.
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start gap-2">
                    <span className="mt-1 h-2 w-2 rounded-full bg-success-500" />
                    Live tariff engine with zone- and time-based rules.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 h-2 w-2 rounded-full bg-success-500" />
                    Integrated compliance workflows for company onboarding.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 h-2 w-2 rounded-full bg-success-500" />
                    Google Maps powered tracking for passengers and dispatch teams.
                  </li>
                </ul>
              </div>
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900">Need help?</h3>
                <p className="mt-2 text-sm text-gray-600">
                  Our support specialists can help configure zones, tariffs, or integrations for your fleet.
                </p>
                <div className="mt-4 space-y-3 text-sm text-gray-700">
                  <p>
                    <span className="font-medium">Email:</span>{' '}
                    <a className="text-primary-600 hover:text-primary-700" href={`mailto:${siteConfig.company.email}`}>
                      {siteConfig.company.email}
                    </a>
                  </p>
                  <p>
                    <span className="font-medium">Phone:</span>{' '}
                    <a className="text-primary-600 hover:text-primary-700" href={`tel:${siteConfig.company.phone}`}>
                      {siteConfig.company.phone}
                    </a>
                  </p>
                  <p>
                    <span className="font-medium">HQ:</span> {siteConfig.company.address}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
