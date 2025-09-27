# Requirements Document: Pricing & Scheduling Service

## 1. Project Overview

Build an **API-first Pricing & Scheduling Service** for Infinity & Beyond to monetize spare cargo capacity on their fixed routes. The core function is to match incoming customer orders to pre-existing routes, calculate prices based on cost data, and produce a feasible daily route plan. The primary interface is a REST API, with an optional lightweight administrative web UI for internal operators.

## 2. Stakeholders

*   **Business/Product Owners:** Mr. & Miss Lightyear
*   **Internal Operators:** Depot & Dispatch staff (primary users of the admin UI)
*   **Clients:** External users (companies or individuals) who submit orders via the API
*   **Truck Drivers:** Operational beneficiaries; their constraints (hours, breaks) must be modeled.
*   **Trucks:** Physical vehicles assigned to routes, each with defined capacity and driver hour limits.

## 3. Business Goals (Measurable)

*   **Increase Revenue:** Improve average route utilization from `X%` to `Y%` by filling spare capacity.
*   **Ensure Profitability:** Guarantee a minimum profit margin of `Z%` on all accepted orders and newly created pooled routes.
*   **Operational Feasibility:** Generate daily plans that are 100% compliant with driver hour regulations (max 10 hours from origin to return).
*   **Pricing Transparency:** Provide customers with a final price derived directly from a definitive cost-per-mile model plus a fixed markup.

## 4. Scope

### 4.1. Minimum Viable Product (MVP)

*   A REST API for submitting orders in the specified JSON format. Each order must be associated with a client (via `client_id`).
*   A matching engine that:
    *   Performs geospatial checks (pickup/drop-off ≤ 1 km from any point on a route).
    *   Validates available truck capacity (volume and weight) by referencing the assigned truck for each route.
    *   Calculates new route duration, adding 15 minutes per stop and accounting for deviation travel time, enforcing the 10-hour maximum.
    *   Calculates prices using a imported cost-per-mile data structure.
    *   Attaches accepted orders to existing routes, each of which is assigned a truck.
    *   Attaches accepted orders to existing routes.
*   Output of a daily route plan (JSON) including original route points with inserted pickup/drop-off waypoints.
*   Storage of unmatched orders for future aggregation.

### 4.2. Future Increments (Out of Scope for MVP)

*   Multi-tenant or marketplace features (e.g., public pricing portal).
*   Sophisticated route re-optimization (e.g., recalculating the entire route path beyond simple insertion).
*   Complex driver scheduling (payroll integration, real-time GPS telematics, advanced compliance).
*   A customer-facing UI; the MVP UI is a simple admin dashboard for internal use.
*   **Bonus:** Cargo-type incompatibility checks.
*   **Bonus:** Modeling mandatory driver breaks (30 mins after 4 hours).

## 5. Functional Requirements

### 5.1. Order Ingestion
*   **FR1:** The system must provide a REST API endpoint to accept orders.
*   **FR2:** The API must validate incoming order JSON against the provided schema, including `client_id`, `cargo.packages` (volume in CBM, weight, type), and pick-up/drop-off coordinates.

### 5.2. Route Model & Matching Engine
*   **FR3:** The system must model routes as sequences of geospatial points (lat/lon), with a fixed start (origin/depot) and end point.
*   **FR4:** For an order to be eligible for an existing route, its pickup and drop-off locations must each be within **1 km** of any segment of that route.
*   **FR5:** The system must ensure the total volume and weight of all cargo (existing + new) on a route does not exceed the assigned truck's defined capacity.
*   **FR6:** The system must calculate the time impact of a new order: **15 minutes of fixed handling time** per stop (pickup *and* drop-off) plus the travel time required for the deviation from the original route (up to the 1 km limit).
*   **FR7:** The total calculated duration of any route, from departure to return to origin, must not exceed the assigned truck's driver hour limit (default **10 hours**).

### 5.3. Pricing & Profitability
*   **FR8:** The final price for an order must be calculated as: `(Cost-to-Execute based on distance) + (Markup Percentage)`.
*   **FR9:** The system must read its cost-per-mile data from a single, versioned source (e.g., an imported and normalized database table, sourced from the provided spreadsheet).
*   **FR10:** A new "pooled" route (created from unmatched orders) may only be proposed if its total revenue exceeds its total cost by the defined minimum profit margin (e.g., 15%).

### 5.4. Order Handling & Output
*   **FR11:** Accepted orders must be assigned a route ID and stored. Each order must reference its client.
*   **FR12:** The system must produce a daily plan comprising all routes, their complete sequence of waypoints (including inserted stops), and their associated orders.
*   **FR13:** Orders that cannot be matched to any existing route must be stored in an "unmatched" state for future pooling attempts.

## 6. Non-Functional Requirements

*   **Availability:** 99.5% uptime for the core order submission and matching API during business hours.
*   **Performance:**
    *   **Hot Path:** Order matching and pricing decision returned within **300ms**.
    *   **Batch Processing:** Daily bulk planning may run as a batch job with a configurable time window.
*   **Scalability:** The architecture must support scaling from an initial load (~5 trucks/routes) to a significantly larger fleet. Geospatial queries must use optimized indices (e.g., PostGIS).
*   **Security:**
    *   All API endpoints must use TLS.
    *   API clients must authenticate via API keys or OAuth.
    *   The Admin UI must implement Role-Based Access Control (RBAC).
*   **Data Integrity:** The cost-per-mile data must be immutable after import. Each import must be versioned to ensure full auditability of pricing calculations.
*   **Auditability:** The system must maintain immutable logs for key actions: order receipt, match decisions (including constraints checked), pricing calculations, and the cost spreadsheet version used.

## 7. Data & Integration

*   **Inputs:**
    *   Orders via API (JSON)
    *   Pre-existing Fixed Routes (e.g., via spreadsheet import or DB seed)
    *   Cost-per-Mile Data (from owner-maintained spreadsheet, imported into the system)
    *   Trucks (seeded or imported, each with capacity and driver hour limit)
*   **Outputs:**
    *   Daily Route Plans (JSON: sequence of coordinates with orders)
    *   Match Receipts (API response: accepted/denied, price, route ID if accepted)
    *   Admin Reports (e.g., utilization, profitability)

## 8. Acceptance Criteria (MVP)

1.  **Ingestion:** Given a valid order JSON payload, the API returns a `202 Accepted` status.
2.  **Matching & Pricing:** Given an order that fits an existing route (within 1km, has capacity, and doesn't break the 10-hour rule), the system matches it and returns a price that is verifiably correct against the latest cost spreadsheet data plus the configured markup.
3.  **Route Validation:** All generated daily routes start and end at the origin depot and have a total calculated duration of ≤ 10 hours.
4.  **Unmatched Order Handling:** Orders that cannot be matched are persisted to the database and are available for the pooling process.
5.  **Profitability Check:** The system will only propose a new pooled route if its total revenue exceeds its total cost by at least the predefined minimum margin.
