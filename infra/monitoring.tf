resource "helm_release" "kube_prometheus_stack" {
  name       = "kube-prometheus-stack"
  repository = "https://prometheus-community.github.io/helm-charts"
  chart      = "kube-prometheus-stack"
  version    = "61.3.0"
  namespace  = kubernetes_namespace_v1.monitoring.metadata[0].name

  timeout          = 900
  create_namespace = false
  atomic           = false

  values = [yamlencode({
    fullnameOverride = "kps"

    grafana = {
      adminPassword = var.grafana_admin_password
      service = {
        type = "ClusterIP"
      }
      sidecar = {
        dashboards = {
          enabled         = true
          label           = "grafana_dashboard"
          labelValue      = "1"
          searchNamespace = "ALL"
          folder          = "/tmp/dashboards"
          provider = {
            foldersFromFilesStructure = true
          }
        }
        datasources = {
          enabled = true
          label   = "grafana_datasource"
        }
      }
      defaultDashboardsEnabled = true
    }

    prometheus = {
      prometheusSpec = {
        retention                               = "6h"
        serviceMonitorSelectorNilUsesHelmValues = false
        podMonitorSelectorNilUsesHelmValues     = false
        ruleSelectorNilUsesHelmValues           = false
        probeSelectorNilUsesHelmValues          = false
        scrapeInterval                          = "15s"
        evaluationInterval                      = "15s"

        additionalScrapeConfigs = [
          {
            job_name = "kubernetes-pods-annotations"
            kubernetes_sd_configs = [{
              role = "pod"
            }]
            relabel_configs = [
              {
                source_labels = ["__meta_kubernetes_pod_annotation_prometheus_io_scrape"]
                action        = "keep"
                regex         = "true"
              },
              {
                source_labels = ["__meta_kubernetes_pod_annotation_prometheus_io_path"]
                action        = "replace"
                target_label  = "__metrics_path__"
                regex         = "(.+)"
              },
              {
                source_labels = [
                  "__address__",
                  "__meta_kubernetes_pod_annotation_prometheus_io_port",
                ]
                action       = "replace"
                regex        = "([^:]+)(?::\\d+)?;(\\d+)"
                replacement  = "$1:$2"
                target_label = "__address__"
              },
              {
                source_labels = ["__meta_kubernetes_namespace"]
                action        = "replace"
                target_label  = "namespace"
              },
              {
                source_labels = ["__meta_kubernetes_pod_name"]
                action        = "replace"
                target_label  = "pod"
              },
              {
                source_labels = ["__meta_kubernetes_pod_label_app_kubernetes_io_component"]
                action        = "replace"
                target_label  = "component"
              },
            ]
          }
        ]
      }
    }

    alertmanager = {
      enabled = true
    }

    nodeExporter = {
      enabled = true
    }

    kubeStateMetrics = {
      enabled = true
    }
  })]

  depends_on = [
    google_container_cluster.primary,
    kubernetes_namespace_v1.monitoring,
  ]
}
resource "kubernetes_config_map_v1" "grafana_dashboard_jobboard" {
  metadata {
    name      = "grafana-dashboard-jobboard"
    namespace = kubernetes_namespace_v1.monitoring.metadata[0].name
    labels = merge(local.k8s_labels, {
      "grafana_dashboard"           = "1"
      "app.kubernetes.io/component" = "monitoring"
    })
  }

  data = {
    "job-board.json" = file("${path.module}/dashboards/job-board.json")
  }

  depends_on = [helm_release.kube_prometheus_stack]
}
