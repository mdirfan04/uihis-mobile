// src/api/api.ts
import axios from "axios";

export const api = axios.create({
  baseURL: "https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis",
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});
