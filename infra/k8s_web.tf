resource "kubernetes_config_map_v1" "web" {
  metadata {
    name      = "${var.project_name}-config"
    namespace = kubernetes_namespace_v1.app.metadata[0].name
    labels = merge(local.k8s_labels, {
      "app.kubernetes.io/component" = "web"
    })
  }

  data = {
    APP_ENV     = var.environment
    LOG_LEVEL   = "info"
    PG_POOL_MAX = "20"
    PG_POOL_MIN = "2"
    NODE_ENV    = "production"
    PORT        = "3000"
  }
}

resource "kubernetes_deployment_v1" "web" {
  metadata {
    name      = "${var.project_name}-web"
    namespace = kubernetes_namespace_v1.app.metadata[0].name
    labels = merge(local.k8s_labels, {
      "app.kubernetes.io/component" = "web"
    })
  }

  spec {
    replicas = var.web_replicas_min
    strategy {
      type = "RollingUpdate"
      rolling_update {
        max_surge       = "25%"
        max_unavailable = "25%"
      }
    }

    selector {
      match_labels = {
        "app.kubernetes.io/name"      = var.project_name
        "app.kubernetes.io/component" = "web"
      }
    }

    template {
      metadata {
        labels = merge(local.k8s_labels, {
          "app.kubernetes.io/component" = "web"
        })
        annotations = {
          "prometheus.io/scrape" = "true"
          "prometheus.io/port"   = "3000"
          "prometheus.io/path"   = "/api/metrics"
        }
      }

      spec {
        service_account_name             = kubernetes_service_account_v1.app.metadata[0].name
        termination_grace_period_seconds = 30

        security_context {
          run_as_non_root = true
          run_as_user     = 1001
          fs_group        = 1001
        }

        container {
          name              = "web"
          image             = var.web_image
          image_pull_policy = "IfNotPresent"

          port {
            name           = "http"
            container_port = 3000
          }

          env_from {
            config_map_ref {
              name = kubernetes_config_map_v1.web.metadata[0].name
            }
          }

          env {
            name = "DATABASE_URL"
            value_from {
              secret_key_ref {
                name = kubernetes_secret_v1.postgres.metadata[0].name
                key  = "DATABASE_URL"
              }
            }
          }

          resources {
            requests = {
              cpu    = var.web_cpu_request
              memory = var.web_memory_request
            }
            limits = {
              cpu    = var.web_cpu_limit
              memory = var.web_memory_limit
            }
          }

          liveness_probe {
            http_get {
              path = "/api/healthz"
              port = "http"
            }
            initial_delay_seconds = 15
            period_seconds        = 20
            timeout_seconds       = 3
            failure_threshold     = 3
          }

          readiness_probe {
            http_get {
              path = "/api/readyz"
              port = "http"
            }
            initial_delay_seconds = 5
            period_seconds        = 10
            timeout_seconds       = 3
            failure_threshold     = 3
          }

          security_context {
            allow_privilege_escalation = false
            capabilities {
              drop = ["ALL"]
            }
          }
        }
      }
    }
  }

  lifecycle {
    ignore_changes = [
      spec[0].replicas,
    ]
  }

  depends_on = [kubernetes_job_v1.migrations]
}

resource "kubernetes_service_v1" "web" {
  metadata {
    name      = "${var.project_name}-web"
    namespace = kubernetes_namespace_v1.app.metadata[0].name
    labels = merge(local.k8s_labels, {
      "app.kubernetes.io/component" = "web"
    })
    annotations = {
      
      "cloud.google.com/neg" = jsonencode({ ingress = true })
    }
  }

  spec {
    type = "ClusterIP"

    selector = {
      "app.kubernetes.io/name"      = var.project_name
      "app.kubernetes.io/component" = "web"
    }

    port {
      name        = "http"
      port        = 80
      target_port = "http"
      protocol    = "TCP"
    }
  }
}

resource "kubernetes_horizontal_pod_autoscaler_v2" "web" {
  metadata {
    name      = "${var.project_name}-web"
    namespace = kubernetes_namespace_v1.app.metadata[0].name
    labels = merge(local.k8s_labels, {
      "app.kubernetes.io/component" = "web"
    })
  }

  spec {
    min_replicas = var.web_replicas_min
    max_replicas = var.web_replicas_max

    scale_target_ref {
      api_version = "apps/v1"
      kind        = "Deployment"
      name        = kubernetes_deployment_v1.web.metadata[0].name
    }

    metric {
      type = "Resource"
      resource {
        name = "cpu"
        target {
          type                = "Utilization"
          average_utilization = 70
        }
      }
    }

    behavior {
      scale_up {
        stabilization_window_seconds = 30
        select_policy                = "Max"
        policy {
          type           = "Percent"
          value          = 100
          period_seconds = 30
        }
      }
      scale_down {
        stabilization_window_seconds = 120
        select_policy                = "Max"
        policy {
          type           = "Percent"
          value          = 50
          period_seconds = 60
        }
      }
    }
  }
}
