export function getApiBaseUrl() {
  const custom = localStorage.getItem('civicnexus_api_url');
  if (custom && custom.trim()) return custom.trim().replace(/\/+$/, '');
  return import.meta.env.VITE_API_URL || '';
}

export function setApiBaseUrl(url) {
  if (!url || !url.trim()) {
    localStorage.removeItem('civicnexus_api_url');
  } else {
    localStorage.setItem('civicnexus_api_url', url.trim().replace(/\/+$/, ''));
  }
}

function getRoleHeader() {
  return localStorage.getItem('civicnexus_role') || 'Administrator';
}

async function request(path, options = {}) {
  const base = getApiBaseUrl();
  const headers = {
    'X-Civic-Role': getRoleHeader(),
    ...(options.body instanceof FormData ? undefined : { 'Content-Type': 'application/json' }),
    ...options.headers,
  };

  const res = await fetch(`${base}${path}`, { ...options, headers });
  if (!res.ok) {
    let errText = `HTTP ${res.status}`;
    try {
      const json = await res.json();
      errText = json.detail || errText;
    } catch {
      // ignore json parse error
    }
    throw new Error(errText);
  }
  return res.json();
}

export const api = {
  getHealth: () => request('/api/health'),
  loginRole: (role, panchayatId) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify({ role, panchayat_id: panchayatId }) }),
  getPanchayats: () => request('/api/panchayats'),
  createPanchayat: (payload) =>
    request('/api/panchayats', { method: 'POST', body: JSON.stringify(payload) }),
  getDashboard: (panchayatId) => request(`/api/dashboard?panchayat_id=${encodeURIComponent(panchayatId)}`),
  getIssues: (panchayatId, params = {}) => {
    const q = new URLSearchParams({ panchayat_id: panchayatId, ...params });
    return request(`/api/issues?${q.toString()}`);
  },
  createIssue: (payload) => request('/api/issues', { method: 'POST', body: JSON.stringify(payload) }),
  getPriorityQueue: (panchayatId, includeResolved = false) =>
    request(`/api/priority?panchayat_id=${encodeURIComponent(panchayatId)}&include_resolved=${includeResolved}`),
  getRecurringProblems: (panchayatId) =>
    request(`/api/recurring-problems?panchayat_id=${encodeURIComponent(panchayatId)}`),
  getHotspots: (panchayatId) => request(`/api/hotspots?panchayat_id=${encodeURIComponent(panchayatId)}`),
  getPredictions: (panchayatId) => request(`/api/predictions?panchayat_id=${encodeURIComponent(panchayatId)}`),
  getResolvers: () => request('/api/resolvers'),
  matchResolver: (issueId) =>
    request('/api/resolver-match', { method: 'POST', body: JSON.stringify({ issue_id: issueId }) }),
  approveResolver: (payload) =>
    request('/api/resolver-approve', { method: 'POST', body: JSON.stringify(payload) }),
  getWorks: (panchayatId, params = {}) => {
    const q = new URLSearchParams({ panchayat_id: panchayatId, ...params });
    return request(`/api/works?${q.toString()}`);
  },
  importWorksCsv: (panchayatId, file) => {
    const fd = new FormData();
    fd.append('file', file);
    return request(`/api/works/import-csv?panchayat_id=${encodeURIComponent(panchayatId)}`, {
      method: 'POST',
      body: fd,
    });
  },
  submitEvidence: (payload) =>
    request('/api/evidence', { method: 'POST', body: JSON.stringify(payload) }),
  analyseEvidence: (payload) =>
    request('/api/evidence/analyse', { method: 'POST', body: JSON.stringify(payload) }),
  verifyResolution: (payload) =>
    request('/api/verification', { method: 'POST', body: JSON.stringify(payload) }),
  getVillageReport: (panchayatId) =>
    request(`/api/reports/village-priority?panchayat_id=${encodeURIComponent(panchayatId)}`),
  getDataSources: () => request('/api/data-sources'),
  getEmergencyContacts: () => request('/api/emergency-contacts'),
  getInitiatives: (panchayatId) =>
    request(`/api/initiatives${panchayatId ? `?panchayat_id=${encodeURIComponent(panchayatId)}` : ''}`),
  expressInitiativeInterest: (payload) =>
    request('/api/initiatives/interest', { method: 'POST', body: JSON.stringify(payload) }),
  getBounties: (panchayatId) =>
    request(`/api/bounties${panchayatId ? `?panchayat_id=${encodeURIComponent(panchayatId)}` : ''}`),
  createBounty: (payload) => request('/api/bounties', { method: 'POST', body: JSON.stringify(payload) }),
  applyBounty: (payload) => request('/api/bounties/apply', { method: 'POST', body: JSON.stringify(payload) }),
  verifyBounty: (bountyId) => request(`/api/bounties/${encodeURIComponent(bountyId)}/verify`, { method: 'POST' }),
  resetDemo: () => request('/api/demo/reset', { method: 'POST' }),
};
