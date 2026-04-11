
resource "kubernetes_job_v1" "migrations" {
  metadata {
    name      = "${var.project_name}-migrate"
    namespace = kubernetes_namespace_v1.app.metadata[0].name
    labels = merge(local.k8s_labels, {
      "app.kubernetes.io/component" = "migrations"
    })
  }

  spec {
    backoff_limit              = 3
    ttl_seconds_after_finished = 300

    template {
      metadata {
        labels = merge(local.k8s_labels, {
          "app.kubernetes.io/component" = "migrations"
        })
      }

      spec {
        restart_policy       = "OnFailure"
        service_account_name = kubernetes_service_account_v1.app.metadata[0].name

        security_context {
          run_as_non_root = true
          run_as_user     = 1001
        }

        container {
          name              = "migrate"
          image             = var.web_image
          image_pull_policy = "IfNotPresent"
          working_dir       = "/app"
          command           = ["node", "scripts/migrate.mjs"]

          env {
            name = "DATABASE_URL"
            value_from {
              secret_key_ref {
                name = kubernetes_secret_v1.postgres.metadata[0].name
                key  = "DATABASE_URL"
              }
            }
          }
          env {
            name  = "NODE_ENV"
            value = "production"
          }

          resources {
            requests = {
              cpu    = "100m"
              memory = "128Mi"
            }
            limits = {
              cpu    = "500m"
              memory = "256Mi"
            }
          }
        }
      }
    }
  }

  wait_for_completion = true
  timeouts {
    create = "5m"
    update = "5m"
  }

  depends_on = [
    kubernetes_stateful_set_v1.postgres,
    kubernetes_service_v1.postgres,
  ]
}
