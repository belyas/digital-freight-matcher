# Requirements Document: Pricing & Scheduling Service

## 1. Project Overview

Build an **API-first Pricing & Scheduling Service** for Infinity & Beyond to monetize spare cargo capacity on their fixed routes. The core function is to match incoming customer orders to pre-existing routes, calculate prices based on cost data, and produce a feasible daily route plan. The primary interface is a REST API, with an optional lightweight administrative web UI for internal operators.

## Run project
```sh
npm install
// dev
npm dev
// production
npm run build
npm start
// database migrations
npm run typeorm migration:run
```