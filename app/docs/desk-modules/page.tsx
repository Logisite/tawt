import DocsShell from "@/components/DocsShell";

const MODULE_ROWS = [
  {
    title: "Route and cargo",
    body: "Arrival and handling exposure for the paper position.",
    intents: [
      ["LIVE_PORT_CONGESTION_GENERAL", "17", "Port queue and wait hours"],
      ["VESSEL_TELEMETRY_VERIFY_GENERAL", "19", "Vessel position and speed"],
      ["SHIPMENT_DELAY_RISK_GENERAL", "15", "Delay probability and factors"],
      ["ROUTE_ETA_GENERAL", "20", "Revised travel duration"],
      ["DELIVERY_WINDOW_VERIFY_GENERAL", "19", "Carrier transit window"],
    ],
  },
  {
    title: "Weather and physical risk",
    body: "Physical events that change the risk adjustment.",
    intents: [
      ["STORM_ALERT_GENERAL", "22", "Risk level, gust and precipitation"],
      ["SATELLITE_IMAGERY_ANALYSIS_GENERAL", "16", "Site state from imagery"],
      ["AIR_QUALITY_INDEX_GENERAL", "24", "Local handling constraints"],
    ],
  },
  {
    title: "Counterparty and compliance",
    body: "Whether the trade may be escalated at all.",
    intents: [
      ["CORPORATE_REGISTRY_LOOKUP_GENERAL", "29", "Legal name and active status"],
      ["SANCTIONS_SCREENING_MATCH_GENERAL", "32", "Sanctions exposure"],
      ["CREDIT_SCORE_VERIFY_GENERAL", "13", "Credit signal"],
      ["ASSET_RESERVE_ATTESTATION_GENERAL", "25", "Attested reserve"],
      ["INVOICE_LEDGER_RECONCILE_GENERAL", "17", "Invoice and ledger match"],
      ["PURCHASE_ORDER_VERIFY_GENERAL", "16", "Purchase order validity"],
      ["CONTRACT_OBLIGATION_AUDIT_GENERAL", "15", "Contract obligations"],
    ],
  },
  {
    title: "Price and spread",
    body: "Entry, exit, currency and discounting.",
    intents: [
      ["LIVE_SHELF_PRICE_GENERAL", "27", "Observed physical price"],
      ["FINANCIAL_DATA_GENERAL", "23", "Public financial context"],
      ["GAS_PRICE_GENERAL", "33", "Energy input context"],
      ["FX_NOW_EUR", "21", "Currency conversion"],
      ["MACRO_ECONOMIC_INDICATOR_GENERAL", "31", "Rate used to discount forward spread"],
      ["CRYPTO_PRICE_USD", "60", "Deterministic dollar check"],
    ],
  },
  {
    title: "Power and compute",
    body: "The allocation engine, now one module of the desk.",
    intents: [
      ["MINING_HASHPRICE_VERIFY_GENERAL", "31", "Mining revenue per petahash per day"],
      ["GRID_POWER_PRICE_GENERAL", "41", "CAISO day-ahead hourly LMP"],
      ["WEB_SEARCH_GENERAL", "30", "AI lease comparable from a published deal"],
      ["WEATHER_FORECAST_GENERAL", "29", "Thermal and storm context"],
      ["NEWS_SEARCH_GENERAL", "22", "Grid event context"],
    ],
  },
];

export default function DeskModules() {
  return (
    <DocsShell
      title="Desk modules"
      subtitle="Every intent Tawt can buy, with its live miner count and the field it contributes."
      toc={MODULE_ROWS.map((group) => ({ id: group.title.toLowerCase().replace(/[^a-z]+/g, "-"), label: group.title }))}
    >
      <p>
        All modules use one planner, one budget guard and one receipt ledger. A focused run buys one or two checks per module plus four power hours. This keeps a run inside the platform deadline while still connecting every module to the trade card.
      </p>
      {MODULE_ROWS.map((group) => (
        <div key={group.title}>
          <h2 id={group.title.toLowerCase().replace(/[^a-z]+/g, "-")}>{group.title}</h2>
          <p>{group.body}</p>
          <table>
            <thead><tr><th>Intent</th><th>Miners</th><th>Contributes</th></tr></thead>
            <tbody>
              {group.intents.map(([intent, count, role]) => (
                <tr key={intent}><td><code>{intent}</code></td><td>{count}</td><td>{role}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      <h2>Why these intents</h2>
      <p>Most of these intents have 13 to 32 miners, well below the 41 miners serving grid price or the 60 serving crypto price. Building on them puts underused Telegraph supply to work while giving the desk fields that change a real decision.</p>
    </DocsShell>
  );
}
