resource "google_artifact_registry_repository" "images" {
  provider = google

  project       = var.project_id
  location      = var.region
  repository_id = var.project_name
  description   = "Container images for the job-board demo."
  format        = "DOCKER"

  labels = local.common_labels

  depends_on = [google_project_service.required]
}
