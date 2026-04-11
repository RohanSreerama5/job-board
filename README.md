# Job Board - Application & Infrastructure

Access Job Web App: 
http://34.36.211.145/

Access Grafana Monitoring:
Run kubectl -n monitoring port-forward svc/kube-prometheus-stack-grafana 3001:80 
Visit http://localhost:3001/dashboards

Design: 
Job Board Web App Deployed in GKE with HPA and cluster autoscaling features. 

## The system 

A job board web application — post jobs, browse jobs, view a job
detail — deployed on Google Kubernetes Engine. 

The web tier is a single Next.js 14 service (server-rendered HTML + JSON API in the same binary),
backed by Postgres running in-cluster. 

The entire stack — GCP infrastructure, Kubernetes resources, and the observability stack — is defined in Terraform
in the `infra/` directory. Observability is via `kube-prometheus-stack`
(Prometheus, Grafana, Alertmanager) installed with the Terraform Helm
provider. The application exposes custom metrics at `/api/metrics`, structured
JSON logs, and a custom Grafana dashboard for app-level monitoring. 

```
                    ┌─────────┐
                    │ Browser │
                    └────┬────┘
                         │
                         ▼
              ┌───────────────────┐
              │  GKE GCE Ingress  │  global static IP
              └─────────┬─────────┘
                        │
                        ▼
             ┌────────────────────┐
             │  job-board-web     │  Next.js, min 2 / max 8 pods
             │  Deployment + HPA  │  liveness + readiness probes
             └─────┬──────────────┘
                   │
                   ▼
             ┌────────────────────┐
             │   postgres         │  StatefulSet + 10 Gi PVC
             │   (in-cluster)     │
             └────────────────────┘

 [Prometheus]  ← scrapes /api/metrics via pod annotations
 [Grafana]     ← custom "Job Board — App" dashboard + bundled dashboards
 [Alertmanager, kube-state-metrics, node-exporter] — via kube-prometheus-stack
```
Detailed Architecture Diagram

<img width="1060" height="577" alt="Screenshot 2026-04-10 at 6 35 59 PM" src="https://github.com/user-attachments/assets/bcb29a22-ca9f-4db0-a11f-b377456abf63" />

