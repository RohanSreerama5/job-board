resource "random_password" "postgres" {
  length  = 32
  special = false
}

locals {
  postgres_db   = "jobboard"
  postgres_user = "jobboard"
}

resource "kubernetes_secret_v1" "postgres" {
  metadata {
    name      = "postgres-credentials"
    namespace = kubernetes_namespace_v1.app.metadata[0].name
    labels = merge(local.k8s_labels, {
      "app.kubernetes.io/component" = "database"
    })
  }

  type = "Opaque"

  data = {
    POSTGRES_DB       = local.postgres_db
    POSTGRES_USER     = local.postgres_user
    POSTGRES_PASSWORD = random_password.postgres.result
    DATABASE_URL      = "postgres://${local.postgres_user}:${random_password.postgres.result}@postgres:5432/${local.postgres_db}?sslmode=disable"
  }
}

resource "kubernetes_service_v1" "postgres" {
  metadata {
    name      = "postgres"
    namespace = kubernetes_namespace_v1.app.metadata[0].name
    labels = merge(local.k8s_labels, {
      "app.kubernetes.io/component" = "database"
    })
  }

  spec {
    selector = {
      "app.kubernetes.io/name"      = var.project_name
      "app.kubernetes.io/component" = "database"
    }

    port {
      name        = "postgres"
      port        = 5432
      target_port = 5432
    }

    cluster_ip = "None" # headless Service for the StatefulSet
  }
}

resource "kubernetes_stateful_set_v1" "postgres" {
  metadata {
    name      = "postgres"
    namespace = kubernetes_namespace_v1.app.metadata[0].name
    labels = merge(local.k8s_labels, {
      "app.kubernetes.io/component" = "database"
    })
  }

  spec {
    service_name = "postgres"
    replicas     = 1

    selector {
      match_labels = {
        "app.kubernetes.io/name"      = var.project_name
        "app.kubernetes.io/component" = "database"
      }
    }

    template {
      metadata {
        labels = merge(local.k8s_labels, {
          "app.kubernetes.io/component" = "database"
        })
      }

      spec {
        termination_grace_period_seconds = 60

        security_context {
          run_as_non_root = true
          run_as_user     = 999
          fs_group        = 999
        }

        container {
          name  = "postgres"
          image = "postgres:16-alpine"

          port {
            name           = "postgres"
            container_port = 5432
          }

          env {
            name = "POSTGRES_DB"
            value_from {
              secret_key_ref {
                name = kubernetes_secret_v1.postgres.metadata[0].name
                key  = "POSTGRES_DB"
              }
            }
          }
          env {
            name = "POSTGRES_USER"
            value_from {
              secret_key_ref {
                name = kubernetes_secret_v1.postgres.metadata[0].name
                key  = "POSTGRES_USER"
              }
            }
          }
          env {
            name = "POSTGRES_PASSWORD"
            value_from {
              secret_key_ref {
                name = kubernetes_secret_v1.postgres.metadata[0].name
                key  = "POSTGRES_PASSWORD"
              }
            }
          }
          env {
            name  = "PGDATA"
            value = "/var/lib/postgresql/data/pgdata"
          }

          resources {
            requests = {
              cpu    = "250m"
              memory = "512Mi"
            }
            limits = {
              cpu    = "1000m"
              memory = "1Gi"
            }
          }

          volume_mount {
            name       = "data"
            mount_path = "/var/lib/postgresql/data"
          }

          readiness_probe {
            exec {
              command = ["pg_isready", "-U", local.postgres_user, "-d", local.postgres_db]
            }
            initial_delay_seconds = 10
            period_seconds        = 5
            failure_threshold     = 3
          }

          liveness_probe {
            exec {
              command = ["pg_isready", "-U", local.postgres_user, "-d", local.postgres_db]
            }
            initial_delay_seconds = 30
            period_seconds        = 10
            failure_threshold     = 5
          }
        }
      }
    }

    volume_claim_template {
      metadata {
        name = "data"
      }
      spec {
        access_modes = ["ReadWriteOnce"]
        resources {
          requests = {
            storage = var.postgres_storage_size
          }
        }
      }
    }
  }
}
