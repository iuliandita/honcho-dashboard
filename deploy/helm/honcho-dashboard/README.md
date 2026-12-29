# honcho-dashboard Helm chart

Self-hosted Honcho inspector. Renders the same Deployment / Service / Ingress / ConfigMap shape as
`deploy/k8s/` plain manifests, with values driven by `values.yaml`.

## Install

Put the auth mode and the ingress in a values file. `ingress.hosts` and `ingress.tls` are lists, so
`--set 'ingress.hosts[0].host=...'` would drop the default path and keep the placeholder TLS host.

```yaml
# dashboard-values.yaml
honcho:
  apiBase: https://honcho.example.com
dashboardAuth:
  mode: password
ingress:
  enabled: true
  hosts:
    - host: dashboard.example.com
      paths:
        - path: /
          pathType: Prefix
  tls:
    - secretName: honcho-dashboard-tls
      hosts:
        - dashboard.example.com
```

`dashboardAuth.mode` defaults to `off`. Password hash and session secret have no effect until it is `password`.

Write the sensitive values to private files, so they do not appear in process argv:

```bash
secrets=$(mktemp -d)
printf '%s' "$HONCHO_ADMIN_TOKEN" > "$secrets/admin-token"
printf '%s' "$DASHBOARD_AUTH_PASSWORD_HASH" > "$secrets/password-hash"
printf '%s' "$DASHBOARD_SESSION_SECRET" > "$secrets/session-secret"
```

Then install with a Secret that you create yourself:

```bash
kubectl create secret generic honcho-dashboard-secret \
  --from-file=HONCHO_ADMIN_TOKEN="$secrets/admin-token" \
  --from-file=DASHBOARD_AUTH_PASSWORD_HASH="$secrets/password-hash" \
  --from-file=DASHBOARD_SESSION_SECRET="$secrets/session-secret"

helm install dashboard ./deploy/helm/honcho-dashboard \
  -f dashboard-values.yaml \
  --set secret.create=false \
  --set secret.existingSecretName=honcho-dashboard-secret
```

Or let the chart create the Secret:

```bash
helm install dashboard ./deploy/helm/honcho-dashboard \
  -f dashboard-values.yaml \
  --set-file secret.adminToken="$secrets/admin-token" \
  --set-file dashboardAuth.passwordHash="$secrets/password-hash" \
  --set-file dashboardAuth.sessionSecret="$secrets/session-secret"
```

Remove the files after either install:

```bash
rm -r "$secrets"
```

For a simple install, `dashboardAuth.password` can replace `dashboardAuth.passwordHash`.

The dashboard is an admin-token BFF. Keep it on a trusted operator network. Shared-password auth protects the
dashboard shell and proxied Honcho API requests, but it is intentionally not a multi-user or role-based system.
`ingress.enabled` defaults to `false`; enable ingress only after setting shared-password auth or equivalent
reverse-proxy authentication. `/healthz` stays public for probes.

Release image tags omit the leading `v`: set `image.tag=1.6.5` for Git tag `v1.6.5`. Leaving `image.tag`
empty uses `.Chart.AppVersion`, which also omits the leading `v`.

The default ingress values assume ingress-nginx and cert-manager-managed TLS. If TLS is terminated by an
external reverse proxy instead, remove the cert-manager annotation and set `ingress.tls=[]`, or leave
`ingress.enabled=false` and route the external proxy to the chart's ClusterIP Service.

## Values reference

See [`values.yaml`](./values.yaml) for documented defaults and [`values.schema.json`](./values.schema.json)
for validation.

| Key | Default | Description |
|---|---|---|
| `image.repository` | `ghcr.io/iuliandita/honcho-dashboard` | Container image |
| `image.tag` | `""` (= `.Chart.AppVersion`) | Image tag |
| `honcho.apiBase` | `https://REPLACE_ME-honcho.example.com` | Honcho API base URL (required) |
| `honcho.workspaceId` | `""` | Pin dashboard to one workspace; empty = picker mode |
| `honcho.proxyTimeout` | `15` | Upstream timeout (seconds) |
| `dashboardAuth.mode` | `off` | `off` or `password` |
| `dashboardAuth.password` | `""` | Plaintext shared password for simple installs |
| `dashboardAuth.passwordHash` | `""` | Preferred password hash for production-like installs |
| `dashboardAuth.sessionSecret` | `""` | Required when password auth is enabled |
| `dashboardAuth.sessionTtlSeconds` | `43200` | Signed session cookie lifetime |
| `secret.create` | `true` | Create the admin-token secret in-chart |
| `secret.adminToken` | `""` | Admin token (required when `create=true`) |
| `secret.existingSecretName` | `""` | Reference an external secret instead |
| `ingress.enabled` | `false` | Provision ingress; enable only with dashboard or reverse-proxy auth |
| `metrics.serviceMonitorScaffold.enabled` | `false` | Render scaffold-only ServiceMonitor |
| `metrics.serviceMonitorScaffold.path` | `/metrics` | Future scrape path; scaffold only until metrics exist |
| `metrics.serviceMonitorScaffold.interval` | `30s` | ServiceMonitor scrape interval |
| `metrics.serviceMonitorScaffold.scrapeTimeout` | `10s` | ServiceMonitor scrape timeout |
| `metrics.serviceMonitorScaffold.additionalLabels` | `{}` | Extra labels such as `release: kube-prometheus-stack` |
| `replicaCount` | `1` | Pod replicas |
