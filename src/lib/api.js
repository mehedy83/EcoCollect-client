import { authClient } from "./auth-client";

// Production: relative URLs go through the Next.js rewrite proxy
// (first-party cookies). Local dev uses the local server directly.
const envUrl = process.env.NEXT_PUBLIC_API_URL;
const API_URL = envUrl && envUrl.includes("localhost") ? envUrl : "";

// Private APIs are protected with JWT validation on the server,
// so attach the BetterAuth JWT as a Bearer token.
const getToken = async () => {
  try {
    const { data } = await authClient.token();
    return data?.token;
  } catch {
    return undefined;
  }
};

export const request = async (path, { method = "GET", body, auth = false } = {}) => {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Could not reach the EcoCollect server. Please try again shortly.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Something went wrong. Please try again.");
  }
  return data;
};

const qs = (params = {}) => {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v !== undefined && v !== null)
  );
  const s = new URLSearchParams(clean).toString();
  return s ? `?${s}` : "";
};

export const api = {
  // ---- Public ----
  getCategories: (params) => request(`/api/categories${qs(params)}`),
  getCategory: (id) => request(`/api/categories/${id}`),
  getAreas: (params) => request(`/api/areas${qs(params)}`),
  getRecyclingCenters: (params) => request(`/api/recycling-centers${qs(params)}`),

  // ---- Customer ----
  createRequest: (body) => request("/api/requests", { method: "POST", body, auth: true }),
  getMyRequests: (params) => request(`/api/requests/my${qs(params)}`, { auth: true }),
  getRequest: (id) => request(`/api/requests/${id}`, { auth: true }),
  cancelRequest: (id) => request(`/api/requests/${id}/cancel`, { method: "PATCH", body: {}, auth: true }),
  getMyPayments: (params) => request(`/api/payments/my${qs(params)}`, { auth: true }),
  initiatePayment: (requestId) =>
    request("/api/payments/initiate", { method: "POST", body: { requestId }, auth: true }),
  verifyPayment: (tranId) => request(`/api/payments/verify/${encodeURIComponent(tranId)}`, { auth: true }),
  getCustomerDashboard: () => request("/api/dashboard/customer", { auth: true }),
  getProfile: () => request("/api/profile", { auth: true }),
  updateProfile: (body) => request("/api/profile", { method: "PATCH", body, auth: true }),

  // ---- Operator ----
  getOperatorDashboard: () => request("/api/dashboard/operator", { auth: true }),
  getOperatorRequests: (params) => request(`/api/operator/requests${qs(params)}`, { auth: true }),
  getOperatorRequest: (id) => request(`/api/requests/${id}`, { auth: true }),
  scheduleRequest: (id, body) =>
    request(`/api/operator/requests/${id}/schedule`, { method: "PATCH", body, auth: true }),
  collectRequest: (id, body) =>
    request(`/api/operator/requests/${id}/collect`, { method: "PATCH", body, auth: true }),
  getOperatorRecycling: (params) => request(`/api/operator/recycling${qs(params)}`, { auth: true }),
  saveRecycling: (id, body) =>
    request(`/api/operator/requests/${id}/recycling`, { method: "PATCH", body, auth: true }),
  completeRequest: (id) =>
    request(`/api/operator/requests/${id}/complete`, { method: "PATCH", body: {}, auth: true }),

  // ---- Admin ----
  getAdminDashboard: () => request("/api/dashboard/admin", { auth: true }),
  getAdminCategories: (params) => request(`/api/admin/categories${qs(params)}`, { auth: true }),
  createCategory: (body) => request("/api/admin/categories", { method: "POST", body, auth: true }),
  updateCategory: (id, body) => request(`/api/admin/categories/${id}`, { method: "PATCH", body, auth: true }),
  deleteCategory: (id) => request(`/api/admin/categories/${id}`, { method: "DELETE", auth: true }),
  getAdminAreas: (params) => request(`/api/admin/areas${qs(params)}`, { auth: true }),
  createArea: (body) => request("/api/admin/areas", { method: "POST", body, auth: true }),
  updateArea: (id, body) => request(`/api/admin/areas/${id}`, { method: "PATCH", body, auth: true }),
  deleteArea: (id) => request(`/api/admin/areas/${id}`, { method: "DELETE", auth: true }),
  getAdminCenters: (params) => request(`/api/admin/recycling-centers${qs(params)}`, { auth: true }),
  createCenter: (body) => request("/api/admin/recycling-centers", { method: "POST", body, auth: true }),
  updateCenter: (id, body) =>
    request(`/api/admin/recycling-centers/${id}`, { method: "PATCH", body, auth: true }),
  deleteCenter: (id) => request(`/api/admin/recycling-centers/${id}`, { method: "DELETE", auth: true }),
  getOperators: (params) => request(`/api/admin/operators${qs(params)}`, { auth: true }),
  createOperator: (body) => request("/api/admin/operators", { method: "POST", body, auth: true }),
  getOperator: (id) => request(`/api/admin/operators/${id}`, { auth: true }),
  updateOperator: (id, body) => request(`/api/admin/operators/${id}`, { method: "PATCH", body, auth: true }),
  deleteOperator: (id) => request(`/api/admin/operators/${id}`, { method: "DELETE", auth: true }),
  getAdminRequests: (params) => request(`/api/admin/requests${qs(params)}`, { auth: true }),
  approveRequest: (id, operatorId) =>
    request(`/api/admin/requests/${id}/approve`, { method: "PATCH", body: { operatorId }, auth: true }),
  rejectRequest: (id, reason) =>
    request(`/api/admin/requests/${id}/reject`, { method: "PATCH", body: { reason }, auth: true }),
  reassignRequest: (id, operatorId) =>
    request(`/api/admin/requests/${id}/reassign`, { method: "PATCH", body: { operatorId }, auth: true }),
  getTransactions: (params) => request(`/api/admin/transactions${qs(params)}`, { auth: true }),

  // ---- Notifications / AI / Upload ----
  getNotifications: () => request("/api/notifications", { auth: true }),
  markNotificationRead: (id) =>
    request(`/api/notifications/${id}/read`, { method: "PATCH", body: {}, auth: true }),
  markAllNotificationsRead: () =>
    request("/api/notifications/read-all", { method: "PATCH", body: {}, auth: true }),
  aiChat: (message, history) =>
    request("/api/ai/chat", { method: "POST", body: { message, history }, auth: true }),
  uploadSignature: () => request("/api/uploads/signature", { method: "POST", body: {}, auth: true }),
};
