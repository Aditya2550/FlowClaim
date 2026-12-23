import api from "./axios";

export async function getCompanyPolicy() {
  const { data } = await api.get("/companies/policy");
  return data?.data || data;
}

export async function updateCompanyPolicy(payload) {
  const { data } = await api.put("/companies/policy", payload);
  return data?.data || data;
}

