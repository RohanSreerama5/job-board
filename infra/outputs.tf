output "gke_cluster_name" {
  description = "Name of the GKE cluster."
  value       = google_container_cluster.primary.name
}

output "gke_cluster_location" {
  description = "Location (region) of the GKE cluster."
  value       = google_container_cluster.primary.location
}

output "artifact_registry_repository" {
  description = "Fully-qualified Artifact Registry repository for pushing images."
  value       = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.images.repository_id}"
}
output "ingress_ip" {
  description = "Public IP of the web Ingress."
  value       = google_compute_global_address.web.address
}

output "web_url" {
  description = "URL for the job board web app."
  value       = "http://${google_compute_global_address.web.address}"
}

output "grafana_credentials" {
  description = "Grafana login credentials (admin / the password in terraform.tfvars)."
  value       = "username: admin"
}
