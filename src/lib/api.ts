const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

const toJson = async (response: Response) => {
  const data = await response.json();
  if (!response.ok) {
    const error = (data && (data.error || data.message)) || 'Request failed';
    throw new Error(error);
  }
  return data;
};

export const publicApi = {
  estimateRide: async (payload: {
    companyId?: string;
    pickupLatitude: number;
    pickupLongitude: number;
    dropoffLatitude: number;
    dropoffLongitude: number;
    vehicleType?: string;
    jobType?: string;
    scheduledTime?: string | null;
  }) => {
    const response = await fetch(`${API_BASE_URL}/public/dispatch/estimate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    return toJson(response);
  },

  createPublicJob: async (payload: any) => {
    const response = await fetch(`${API_BASE_URL}/public/dispatch/jobs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    return toJson(response);
  },

  getJobStatus: async (jobIdentifier: string) => {
    const response = await fetch(`${API_BASE_URL}/public/jobs/${jobIdentifier}/status`);
    return toJson(response);
  },

  submitCompanySignup: async (payload: any) => {
    const response = await fetch(`${API_BASE_URL}/public/company-signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    return toJson(response);
  }
};
