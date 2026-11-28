import { DEFAULT_SITE } from "../engine/config";
import type { ModuleDefinition, ModuleKey, TradeInput } from "./types";

export const MODULE_KEYS: ModuleKey[] = ["route", "weather", "counterparty", "price", "power"];

export const MODULES: Record<ModuleKey, ModuleDefinition> = {
  route: {
    key: "route",
    title: "Route and cargo",
    description: "Port queues, vessel state, delay risk, revised arrival and delivery windows.",
    calls: (input) => [
      { id: "route-port", intent: "LIVE_PORT_CONGESTION_GENERAL", params: { port: input.port }, capUsd: 0.01, label: "Port congestion", requiredFields: ["wait_hours", "congestion_level"] },
      { id: "route-vessel", intent: "VESSEL_TELEMETRY_VERIFY_GENERAL", params: { vessel: input.vessel }, capUsd: 0.01, label: "Vessel telemetry", requiredFields: ["speed_knots", "latitude", "longitude"] },
      { id: "route-delay", intent: "SHIPMENT_DELAY_RISK_GENERAL", params: { shipment: input.shipment }, capUsd: 0.01, label: "Delay risk", requiredFields: ["risk_level", "delay_probability"] },
      { id: "route-eta", intent: "ROUTE_ETA_GENERAL", params: { origin: input.origin, destination: input.destination }, capUsd: 0.01, label: "Route ETA", requiredFields: ["duration"] },
      { id: "route-window", intent: "DELIVERY_WINDOW_VERIFY_GENERAL", params: { carrier: input.carrier, route: input.route }, capUsd: 0.01, label: "Delivery window", requiredFields: ["transit_days_min", "transit_days_max"] },
    ],
  },
  weather: {
    key: "weather",
    title: "Weather and physical risk",
    description: "Storm exposure, site imagery and local air constraints around the route.",
    calls: (input) => [
      { id: "weather-storm", intent: "STORM_ALERT_GENERAL", params: { location: input.destination, window_hours: 24 }, capUsd: 0.01, label: "Storm alert", requiredFields: ["risk_level", "peak_gust_kmh"] },
      { id: "weather-satellite", intent: "SATELLITE_IMAGERY_ANALYSIS_GENERAL", params: { location: input.origin, question: "Is the loading site operational?" }, capUsd: 0.01, label: "Site imagery", requiredFields: ["capture_date", "findings"] },
      { id: "weather-aqi", intent: "AIR_QUALITY_INDEX_GENERAL", params: {}, capUsd: 0.01, label: "Air quality", requiredFields: [] },
    ],
  },
  counterparty: {
    key: "counterparty",
    title: "Counterparty and compliance",
    description: "Registry existence, sanctions, credit, reserve, invoice, purchase order and contract obligations.",
    calls: (input) => [
      { id: "cp-registry", intent: "CORPORATE_REGISTRY_LOOKUP_GENERAL", params: { company: input.counterparty, jurisdiction: input.jurisdiction }, capUsd: 0.01, label: "Registry lookup", requiredFields: ["legal_name", "active"] },
      { id: "cp-sanctions", intent: "SANCTIONS_SCREENING_MATCH_GENERAL", params: { name: input.counterparty }, capUsd: 0.01, label: "Sanctions screen", requiredFields: ["matched"] },
      { id: "cp-credit", intent: "CREDIT_SCORE_VERIFY_GENERAL", params: {}, capUsd: 0.01, label: "Credit signal", requiredFields: [] },
      { id: "cp-reserve", intent: "ASSET_RESERVE_ATTESTATION_GENERAL", params: { asset: input.commodity }, capUsd: 0.01, label: "Reserve attestation", requiredFields: ["attested_reserve"] },
      { id: "cp-invoice", intent: "INVOICE_LEDGER_RECONCILE_GENERAL", params: { invoice: input.invoiceId, ledger: input.ledgerId }, capUsd: 0.01, label: "Invoice reconcile", requiredFields: ["reconciled"] },
      { id: "cp-po", intent: "PURCHASE_ORDER_VERIFY_GENERAL", params: { po_number: input.poNumber, vendor: input.counterparty }, capUsd: 0.01, label: "Purchase order", requiredFields: ["verified"] },
      { id: "cp-contract", intent: "CONTRACT_OBLIGATION_AUDIT_GENERAL", params: { contract: input.contractId }, capUsd: 0.01, label: "Contract obligations", requiredFields: ["verdict"] },
    ],
  },
  price: {
    key: "price",
    title: "Price and spread",
    description: "Observed physical price, market data, energy input, currency, macro rate and a dollar check.",
    calls: (input) => [
      { id: "price-shelf", intent: "LIVE_SHELF_PRICE_GENERAL", params: { product: input.commodity, store: input.market }, capUsd: 0.01, label: "Observed price", requiredFields: ["price", "currency"] },
      { id: "price-financial", intent: "FINANCIAL_DATA_GENERAL", params: { asset: input.commodity }, capUsd: 0.01, label: "Financial data", requiredFields: ["market_cap_usd", "volume_24h_usd"] },
      { id: "price-gas", intent: "GAS_PRICE_GENERAL", params: { chain: "ethereum" }, capUsd: 0.01, label: "Gas price", requiredFields: ["gas_price_gwei"] },
      { id: "price-fx", intent: "FX_NOW_EUR", params: { currency: "USD" }, capUsd: 0.01, label: "EUR rate", requiredFields: ["rate"] },
      { id: "price-macro", intent: "MACRO_ECONOMIC_INDICATOR_GENERAL", params: { indicator: "interest_rate", country: "US", year: 2026 }, capUsd: 0.01, label: "Macro rate", requiredFields: ["rate_pct"] },
      { id: "price-btc", intent: "CRYPTO_PRICE_USD", params: { symbol: "BTC" }, capUsd: 0.01, label: "BTC dollar check", requiredFields: ["price_usd"] },
    ],
  },
  power: {
    key: "power",
    title: "Power and compute",
    description: "The existing hourly hash, lease or curtail allocation engine, now one module of the desk.",
    calls: () => [],
  },
};

export const DEFAULT_TRADE: TradeInput = {
  commodity: "copper",
  route: "Shanghai to Rotterdam",
  origin: "Shanghai",
  destination: "Rotterdam",
  port: "Shanghai",
  vessel: "Pacific Meridian",
  shipment: "SHIP-2401",
  carrier: "Maersk",
  counterparty: "Meridian Metals BV",
  jurisdiction: "NL",
  market: "LME",
  volume: 25000,
  unit: "tonnes",
  entryUsd: 9200,
  expectedExitUsd: 9250,
  freightUsdPerUnit: 18,
  feesUsd: 40000,
  notionalUsd: 230000000,
  threshold: 62,
  modules: ["route", "weather", "counterparty", "price", "power"],
  budgetUsd: 0.5,
  site: DEFAULT_SITE,
  invoiceId: "INV-2026-0271",
  ledgerId: "LEDGER-2026-11",
  poNumber: "PO-88214",
  contractId: "CONTRACT-MER-2026",
};
