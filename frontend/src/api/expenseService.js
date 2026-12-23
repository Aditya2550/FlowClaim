import api from "./axios";

export async function getExpenses(params = {}) {
  const { data } = await api.get("/expenses", { params });
  return data?.data || [];
}

export async function getExpenseById(id) {
  try {
    const { data } = await api.get(`/expenses/${id}`);
    return data?.data || data;
  } catch {
    const { data } = await api.get(`/expenses/${id}/approval-status`);
    return data?.data || data;
  }
}

export async function createExpense(payload) {
  const { data } = await api.post("/expenses", payload);
  return data?.data || data;
}

export async function updateExpense(id, payload) {
  const { data } = await api.put(`/expenses/${id}`, payload);
  return data?.data || data;
}

export async function resubmitExpense(id, payload = {}) {
  const { data } = await api.post(`/expenses/${id}/resubmit`, payload);
  return data?.data || data;
}

export async function approveExpense(id, payload = {}) {
  const { data } = await api.patch(`/expenses/${id}/approve`, payload);
  return data?.data || data;
}

export async function rejectExpense(id, payload) {
  const { data } = await api.patch(`/expenses/${id}/reject`, payload);
  return data?.data || data;
}

export async function getApprovalStatus(id) {
  const { data } = await api.get(`/expenses/${id}/approval-status`);
  return data?.data || data;
}

export async function getPayouts(payoutStatus = "all") {
  const { data } = await api.get("/expenses/payouts", {
    params: payoutStatus && payoutStatus !== "all" ? { payout_status: payoutStatus } : {},
  });
  return data?.data || [];
}

export async function payExpense(id, payload) {
  const { data } = await api.patch(`/expenses/${id}/pay`, payload);
  return data?.data || data;
}

export async function batchPayExpenses(payload) {
  const { data } = await api.patch("/expenses/payouts/batch", payload);
  return data?.data || data;
}
