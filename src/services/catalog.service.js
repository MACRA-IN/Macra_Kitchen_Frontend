/**
 * Staff and Issues Catalog Service
 */

import { apiClient } from "./api-client";

export async function fetchStaff() {
  return apiClient("/kitchen/staff", { method: "GET" });
}

export async function fetchIssues(status) {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return apiClient(`/kitchen/issues${query}`, { method: "GET" });
}

export async function createIssue(data) {
  return apiClient("/kitchen/issues", {
    method: "POST",
    body: JSON.stringify(data),
  });
}
