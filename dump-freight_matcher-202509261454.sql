--
-- PostgreSQL database dump
--

-- Dumped from database version 15.4 (Debian 15.4-1.pgdg110+1)
-- Dumped by pg_dump version 17.4

-- Started on 2025-09-26 14:54:11 +03

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 9 (class 2615 OID 2200)
-- Name: public; Type: SCHEMA; Schema: -; Owner: pg_database_owner
--

CREATE SCHEMA public;


ALTER SCHEMA public OWNER TO pg_database_owner;

--
-- TOC entry 4712 (class 0 OID 0)
-- Dependencies: 9
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: pg_database_owner
--

COMMENT ON SCHEMA public IS 'standard public schema';


--
-- TOC entry 12 (class 2615 OID 19226)
-- Name: tiger; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA tiger;


ALTER SCHEMA tiger OWNER TO postgres;

--
-- TOC entry 13 (class 2615 OID 19482)
-- Name: tiger_data; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA tiger_data;


ALTER SCHEMA tiger_data OWNER TO postgres;

--
-- TOC entry 11 (class 2615 OID 19052)
-- Name: topology; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA topology;


ALTER SCHEMA topology OWNER TO postgres;

--
-- TOC entry 4713 (class 0 OID 0)
-- Dependencies: 11
-- Name: SCHEMA topology; Type: COMMENT; Schema: -; Owner: postgres
--

COMMENT ON SCHEMA topology IS 'PostGIS Topology schema';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 290 (class 1259 OID 83543)
-- Name: cargo_packages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cargo_packages (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id uuid,
    volume_cbm double precision NOT NULL,
    weight_lbs double precision NOT NULL,
    type character varying
);


ALTER TABLE public.cargo_packages OWNER TO postgres;

--
-- TOC entry 284 (class 1259 OID 83458)
-- Name: clients; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.clients (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    email text NOT NULL UNIQUE
);


ALTER TABLE public.clients OWNER TO postgres;

--
-- TOC entry 289 (class 1259 OID 83517)
-- Name: orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    customer_reference character varying,
    pickup_lat double precision NOT NULL,
    pickup_lon double precision NOT NULL,
    dropoff_lat double precision NOT NULL,
    dropoff_lon double precision NOT NULL,
    cargo jsonb NOT NULL,
    status character varying NOT NULL,
    price double precision,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    "clientId" uuid,
    "matchedRouteId" uuid,
    "pricingVersionId" uuid
);


ALTER TABLE public.orders OWNER TO postgres;

--
-- TOC entry 292 (class 1259 OID 83571)
-- Name: pooled_order_orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pooled_order_orders (
    pooled_order_id uuid NOT NULL,
    order_id uuid NOT NULL
);


ALTER TABLE public.pooled_order_orders OWNER TO postgres;

--
-- TOC entry 291 (class 1259 OID 83556)
-- Name: pooled_orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pooled_orders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    notes text,
    status text DEFAULT 'proposed'::text NOT NULL,
    route_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.pooled_orders OWNER TO postgres;

--
-- TOC entry 288 (class 1259 OID 83508)
-- Name: pricing_versions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pricing_versions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    uploaded_at timestamp with time zone DEFAULT now() NOT NULL,
    cost_data jsonb,
    cost_per_mile double precision NOT NULL,
    markup_percent double precision NOT NULL,
    uploaded_by character varying
);


ALTER TABLE public.pricing_versions OWNER TO postgres;

--
-- TOC entry 287 (class 1259 OID 83495)
-- Name: route_points; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.route_points (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    route_id uuid,
    seq integer NOT NULL,
    location public.geometry(Point,4326) NOT NULL
);


ALTER TABLE public.route_points OWNER TO postgres;

--
-- TOC entry 286 (class 1259 OID 83478)
-- Name: routes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.routes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying NOT NULL,
    scheduled_date date NOT NULL,
    origin public.geometry(Point,4326) NOT NULL,
    destination public.geometry(Point,4326) NOT NULL,
    used_volume_cbm double precision DEFAULT 0 NOT NULL,
    used_weight_lbs double precision DEFAULT 0 NOT NULL,
    driver_hours_used double precision DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    "truckId" uuid NOT NULL
);


ALTER TABLE public.routes OWNER TO postgres;

--
-- TOC entry 285 (class 1259 OID 83466)
-- Name: trucks; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.trucks (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    license_plate text NOT NULL,
    capacity_volume_cbm double precision NOT NULL,
    capacity_weight_lbs double precision NOT NULL,
    driver_name text,
    type text,
    active boolean DEFAULT true NOT NULL,
    driver_hours_limit double precision DEFAULT 10 NOT NULL
);


ALTER TABLE public.trucks OWNER TO postgres;

--
-- TOC entry 4704 (class 0 OID 83543)
-- Dependencies: 290
-- Data for Name: cargo_packages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cargo_packages (id, order_id, volume_cbm, weight_lbs, type) FROM stdin;
\.


--
-- TOC entry 4698 (class 0 OID 83458)
-- Dependencies: 284
-- Data for Name: clients; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.clients (id, name, email) FROM stdin;
2b8820d1-b722-4551-96d2-31a661b51bba	Client B	clientb@example.com
bfdca941-eb17-4460-b463-7572064221da	Client A	clienta@example.com
7748b772-8f39-487f-b476-00375a7a7a05	Client C	clientc@example.com
\.


--
-- TOC entry 4703 (class 0 OID 83517)
-- Dependencies: 289
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (id, customer_reference, pickup_lat, pickup_lon, dropoff_lat, dropoff_lon, cargo, status, price, created_at, "clientId", "matchedRouteId", "pricingVersionId") FROM stdin;
af71cf14-7e00-4669-8972-7ed2585c2cd3	\N	37.7749	-122.4194	34.0522	-118.2437	{"summary": {"total_volume_cbm": 50, "total_weight_lbs": 100}, "packages": [{"type": "box", "volume_cbm": 50, "weight_lbs": 100}]}	matched	521.1341421108901	2025-09-24 18:06:51.676273+00	bfdca941-eb17-4460-b463-7572064221da	f2b889ff-a3cc-42ab-967b-7266e3c06b46	41f74659-3195-447b-9fa6-7f22674263e4
111f13ce-0b45-4940-bcca-168e6b4f6106	\N	36.204442	-121.292303	35.268098	-119.886053	{"summary": {"total_volume_cbm": 8, "total_weight_lbs": 20}, "packages": [{"type": "box", "volume_cbm": 4, "weight_lbs": 10}, {"type": "box", "volume_cbm": 2, "weight_lbs": 5}, {"type": "box", "volume_cbm": 2, "weight_lbs": 5}]}	matched	153.0092908157599	2025-09-24 20:37:52.056491+00	2b8820d1-b722-4551-96d2-31a661b51bba	aeaa02c2-35c1-428d-8225-30884073002d	41f74659-3195-447b-9fa6-7f22674263e4
a741efbd-cd61-439e-9639-c80583353331	\N	34.755205	34.610658	-120.402411	-119.095038	{"summary": {"total_volume_cbm": 100, "total_weight_lbs": 90}, "packages": [{"type": "pallet", "volume_cbm": 100, "weight_lbs": 90}]}	pooled	\N	2025-09-25 20:14:25.55233+00	bfdca941-eb17-4460-b463-7572064221da	\N	\N
02efc9f7-bc5c-4a9c-9e08-348afda6e265	\N	34.610658	34.818365	-119.095038	-120.160711	{"summary": {"total_volume_cbm": 24, "total_weight_lbs": 10}, "packages": [{"type": "box", "volume_cbm": 24, "weight_lbs": 10}]}	pooled	\N	2025-09-25 20:15:37.610773+00	bfdca941-eb17-4460-b463-7572064221da	\N	\N
15130405-5656-442c-aa11-1316645548d3	\N	40.749	-73.9875	40.784	-73.97	{"summary": {"total_volume_cbm": 100, "total_weight_lbs": 200}}	matched	1000	2025-09-25 21:12:38.527557+00	bfdca941-eb17-4460-b463-7572064221da	a1b2c3d4-e5f6-7890-abcd-1234567890ab	41f74659-3195-447b-9fa6-7f22674263e4
7e36cad1-b05d-4fff-b940-0bc1a24d373a	\N	40.7475	-73.985	40.786	-73.965	{"summary": {"total_volume_cbm": 100, "total_weight_lbs": 200}}	matched	1000	2025-09-25 21:12:38.527557+00	2b8820d1-b722-4551-96d2-31a661b51bba	a1b2c3d4-e5f6-7890-abcd-1234567890ab	41f74659-3195-447b-9fa6-7f22674263e4
2f335901-a9a5-4f42-972a-724c4a59f431	\N	40.75	-73.984	40.783	-73.969	{"summary": {"total_volume_cbm": 100, "total_weight_lbs": 200}}	matched	1000	2025-09-25 21:12:38.527557+00	2b8820d1-b722-4551-96d2-31a661b51bba	a1b2c3d4-e5f6-7890-abcd-1234567890ab	41f74659-3195-447b-9fa6-7f22674263e4
\.


--
-- TOC entry 4706 (class 0 OID 83571)
-- Dependencies: 292
-- Data for Name: pooled_order_orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pooled_order_orders (pooled_order_id, order_id) FROM stdin;
f244512e-3c99-46a3-b7fe-c4b7c7e426a6	a741efbd-cd61-439e-9639-c80583353331
9245ba0f-d0e1-45f2-9f7c-2aac1682fc3c	02efc9f7-bc5c-4a9c-9e08-348afda6e265
\.


--
-- TOC entry 4705 (class 0 OID 83556)
-- Dependencies: 291
-- Data for Name: pooled_orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pooled_orders (id, notes, status, route_id, created_at) FROM stdin;
f244512e-3c99-46a3-b7fe-c4b7c7e426a6	auto-pooled-invalid	proposed	\N	2025-09-25 20:14:25.677456+00
9245ba0f-d0e1-45f2-9f7c-2aac1682fc3c	auto-pooled-invalid	proposed	\N	2025-09-25 20:15:37.708318+00
\.


--
-- TOC entry 4702 (class 0 OID 83508)
-- Dependencies: 288
-- Data for Name: pricing_versions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pricing_versions (id, uploaded_at, cost_data, cost_per_mile, markup_percent, uploaded_by) FROM stdin;
41f74659-3195-447b-9fa6-7f22674263e4	2025-09-24 17:43:59.948433+00	\N	1.5	0	system
\.


--
-- TOC entry 4701 (class 0 OID 83495)
-- Dependencies: 287
-- Data for Name: route_points; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.route_points (id, route_id, seq, location) FROM stdin;
4c93a3a0-d79a-4fef-a2b9-24872fa10758	f2b889ff-a3cc-42ab-967b-7266e3c06b46	1	0101000020E6100000156F641EF9C34940C7BDF90D13493940
1d4a863b-ee81-4f5a-a5a9-e271aeddabe2	f2b889ff-a3cc-42ab-967b-7266e3c06b46	2	0101000020E61000000000000000C049400F4757E9EEAE3940
d1228e5b-4a10-4cd5-9d59-8cd7e767e232	aeaa02c2-35c1-428d-8225-30884073002d	1	0101000020E6100000156F641EF9C34940C7BDF90D13493940
9e4ef085-faf8-48b1-ab59-b0da0b37cb03	aeaa02c2-35c1-428d-8225-30884073002d	2	0101000020E610000054707841446449400F4757E9EE6E3940
87867e87-b122-4f92-bec4-98617285c34b	a1b2c3d4-e5f6-7890-abcd-1234567890ab	1	0101000020E610000033333333337F52C01D5A643BDF5F4440
eaf84eb9-e4dc-4a2a-926b-0f2f5717a697	a1b2c3d4-e5f6-7890-abcd-1234567890ab	2	0101000020E6100000AE47E17A147E52C03108AC1C5A644440
c50df78a-ad8c-4293-8ab5-78267e0b6ba1	a1b2c3d4-e5f6-7890-abcd-1234567890ab	1	0101000020E6100000D7A3703D0A7F52C048E17A14AE5F4440
0dcd1b6b-a3e9-4659-a160-6af3d79d2380	a1b2c3d4-e5f6-7890-abcd-1234567890ab	2	0101000020E6100000F6285C8FC27D52C0F853E3A59B644440
3163071b-abae-4c94-ab70-47036357e092	a1b2c3d4-e5f6-7890-abcd-1234567890ab	1	0101000020E6100000E5D022DBF97E52C00000000000604440
901c69d3-3cda-494d-a9aa-4388e7b21e9d	a1b2c3d4-e5f6-7890-abcd-1234567890ab	2	0101000020E6100000BC749318047E52C04E62105839644440
\.


--
-- TOC entry 4700 (class 0 OID 83478)
-- Dependencies: 286
-- Data for Name: routes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.routes (id, name, scheduled_date, origin, destination, used_volume_cbm, used_weight_lbs, driver_hours_used, created_at, "truckId") FROM stdin;
f2b889ff-a3cc-42ab-967b-7266e3c06b46	Route Doha -> Al Khor	2025-09-24	0101000020E6100000D8F50B76C3A44240E597C118911C5EC0	0101000020E61000009605137F149141406840BD1935885DC0	50	100	9.318689114052667	2025-09-24 17:42:47.524844+00	484bc7cf-a6cc-4159-b68f-390ecdc7c321
aeaa02c2-35c1-428d-8225-30884073002d	Route Civic center -> Los Angeles	2025-09-24	0101000020E6100000156F641EF9C34940C7BDF90D13493940	0101000020E610000054707841446449400F4757E9EE6E3940	8	20	2.7360441342381665	2025-09-24 17:42:47.524844+00	600ea21b-50ad-428e-871b-3bc1762591a2
a1b2c3d4-e5f6-7890-abcd-1234567890ab	NYC Sample Route	2025-09-26	0101000020E6100000B3EA73B5157F52C0C7293A92CB5F4440	0101000020E6100000CBA145B6F37D52C0780B24287E644440	300	600	2	2025-09-25 21:06:07.745948+00	484bc7cf-a6cc-4159-b68f-390ecdc7c321
\.


--
-- TOC entry 4466 (class 0 OID 18319)
-- Dependencies: 223
-- Data for Name: spatial_ref_sys; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.spatial_ref_sys (srid, auth_name, auth_srid, srtext, proj4text) FROM stdin;
\.


--
-- TOC entry 4699 (class 0 OID 83466)
-- Dependencies: 285
-- Data for Name: trucks; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.trucks (id, license_plate, capacity_volume_cbm, capacity_weight_lbs, driver_name, type, active, driver_hours_limit) FROM stdin;
484bc7cf-a6cc-4159-b68f-390ecdc7c321	ABC123	1000	2000	Alice	van	t	10
600ea21b-50ad-428e-871b-3bc1762591a2	XNKD93023	1500	3000	Bob	semi	t	10
\.


--
-- TOC entry 4470 (class 0 OID 19233)
-- Dependencies: 234
-- Data for Name: geocode_settings; Type: TABLE DATA; Schema: tiger; Owner: postgres
--

COPY tiger.geocode_settings (name, setting, unit, category, short_desc) FROM stdin;
\.


--
-- TOC entry 4471 (class 0 OID 19565)
-- Dependencies: 279
-- Data for Name: pagc_gaz; Type: TABLE DATA; Schema: tiger; Owner: postgres
--

COPY tiger.pagc_gaz (id, seq, word, stdword, token, is_custom) FROM stdin;
\.


--
-- TOC entry 4472 (class 0 OID 19575)
-- Dependencies: 281
-- Data for Name: pagc_lex; Type: TABLE DATA; Schema: tiger; Owner: postgres
--

COPY tiger.pagc_lex (id, seq, word, stdword, token, is_custom) FROM stdin;
\.


--
-- TOC entry 4473 (class 0 OID 19585)
-- Dependencies: 283
-- Data for Name: pagc_rules; Type: TABLE DATA; Schema: tiger; Owner: postgres
--

COPY tiger.pagc_rules (id, rule, is_custom) FROM stdin;
\.


--
-- TOC entry 4468 (class 0 OID 19055)
-- Dependencies: 228
-- Data for Name: topology; Type: TABLE DATA; Schema: topology; Owner: postgres
--

COPY topology.topology (id, name, srid, "precision", hasz) FROM stdin;
\.


--
-- TOC entry 4469 (class 0 OID 19067)
-- Dependencies: 229
-- Data for Name: layer; Type: TABLE DATA; Schema: topology; Owner: postgres
--

COPY topology.layer (topology_id, layer_id, schema_name, table_name, feature_column, feature_type, level, child_id) FROM stdin;
\.


--
-- TOC entry 4714 (class 0 OID 0)
-- Dependencies: 227
-- Name: topology_id_seq; Type: SEQUENCE SET; Schema: topology; Owner: postgres
--

SELECT pg_catalog.setval('topology.topology_id_seq', 1, false);


--
-- TOC entry 4535 (class 2606 OID 83550)
-- Name: cargo_packages cargo_packages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cargo_packages
    ADD CONSTRAINT cargo_packages_pkey PRIMARY KEY (id);


--
-- TOC entry 4521 (class 2606 OID 83465)
-- Name: clients clients_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.clients
    ADD CONSTRAINT clients_pkey PRIMARY KEY (id),
    ADD CONSTRAINT clients_email_key UNIQUE (email);


--
-- TOC entry 4533 (class 2606 OID 83527)
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- TOC entry 4541 (class 2606 OID 83575)
-- Name: pooled_order_orders pooled_order_orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pooled_order_orders
    ADD CONSTRAINT pooled_order_orders_pkey PRIMARY KEY (pooled_order_id, order_id);


--
-- TOC entry 4537 (class 2606 OID 83565)
-- Name: pooled_orders pooled_orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pooled_orders
    ADD CONSTRAINT pooled_orders_pkey PRIMARY KEY (id);


--
-- TOC entry 4531 (class 2606 OID 83516)
-- Name: pricing_versions pricing_versions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pricing_versions
    ADD CONSTRAINT pricing_versions_pkey PRIMARY KEY (id);


--
-- TOC entry 4529 (class 2606 OID 83502)
-- Name: route_points route_points_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.route_points
    ADD CONSTRAINT route_points_pkey PRIMARY KEY (id);


--
-- TOC entry 4527 (class 2606 OID 83489)
-- Name: routes routes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.routes
    ADD CONSTRAINT routes_pkey PRIMARY KEY (id);


--
-- TOC entry 4523 (class 2606 OID 83477)
-- Name: trucks trucks_license_plate_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.trucks
    ADD CONSTRAINT trucks_license_plate_key UNIQUE (license_plate);


--
-- TOC entry 4525 (class 2606 OID 83475)
-- Name: trucks trucks_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.trucks
    ADD CONSTRAINT trucks_pkey PRIMARY KEY (id);


--
-- TOC entry 4538 (class 1259 OID 83588)
-- Name: IDX_3a40af1e25373af2f4d28bf63c; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_3a40af1e25373af2f4d28bf63c" ON public.pooled_order_orders USING btree (order_id);


--
-- TOC entry 4539 (class 1259 OID 83587)
-- Name: IDX_e99f83f54072c72b74bd3acc90; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_e99f83f54072c72b74bd3acc90" ON public.pooled_order_orders USING btree (pooled_order_id);


--
-- TOC entry 4544 (class 2606 OID 83599)
-- Name: orders FK_1457f286d91f271313fded23e53; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT "FK_1457f286d91f271313fded23e53" FOREIGN KEY ("clientId") REFERENCES public.clients(id);


--
-- TOC entry 4543 (class 2606 OID 83594)
-- Name: route_points FK_3831bd2727c131855bcd8064d2a; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.route_points
    ADD CONSTRAINT "FK_3831bd2727c131855bcd8064d2a" FOREIGN KEY (route_id) REFERENCES public.routes(id) ON DELETE CASCADE;


--
-- TOC entry 4549 (class 2606 OID 83629)
-- Name: pooled_order_orders FK_3a40af1e25373af2f4d28bf63cf; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pooled_order_orders
    ADD CONSTRAINT "FK_3a40af1e25373af2f4d28bf63cf" FOREIGN KEY (order_id) REFERENCES public.orders(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 4545 (class 2606 OID 83604)
-- Name: orders FK_4e1500f17ea47588e7ef0896a00; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT "FK_4e1500f17ea47588e7ef0896a00" FOREIGN KEY ("matchedRouteId") REFERENCES public.routes(id);


--
-- TOC entry 4547 (class 2606 OID 83589)
-- Name: cargo_packages FK_810aaf124835bf4bbe2a4751f71; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cargo_packages
    ADD CONSTRAINT "FK_810aaf124835bf4bbe2a4751f71" FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- TOC entry 4542 (class 2606 OID 83619)
-- Name: routes FK_9ae38573dc16b292f83ea298de7; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.routes
    ADD CONSTRAINT "FK_9ae38573dc16b292f83ea298de7" FOREIGN KEY ("truckId") REFERENCES public.trucks(id);


--
-- TOC entry 4546 (class 2606 OID 83609)
-- Name: orders FK_d3d6ca073641bb471e9d71d81dc; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT "FK_d3d6ca073641bb471e9d71d81dc" FOREIGN KEY ("pricingVersionId") REFERENCES public.pricing_versions(id);


--
-- TOC entry 4548 (class 2606 OID 83614)
-- Name: pooled_orders FK_dea803ecbcbd82d2b66ab55ec61; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pooled_orders
    ADD CONSTRAINT "FK_dea803ecbcbd82d2b66ab55ec61" FOREIGN KEY (route_id) REFERENCES public.routes(id) ON DELETE CASCADE;


--
-- TOC entry 4550 (class 2606 OID 83624)
-- Name: pooled_order_orders FK_e99f83f54072c72b74bd3acc901; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pooled_order_orders
    ADD CONSTRAINT "FK_e99f83f54072c72b74bd3acc901" FOREIGN KEY (pooled_order_id) REFERENCES public.pooled_orders(id) ON UPDATE CASCADE ON DELETE CASCADE;


-- Completed on 2025-09-26 14:54:14 +03

--
-- PostgreSQL database dump complete
--

