.PHONY: help dev-up dev-down dev-logs build push tf-init tf-plan tf-apply tf-destroy load

PROJECT_ID ?= resounding-axe-471101-n9
REGION     ?= us-central1
REPO       ?= job-board
IMAGE_TAG  ?= latest
IMAGE      := $(REGION)-docker.pkg.dev/$(PROJECT_ID)/$(REPO)/web:$(IMAGE_TAG)

help:
	@echo "Common targets:"
	@echo "  dev-up       Start local Postgres + web via docker-compose"
	@echo "  dev-down     Stop local stack"
	@echo "  dev-logs     Tail local web logs"
	@echo "  build        Build the web Docker image (tag: $(IMAGE_TAG))"
	@echo "  push         Push the web image to Artifact Registry"
	@echo "  tf-init      terraform init in infra/"
	@echo "  tf-plan      terraform plan in infra/"
	@echo "  tf-apply     terraform apply in infra/"
	@echo "  tf-destroy   terraform destroy in infra/"
	@echo "  load         Run k6 load test against BASE_URL"

dev-up:
	cd app && docker compose up --build -d

dev-down:
	cd app && docker compose down -v

dev-logs:
	cd app && docker compose logs -f web

build:
	cd app/web && docker build -t $(IMAGE) .

push:
	gcloud auth configure-docker $(REGION)-docker.pkg.dev --quiet
	docker push $(IMAGE)

tf-init:
	cd infra && terraform init

tf-plan:
	cd infra && terraform plan

tf-apply:
	cd infra && terraform apply

tf-destroy:
	cd infra && terraform destroy

load:
	@if [ -z "$(BASE_URL)" ]; then echo "Set BASE_URL, e.g. BASE_URL=http://<ingress-ip> make load"; exit 1; fi
	BASE_URL=$(BASE_URL) k6 run app/load/k6.js
