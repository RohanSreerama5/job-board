variable "project_id" {
  description = "GCP project ID where all resources are created."
  type        = string
}

variable "region" {
  description = "Primary GCP region for regional resources."
  type        = string
  default     = "us-central1"
}

variable "project_name" {
  description = "Short name used as a prefix for resources."
  type        = string
  default     = "job-board"
}

variable "environment" {
  description = "Deployment environment label (e.g. demo, staging, prod)."
  type        = string
  default     = "demo"
}

variable "app_namespace" {
  description = "Kubernetes namespace for the application workloads."
  type        = string
  default     = "job-board"
}

variable "monitoring_namespace" {
  description = "Kubernetes namespace for the monitoring stack."
  type        = string
  default     = "monitoring"
}

variable "web_image" {
  description = "Fully-qualified container image"
  type        = string
}

variable "web_replicas_min" {
  description = "Minimum replicas for the web Deployment (HPA floor)."
  type        = number
  default     = 2
}

variable "web_replicas_max" {
  description = "Maximum replicas for the web Deployment (HPA ceiling)."
  type        = number
  default     = 8
}

variable "web_cpu_request" {
  description = "CPU request per web pod."
  type        = string
  default     = "250m"
}

variable "web_cpu_limit" {
  description = "CPU limit per web pod."
  type        = string
  default     = "1000m"
}

variable "web_memory_request" {
  description = "Memory request per web pod."
  type        = string
  default     = "256Mi"
}

variable "web_memory_limit" {
  description = "Memory limit per web pod."
  type        = string
  default     = "512Mi"
}

variable "postgres_storage_size" {
  description = "Persistent volume size for Postgres."
  type        = string
  default     = "10Gi"
}

variable "grafana_admin_password" {
  description = "Initial admin password for Grafana. Change after first login."
  type        = string
  sensitive   = true
  default     = "change-me-now"
}
