export const siteConfig = {
  company: {
    name: 'A&B Taxi',
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || '+1 (800) 555-2034',
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'support@abtaxi.com',
    address: process.env.NEXT_PUBLIC_CONTACT_ADDRESS || '123 Main Street, New York, NY 10001',
  },
  map: {
    defaultCenter: {
      lat: Number.parseFloat(process.env.NEXT_PUBLIC_MAP_DEFAULT_LAT ?? '40.758054'),
      lng: Number.parseFloat(process.env.NEXT_PUBLIC_MAP_DEFAULT_LNG ?? '-73.985543'),
    },
    defaultZoom: Number.parseInt(process.env.NEXT_PUBLIC_MAP_DEFAULT_ZOOM ?? '12', 10),
  },
  booking: {
    allowCompanySelection: process.env.NEXT_PUBLIC_BOOKING_COMPANY_SELECTION === 'true',
  },
};

export const getGoogleMapsApiKey = () => {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
 
  if (!apiKey) {
    console.warn('Google Maps API key is not defined. Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to enable maps.');
  }
  return apiKey;
};
