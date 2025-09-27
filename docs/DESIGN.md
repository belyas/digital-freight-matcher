
# Technical Design Document: Pricing & Scheduling Service

## 1. High-Level Architecture

The system is implemented as a monolithic Express backend (Node.js) exposing a REST API, with a React-based frontend (Client/Admin UI). All business logic, including order matching and pricing, is handled synchronously in the backend. PostgreSQL with PostGIS is used as the primary database for geospatial queries and persistent storage.

### Architecture Diagram

![Actual mermaid architecture](mermaid_simple_architecture.png)

**Design Rationale:**
*   **API-First:** The backend exposes a REST API for all client and admin operations, enabling clear separation between frontend and backend.
*   **Geospatial Data:** PostgreSQL + PostGIS provides robust ACID compliance and efficient spatial queries (e.g., `ST_DWithin` for proximity).
*   **Simplicity:** No message queue, Redis, or external blob storage is used; all matching and pricing logic is performed synchronously in the backend.
*   **Observability:** Logging and error handling are built into the backend for debugging and auditing.


## 2. Data Model (Core Entities)

![DB UML](db-uml.png)

## 3. Matching Algorithm (Current Implementation)

The matching process is performed synchronously in the Express backend when a new order is submitted. The flow is as follows:

1.  **Order Reception & Validation:**
    *   The backend receives a new order via the `/orders` endpoint, validates the payload, and persists it with a `pending` status.

2.  **Candidate Route Identification:**
    *   The backend uses a PostGIS geospatial query to find candidate routes whose paths are within a specified distance of the order's pickup and dropoff points, and match the scheduled date.
    *   Example query:
        ```sql
        SELECT id FROM routes
        WHERE ST_DWithin(route_path, ST_SetSRID(ST_MakePoint($pickup_lon, $pickup_lat), 4326), 1000)
          AND ST_DWithin(route_path, ST_SetSRID(ST_MakePoint($dropoff_lon, $dropoff_lat), 4326), 1000)
          AND scheduled_date = $target_date;
        ```

3.  **Constraint Checking:**
    *   For each candidate route, the backend checks:
        *   **Capacity:** Whether the route has enough available volume and weight for the order.
        *   **Time:** Calculates the new route duration if the order is inserted, including deviation and service time. Ensures total duration does not exceed 10 hours (600 minutes).

4.  **Pricing & Profitability:**
    *   For the first candidate route that passes constraints, the backend calculates the price using the cost data and markup from the current pricing version.
    *   Pricing formula:
        *   `incremental_cost = (additional_miles * cost_per_mile)`
        *   `final_price = incremental_cost * (1 + markup_percent)`

5.  **Outcome:**
    *   **Success:** The order is updated to `matched`, its `price` and `pricing_version_id` are set, and the route's metadata is updated. The  route_points is updated to include the new waypoints.
    *   **Failure:** If no candidate route is found, the order status is set to `pooled` for future batch processing.


## 4. API Contract (Current Endpoints)

| Endpoint | Method | Description | Request Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| `/orders` | `POST` | Submit a new order. | Order JSON (must include `client_id`, pickup, dropoff, volume, weight) | `200 OK` with `{ id, status, matched_route_id, price }` |
| `/orders/{id}` | `GET` | Get order status and details. | - | `200 OK` with full Order JSON (includes client info, route info, pricing) |
| `/routes` | `GET` | List all routes or get daily route plan. | Optional date param | `200 OK` with `{ routes: [ {id, path, orders: [] } ] }` |
| `/clients` | `POST` | Create a new client. | Client JSON | `201 Created` with client info |
| `/clients` | `GET` | List all clients. | - | `200 OK` with `{ clients: [] }` |
| `/admin/pricing/versions` | `POST` | Upload a new pricing version. | Pricing JSON | `201 Created` with new version ID |
| `/admin/pooled-orders` | `GET` | List unmatched/pooled orders. | - | `200 OK` with `{ orders: [] }` |

**Error Responses:** Standard HTTP codes (4xx for client errors, 5xx for server errors). Validation errors return `422 Unprocessable Entity` with details.


## 5. Storage & Indexing

*   **Primary DB:** **PostgreSQL with PostGIS extension**. All persistent data is stored in PostgreSQL, with PostGIS used for geospatial queries and indexing (e.g., GIST index on GEOGRAPHY columns).
*   **No Caching/Queue/Blob Storage:** The current implementation does not use Redis, message queues, or external blob storage. All operations are performed synchronously and data is stored in the database.


## 6. Operational Concerns

*   **Pricing Version Ingestion:** The `/admin/pricing/versions` endpoint accepts new pricing data as JSON, validates the schema, and stores it in the `pricing_versions` table.
*   **Batch Planning:** Pooled orders are processed manually or via scheduled backend jobs to attempt aggregation into new routes. All logic is handled in the backend.
*   **Monitoring:** Key metrics are logged in the backend: `orders.submitted`, `orders.matched`, `orders.pooled`, `matching.latency`, `pricing.calculations`, `route.utilization.percent`.


## 7. Security & Compliance

*   **Authentication:** API keys for machine clients and session-based authentication for the Admin UI (if implemented).
*   **Authorization:** Role-based access control (RBAC) in the Admin UI (e.g., Dispatcher, Admin roles).
*   **Auditability:** The `pricing_version_id` on each matched order links to the exact pricing data used for calculation.


## 8. Scalability & Resiliency

*   **Stateless Backend:** The Express backend is stateless and can be horizontally scaled behind a load balancer.
*   **Synchronous Processing:** All matching and pricing logic is performed synchronously in the backend; no distributed workers or queues are used.
*   **Fallbacks:** If pricing data is unavailable, the backend returns a `503 Service Unavailable` error and does not match orders with stale or missing cost data.


## 9. Extensibility & Roadmap

*   **Phase 2:** Integrate an optimization engine for smarter multi-stop and pooled route creation.
*   **Phase 3:** Add real-time tracking and ETA features by consuming telematics data.
*   **Phase 4:** Expand to a marketplace model, exposing APIs to external carriers and supporting spot bidding.


## 10. Risks & Mitigations

| Risk | Mitigation |
| :--- | :--- |
| **Geospatial Query Performance** | Implement GIST indexing on GEOGRAPHY columns. Optimize queries and monitor performance. |
| **Pricing Data Corruption** | Enforce strict schema validation on pricing data upload. Store immutable versions. Never edit a version in-place. |
| **Unprofitable Pooled Routes** | Define profitability thresholds (e.g., 15% margin). Require manual review before confirming pooled routes. |
| **Race Condition on Route Capacity** | Use optimistic or pessimistic locking (e.g., SELECT FOR UPDATE) during matching to prevent double-booking. |