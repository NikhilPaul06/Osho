# 🧘 Osho Radio: End-to-End CI/CD on Azure

A static "radio-style" website for Osho lectures, deployed to an Azure VM using **Terraform**, **Docker** and **Jenkins**.
Every `git push` to `main` is automatically built, tested and deployed.

> Built by hand, step by step, as a DevOps learning project.

![Live site](docs/screenshots/01-live-site.png)

---

## 🏗️ Architecture

```
 Developer (VS Code)
        │  git push
        ▼
 GitHub repo ──── webhook ────►  Jenkins (on Azure VM, :8080)
                                      │
                                      ├─ 1. Checkout        (git, tag = BUILD_NUMBER-commitSHA)
                                      ├─ 2. Static checks   (tests/check-site.sh)
                                      ├─ 3. Docker build    (nginx:1.30-alpine + site/)
                                      ├─ 4. Smoke test      (container on :8081)
                                      ├─ 5. Deploy          (container on :80)
                                      └─ 6. Verify live     (smoke test on :80)
                                      ▼
                              Users ──► http://<VM_PUBLIC_IP>
```

**Azure infrastructure (Terraform):**
Resource Group → VNet → Subnet → NSG (22 from my IP only, 80, 8080) → Public IP (Static, Standard) → NIC → Ubuntu 24.04 VM (`Standard_B2s`)

---

## 🧰 Tech stack

| Area | Tool |
|---|---|
| Cloud | Microsoft Azure (UK South) |
| Infrastructure as Code | Terraform (`azurerm` provider) |
| CI/CD | Jenkins (declarative pipeline) + GitHub webhook |
| Container | Docker, nginx:1.30-alpine |
| Website | HTML, CSS, vanilla JavaScript, YouTube IFrame API and Spotify embed |
| Testing | Shell scripts (static checks + HTTP smoke tests) |

---

## 📁 Project structure

```
.
├── site/                 # Website (index.html, style.css, app.js, lectures.js, health.html)
├── tests/
│   ├── check-site.sh     # Static checks before build
│   └── smoke-test.sh     # HTTP checks against a running container
├── infra/                # Terraform: providers, main, network, vm, variables, outputs
├── Dockerfile            # nginx image, injects build version, healthcheck
├── Jenkinsfile           # CI/CD pipeline
└── .gitignore            # keeps *.tfvars, *.tfstate, .terraform/ out of Git
```

---

## 🚀 How to run it

### 1. Run the site locally with Docker
```bash
docker build -t osho-site:local .
docker run -d -p 8080:80 osho-site:local
# open http://localhost:8080
```

### 2. Create the Azure infrastructure
```bash
cd infra
# create terraform.tfvars (NOT committed):
#   subscription_id = "<your-subscription-id>"
#   my_ip           = "<your-public-ip>"
terraform init
terraform plan
terraform apply
terraform output        # public_ip, ssh_command, jenkins_url
```

### 3. Set up Jenkins on the VM
SSH in (`terraform output -raw ssh_command`), then install Java 21, Jenkins and Docker, and add the `jenkins` user to the `docker` group.
Create a **Pipeline** job → *Pipeline script from SCM* → this repo → `*/main` → `Jenkinsfile`.

### 4. Turn on auto-deploy
GitHub → Settings → Webhooks → `http://<VM_PUBLIC_IP>:8080/github-webhook/` (push events).
In the Jenkins job, enable **GitHub hook trigger for GITScm polling**.

### 5. Clean up (save money 💰)
```bash
az vm deallocate -g rg-osho -n vm-osho   # pause (disk still billed)
terraform destroy                        # delete everything
```

---

## 📸 Screenshots

| | |
|---|---|
| Build triggered automatically by a GitHub push | ![](docs/screenshots/02-github-push-build.png) |
| Azure resources created by Terraform | ![](docs/screenshots/03-azure-rg.png) |
| Build history (red → green) | ![](docs/screenshots/04-build-trend.png) |
| Project in VS Code | ![](docs/screenshots/05-vscode.png) |
| Commit history | ![](docs/screenshots/06-commits.png) |

---|
| Jenkins pipeline, all stages green | ![](docs/screenshots/02-jenkins-stages.png) |
| Build triggered by GitHub push | ![](docs/screenshots/03-github-push-build.png) |
| Azure resources created by Terraform | ![](docs/screenshots/04-azure-rg.png) |
| Build history (red → green) | ![](docs/screenshots/05-build-trend.png) |

---

## 🧠 What I learned (real problems I hit)

- **Quota vs capacity:** `SkuNotAvailable` means the region has no capacity for that size; `exceeding approved ... Cores quota` means your subscription limit is 0. Fixed by checking `az vm list-usage -l <region>` and picking a family with quota.
- **Terraform replacement:** changing region replaced the VNet but not the subnet (subnet has no `location`). Learned `terraform apply -replace=...` and `lifecycle { replace_triggered_by = [...] }`.
- **Azure CLI + MFA:** tenants with Conditional Access need `az login --tenant <id>`; pipelines use service principals or managed identities instead.
- **Secrets hygiene:** `terraform.tfvars` and `*.tfstate` are git-ignored; SSH is open only to my IP.
- **Docker permissions:** Jenkins runs as user `jenkins`, which needs the `docker` group.
- **Embeds:** some YouTube channels disable embedding (error 150), so the player falls back to an "open on YouTube" button.

---

## 🔜 Next steps

- [ ] Rollback stage with a `ROLLBACK_TAG` build parameter
- [ ] HTTPS (Caddy or Let's Encrypt) and a domain
- [ ] Remote Terraform state in an Azure Storage Account
- [ ] Service principal or OIDC login for Terraform in the pipeline
- [ ] Push images to Azure Container Registry

---

*Lecture content belongs to OSHO International Foundation. This is a non-commercial learning project.*
