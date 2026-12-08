# LeadPilot CRM

Multi-page marketing and architecture site for **LeadPilot CRM**, built from `leadpilot-guide.html` using the Hallmark design system (`Lumen` theme, `atmospheric` genre, `Feature Stack` shape).

## Pages

- `index.html` — Overview, blueprint message path (`waha -> event_log -> rag + calendar -> guardrails -> crm_leads`), core capabilities, FAQ, and local setup commands.
- `workflow.html` — Four-stage message lifecycle (`1.0 ingest and route` through `4.0 pipeline and follow-up`), follow-up flows, Jev classifiers, and anti-ban pacing.
- `architecture.html` — `docker-compose.prod.yml` services, single-server VPS vs. shared Postgres RLS SaaS comparison, and Stripe/Asaas billing engine.
- `deploy.html` — Hosted workspace request form, local dev / production VPS CLI workbench, and verification suite reference.
- `vercel.json` — Clean URL routing for static Vercel hosting.

## Local preview

```sh
npx serve .
```
