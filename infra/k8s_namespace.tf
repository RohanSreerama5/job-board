resource "kubernetes_namespace_v1" "app" {
  metadata {
    name   = var.app_namespace
    labels = local.k8s_labels
  }
  depends_on = [google_container_cluster.primary]
}

resource "kubernetes_namespace_v1" "monitoring" {
  metadata {
    name = var.monitoring_namespace
    labels = merge(local.k8s_labels, {
      "app.kubernetes.io/component" = "monitoring"
    })
  }
  depends_on = [google_container_cluster.primary]
}

resource "kubernetes_service_account_v1" "app" {
  metadata {
    name      = var.project_name
    namespace = kubernetes_namespace_v1.app.metadata[0].name
    labels    = local.k8s_labels
    annotations = {
      "iam.gke.io/gcp-service-account" = google_service_account.app.email
    }
  }
}
