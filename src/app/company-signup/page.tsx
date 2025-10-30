'use client';

import React from 'react';
import { publicApi } from '../../lib/api';
import { siteConfig } from '../../config/site';

const CompanySignupPage = () => {
  const [form, setForm] = React.useState({
    companyName: '',
    legalName: '',
    email: '',
    phone: '',
    website: '',
    fleetSize: '',
    city: '',
    country: '',
    ownerFirstName: '',
    ownerLastName: '',
  });
  const [submitting, setSubmitting] = React.useState(false);
  const [result, setResult] = React.useState<any>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.companyName || !form.email || !form.ownerFirstName || !form.ownerLastName) {
      alert('Company name, owner name, and email are required');
      return;
    }

    try {
      setSubmitting(true);
      const response = await publicApi.submitCompanySignup(form);
      setResult(response.data);
    } catch (error: any) {
      alert(error.message || 'Failed to submit signup request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-5xl px-4">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold text-gray-900">Partner with A&amp;B Taxi</h1>
          <p className="mt-2 text-gray-600">
            Register your fleet to unlock our dispatch, billing, analytics, and compliance tooling.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.5fr,1fr]">
          <div className="card-lg">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Company information</h2>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="form-label">Brand / Operating Name *</label>
                <input
                  type="text"
                  className="input"
                  value={form.companyName}
                  onChange={(event) => setForm((prev) => ({ ...prev, companyName: event.target.value }))}
                />
              </div>
              <div>
                <label className="form-label">Legal Entity Name</label>
                <input
                  type="text"
                  className="input"
                  value={form.legalName}
                  onChange={(event) => setForm((prev) => ({ ...prev, legalName: event.target.value }))}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="form-label">Fleet Size</label>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={form.fleetSize}
                    onChange={(event) => setForm((prev) => ({ ...prev, fleetSize: event.target.value }))}
                  />
                </div>
                <div>
                  <label className="form-label">Website</label>
                  <input
                    type="text"
                    className="input"
                    value={form.website}
                    onChange={(event) => setForm((prev) => ({ ...prev, website: event.target.value }))}
                    placeholder="https://"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="form-label">Headquarters City</label>
                  <input
                    type="text"
                    className="input"
                    value={form.city}
                    onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value }))}
                  />
                </div>
                <div>
                  <label className="form-label">Country</label>
                  <input
                    type="text"
                    className="input"
                    value={form.country}
                    onChange={(event) => setForm((prev) => ({ ...prev, country: event.target.value }))}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="form-label">Contact Email *</label>
                  <input
                    type="email"
                    className="input"
                    value={form.email}
                    onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                  />
                </div>
                <div>
                  <label className="form-label">Contact Phone</label>
                  <input
                    type="tel"
                    className="input"
                    value={form.phone}
                    onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
                  />
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h3 className="text-sm font-semibold text-gray-900">Owner / Primary Contact</h3>
                <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <input
                    type="text"
                    className="input"
                    placeholder="First name"
                    value={form.ownerFirstName}
                    onChange={(event) => setForm((prev) => ({ ...prev, ownerFirstName: event.target.value }))}
                  />
                  <input
                    type="text"
                    className="input"
                    placeholder="Last name"
                    value={form.ownerLastName}
                    onChange={(event) => setForm((prev) => ({ ...prev, ownerLastName: event.target.value }))}
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary w-full" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Request Onboarding Call'}
              </button>
            </form>
          </div>

          <div className="card-lg space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">What happens next?</h2>
            <ul className="space-y-4 text-sm text-gray-600">
              <li>
                <span className="font-semibold text-gray-900">1. Review</span>
                <p>Our team reviews your information and schedules a discovery call within one business day.</p>
              </li>
              <li>
                <span className="font-semibold text-gray-900">2. Sandbox</span>
                <p>We share sandbox credentials so you can explore dispatch, billing, and analytics dashboards.</p>
              </li>
              <li>
                <span className="font-semibold text-gray-900">3. Launch Plan</span>
                <p>We map integrations (telephony, payment gateways, telematics) and plan a smooth rollout.</p>
              </li>
            </ul>

            {result && (
              <div className="rounded-lg border border-success-200 bg-success-50 p-4 text-sm text-success-800">
                <p className="font-semibold">Submission received!</p>
                <p className="mt-1">Reference ID: {result.companyId}</p>
                <p className="mt-1 text-xs">Our onboarding specialist will reach out shortly.</p>
              </div>
            )}

            <div className="rounded-lg bg-gray-900/5 p-4 text-sm text-gray-700">
              <p className="font-semibold text-gray-900">Need help right away?</p>
              <p className="mt-1">
                Email{' '}
                <a className="text-primary-600 hover:text-primary-700" href={`mailto:${siteConfig.company.email}`}>
                  {siteConfig.company.email}
                </a>{' '}
                or call{' '}
                <a className="text-primary-600 hover:text-primary-700" href={`tel:${siteConfig.company.phone}`}>
                  {siteConfig.company.phone}
                </a>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanySignupPage;
