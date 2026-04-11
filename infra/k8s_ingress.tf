resource "google_compute_global_address" "web" {
  name    = "${local.name_prefix}-ip"
  project = var.project_id

  depends_on = [google_project_service.required]
}

resource "kubernetes_ingress_v1" "web" {
  metadata {
    name      = "${var.project_name}-web"
    namespace = kubernetes_namespace_v1.app.metadata[0].name
    labels = merge(local.k8s_labels, {
      "app.kubernetes.io/component" = "web"
    })
    annotations = {
      "kubernetes.io/ingress.class"                 = "gce"
      "kubernetes.io/ingress.global-static-ip-name" = google_compute_global_address.web.name
    }
  }

  spec {
    default_backend {
      service {
        name = kubernetes_service_v1.web.metadata[0].name
        port {
          number = 80
        }
      }
    }
  }
}
