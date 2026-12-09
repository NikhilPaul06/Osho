# Osho Radio: Website se Jenkins CI/CD tak (khud karo, step by step)

> Har step ke saath **Kyun?** (concept) aur **Check** (kya dikhna chahiye) diya hai.
> Code blocks ko copy-paste mat karna, **khud type karna**. Typing se hi yaad rehta hai.
> Atak jao toh step number ke saath error bhejna, jaise "Step 7.7 par yeh error aaya".

---

## Step 1: Project folder aur VS Code

**1.1** `Osho-website-only.zip` download karke extract karo, jaise `N:\The Techzeen\Osho`

**1.2** VS Code kholo → **File → Open Folder** → `Osho` folder chuno

**1.3** Folder structure dekho:
```
Osho/
└── site/
    ├── index.html     (page ka dhancha)
    ├── style.css      (design, themes)
    ├── app.js         (player ka logic)
    ├── lectures.js    (saare lectures ki list)
    └── health.html    (sirf "OK", health check ke liye)
```

**1.4** VS Code extensions install karo (Ctrl+Shift+X):
- **Live Server** (website local chalane ke liye)
- **Docker** (Microsoft)
- **Jenkinsfile Support** (syntax colour)

**1.5** Terminal kholo: `` Ctrl + ` ``

---

## Step 2: Website local chalao

**2.1** `site/index.html` par right-click → **Open with Live Server**

**2.2** Browser mein site khulegi, tap karo, lecture chalna chahiye

**2.3** `site/lectures.js` kholo, kisi lecture ka `title` badlo, save karo. Browser apne aap refresh hoga.

**Kyun?** Pehle hamesha local test, phir hi deploy. Isse "shift left" bolte hain: galti jaldi pakdo.

**Check:** Footer mein `Build: __BUILD_VERSION__` dikhega. Yeh normal hai, Step 5 mein Docker isko asli version se badlega.

---

## Step 3: Git setup aur .gitignore

**3.1** Git installed hai? Terminal mein:
```
git --version
```

**3.2** Pehli baar ho toh apna naam set karo:
```
git config --global user.name "Nikhil Paul"
git config --global user.email "tumhara-github-email"
```

**3.3** Folder ko git repo banao:
```
git init
git branch -M main
```
**Kyun?** `git init` ek chhupa hua `.git` folder banata hai jahan saari history rehti hai. `main` default branch ka naam hai.

**3.4** Root mein nayi file banao: `.gitignore` (naam ke aage dot zaroori hai). Isme likho:
```
# OS ki faltu files
.DS_Store
Thumbs.db

# Editor settings
.vscode/

# Logs
*.log

# Secrets kabhi commit nahi karna
.env
*.pem
```
**Kyun?** `.gitignore` batata hai git ko kaunsi files **track nahi karni**. Sabse zaroori: passwords/keys kabhi GitHub par na jaayein.

**3.5** Status dekho:
```
git status
```
**Check:** `.gitignore` aur `site/` "Untracked files" mein dikhne chahiye.

**3.6** Pehla commit:
```
git add .
git commit -m "Add Osho Radio website"
```

**3.7** GitHub se jodo aur push karo:
```
git remote add origin https://github.com/NikhilPaul06/Osho.git
git push -u origin main
```
**Check:** GitHub par Osho repo kholo, `site/` folder aur `.gitignore` dikhne chahiye.

**3.8** Cleanup: GitHub → Osho repo → **Branches** → `claude/project-thread-hj4n3s` ke aage 🗑️ dabao. (Woh meri banayi branch thi, ab zaroorat nahi.)

**3.9** Repo **Settings → General → Default branch** = `main` confirm karo.

---

## Step 4: Docker Desktop install

**4.1** https://www.docker.com/products/docker-desktop/ se Windows ke liye install karo (WSL 2 option on rakho)

**4.2** Restart ke baad Docker Desktop kholo, "Engine running" ka wait karo

**4.3** Terminal mein check:
```
docker version
docker run hello-world
```
**Check:** "Hello from Docker!" aana chahiye.

**Kyun?** Docker app ko ek **image** mein pack karta hai jo har machine par same chalti hai. "Mere laptop par toh chal raha tha" wali problem khatam.

---

## Step 5: Dockerfile likho

**5.1** Root mein file banao: `Dockerfile` (koi extension nahi, D capital)

**5.2** Line by line likho aur samjho:
```dockerfile
FROM nginx:1.27-alpine
```
→ Base image: nginx web server, Alpine Linux par (bahut chhota, ~20 MB)

```dockerfile
COPY site/ /usr/share/nginx/html/
```
→ Hamari website nginx ke default folder mein copy

```dockerfile
ARG BUILD_VERSION=local
RUN sed -i "s/__BUILD_VERSION__/${BUILD_VERSION}/g" /usr/share/nginx/html/*.html
```
→ `ARG` = build ke time bahar se value lo. `sed` footer ke `__BUILD_VERSION__` ko asli version se replace karta hai. Isse live site par pata chalta hai kaunsa build chal raha hai.

```dockerfile
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost/health.html || exit 1
```
→ `EXPOSE` = container port 80 par sunta hai (sirf documentation). `HEALTHCHECK` = Docker har 30 sec check karega site zinda hai ya nahi.

**5.3** Root mein `.dockerignore` banao:
```
.git
.gitignore
tests/
docs/
infra/
Jenkinsfile
README.md
```
**Kyun?** Image mein sirf zaroori cheezein jaayein. Chhoti image = fast build, fast deploy, kam security risk.

**5.4** Image build karo:
```
docker build --build-arg BUILD_VERSION=v1-local -t osho-site:v1 .
```
(Last mein `.` matlab "isi folder ka Dockerfile")

**5.5** Container chalao:
```
docker run -d --name osho -p 8080:80 osho-site:v1
```
→ `-d` background, `--name` naam, `-p 8080:80` = laptop ka 8080 → container ka 80

**5.6** Browser: http://localhost:8080
**Check:** Site khule aur footer mein `Build: v1-local` dikhe.

**5.7** Useful commands, note kar lo:
```
docker ps                 # chal rahe containers
docker logs osho          # logs
docker exec -it osho sh   # container ke andar jao (exit se bahar)
docker stop osho
docker rm osho
docker images             # saari images
```

**5.8** Commit:
```
git add Dockerfile .dockerignore
git commit -m "Add Dockerfile"
git push
```

---

## Step 6: Test scripts likho

Jenkins inhe har build mein chalayega. Agar test fail, deploy nahi hoga.

**6.1** `tests` folder banao, usme `check-site.sh`:
```sh
#!/bin/sh
# Static checks: build se pehle basic galtiyan pakdo
set -e
cd "$(dirname "$0")/../site"
fail=0

# 1. Zaroori files hain?
for f in index.html style.css app.js lectures.js health.html; do
  [ -f "$f" ] || { echo "FAIL: $f missing"; fail=1; }
done

# 2. index.html mein <title> hai?
grep -q "<title>" index.html || { echo "FAIL: no <title>"; fail=1; }

[ $fail -eq 0 ] && echo "PASS: static checks" || exit 1
```
**Kyun?** `set -e` = koi command fail ho toh script ruk jaaye. `exit 1` = Jenkins ko signal "fail hua".

**6.2** `tests/smoke-test.sh`:
```sh
#!/bin/sh
# Smoke test: chal rahe container ke pages 200 dete hain?
set -e
URL="${1:-http://localhost:8081}"

# Container start hone ka wait (max 20 sec)
for i in 1 2 3 4 5 6 7 8 9 10; do
  curl -fs "$URL/health.html" >/dev/null && break
  echo "waiting..."; sleep 2
done

for page in / /style.css /app.js /lectures.js; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "$URL$page")
  [ "$code" = 200 ] || { echo "FAIL: $page gave $code"; exit 1; }
  echo "ok: $page"
done
echo "PASS: smoke test"
```
**Kyun?** "Smoke test" = jaldi se check ki kuch jal toh nahi raha. Detail test nahi, bas basic zinda hai ya nahi.

**6.3** Windows par `.sh` files **Git Bash** mein chala sakte ho (PowerShell mein nahi):
```
sh tests/check-site.sh
sh tests/smoke-test.sh http://localhost:8080
```
**Check:** Dono mein `PASS` aana chahiye (5.5 wala container chal raha ho).

**6.4** ⚠️ VS Code mein neeche-right corner mein `CRLF` likha ho toh click karke **LF** karo, dono .sh files ke liye. Warna Linux (Jenkins) par error aayega: `$'\r': command not found`.

**6.5** Commit + push:
```
git add tests
git commit -m "Add static and smoke tests"
git push
```

---

## Step 7: Azure VM banao (Terraform se)

Real companies mein infra Portal se nahi, **code** se banta hai. Saari Terraform files `infra/` folder mein rahengi.

**7.1** Tools check karo (laptop par, PowerShell):
```
terraform -version
az version
az login
az account show --query "{name:name, id:id}" -o table
```
→ Subscription **ID** copy karke note kar lo.

**7.2** SSH key banao (VM mein login ke liye):
```
ssh-keygen -t rsa -b 4096 -f $HOME\.ssh\osho_jenkins
```
→ Do files banengi: `osho_jenkins` (private, kabhi share nahi) aur `osho_jenkins.pub` (public, VM par jaayegi).

**7.3** Apni public IP pata karo (SSH sirf tumhari IP se khulega):
```
curl.exe https://ifconfig.me
```

**7.4** `.gitignore` mein yeh lines **add** karo:
```
# Terraform
.terraform/
*.tfstate
*.tfstate.*
*.tfvars
crash.log
```
**Kyun?** State file mein IPs, IDs aur kabhi kabhi secrets hote hain. `.tfvars` mein tumhari subscription ID aur IP hai. Dono GitHub par nahi jaane chahiye. `.terraform.lock.hcl` ko commit **karna** hai (provider version lock).

**7.5** `infra/` folder banao, usme 5 files:

**7.5.1** `infra/providers.tf`
```hcl
terraform {
  required_version = ">= 1.6"
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 5.0"
    }
  }
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}
```

**7.5.2** `infra/variables.tf`
```hcl
variable "subscription_id" {
  type = string
}

variable "my_ip" {
  type        = string
  description = "Tumhari public IP, SSH ke liye"
}

variable "location" {
  type    = string
  default = "uksouth"
}

variable "prefix" {
  type    = string
  default = "osho"
}

variable "vm_size" {
  type    = string
  default = "Standard_B2s"
}

variable "admin_username" {
  type    = string
  default = "azureuser"
}

variable "ssh_public_key_path" {
  type    = string
  default = "~/.ssh/osho_jenkins.pub"
}
```

**7.5.3** `infra/main.tf` (network + security)
```hcl
resource "azurerm_resource_group" "rg" {
  name     = "rg-${var.prefix}-jenkins"
  location = var.location
  tags     = { project = "osho-radio", owner = "nikhil", env = "lab" }
}

resource "azurerm_virtual_network" "vnet" {
  name                = "vnet-${var.prefix}"
  address_space       = ["10.10.0.0/16"]
  location            = azurerm_resource_group.rg.location
  resource_group_name = azurerm_resource_group.rg.name
}

resource "azurerm_subnet" "snet" {
  name                 = "snet-jenkins"
  resource_group_name  = azurerm_resource_group.rg.name
  virtual_network_name = azurerm_virtual_network.vnet.name
  address_prefixes     = ["10.10.1.0/24"]
}

resource "azurerm_public_ip" "pip" {
  name                = "pip-${var.prefix}-jenkins"
  location            = azurerm_resource_group.rg.location
  resource_group_name = azurerm_resource_group.rg.name
  allocation_method   = "Static"   # VM restart par IP nahi badlegi
  sku                 = "Standard"
}

resource "azurerm_network_security_group" "nsg" {
  name                = "nsg-${var.prefix}-jenkins"
  location            = azurerm_resource_group.rg.location
  resource_group_name = azurerm_resource_group.rg.name

  security_rule {
    name                       = "SSH-from-my-IP"
    priority                   = 1000
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "22"
    source_address_prefix      = "${var.my_ip}/32"
    destination_address_prefix = "*"
  }

  security_rule {
    name                       = "Jenkins-8080"
    priority                   = 1010
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "8080"
    source_address_prefix      = "*"   # GitHub webhook ko bhi pahunchna hai
    destination_address_prefix = "*"
  }

  security_rule {
    name                       = "Website-80"
    priority                   = 1020
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "80"
    source_address_prefix      = "*"
    destination_address_prefix = "*"
  }
}

resource "azurerm_network_interface" "nic" {
  name                = "nic-${var.prefix}-jenkins"
  location            = azurerm_resource_group.rg.location
  resource_group_name = azurerm_resource_group.rg.name

  ip_configuration {
    name                          = "ipconfig1"
    subnet_id                     = azurerm_subnet.snet.id
    private_ip_address_allocation = "Dynamic"
    public_ip_address_id          = azurerm_public_ip.pip.id
  }
}

resource "azurerm_network_interface_security_group_association" "nic_nsg" {
  network_interface_id      = azurerm_network_interface.nic.id
  network_security_group_id = azurerm_network_security_group.nsg.id
}
```

**7.5.4** `infra/vm.tf`
```hcl
resource "azurerm_linux_virtual_machine" "jenkins" {
  name                  = "vm-${var.prefix}-jenkins"
  location              = azurerm_resource_group.rg.location
  resource_group_name   = azurerm_resource_group.rg.name
  size                  = var.vm_size
  admin_username        = var.admin_username
  network_interface_ids = [azurerm_network_interface.nic.id]
  disable_password_authentication = true

  admin_ssh_key {
    username   = var.admin_username
    public_key = file(pathexpand(var.ssh_public_key_path))
  }

  os_disk {
    caching              = "ReadWrite"
    storage_account_type = "StandardSSD_LRS"
    disk_size_gb         = 30
  }

  source_image_reference {
    publisher = "Canonical"
    offer     = "ubuntu-24_04-lts"
    sku       = "server"
    version   = "latest"
  }
}
```

**7.5.5** `infra/outputs.tf`
```hcl
output "public_ip"   { value = azurerm_public_ip.pip.ip_address }
output "ssh_command" { value = "ssh -i ~/.ssh/osho_jenkins ${var.admin_username}@${azurerm_public_ip.pip.ip_address}" }
output "jenkins_url" { value = "http://${azurerm_public_ip.pip.ip_address}:8080" }
output "website_url" { value = "http://${azurerm_public_ip.pip.ip_address}" }
```

**7.6** `infra/terraform.tfvars` banao (yeh gitignore mein hai, commit nahi hogi):
```hcl
subscription_id = "<7.1 wali subscription ID>"
my_ip           = "<7.3 wali IP>"
```

**7.7** Terraform chalao:
```
cd infra
terraform init
terraform fmt
terraform validate
terraform plan -out tfplan
terraform apply tfplan
```
**Kyun?** `init` = provider download. `fmt` = code saaf. `validate` = syntax check. `plan` = kya banega dikhao (**hamesha padho!**). `apply tfplan` = wahi banao jo plan mein dekha.

> Agar `validate` kisi argument par error de (azurerm v5 mein kuch naam badle ho sakte hain), toh [azurerm docs](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs) mein us resource ka page dekho. Yeh bhi asli kaam ka hissa hai.

**Check:** End mein outputs dikhenge. `public_ip` aur `jenkins_url` note kar lo. Kabhi bhi dobara dekhna ho: `terraform output`

**7.8** SSH karo (`ssh_command` output wala):
```
ssh -i ~/.ssh/osho_jenkins azureuser@<PUBLIC_IP>
```
**Check:** Prompt `azureuser@vm-osho-jenkins:~$` dikhe.

**7.9** Commit (`cd ..` karke root par aao):
```
git add .gitignore infra/*.tf infra/.terraform.lock.hcl
git status     # check: tfvars aur tfstate list mein NAHI hone chahiye
git commit -m "Add Terraform for Azure Jenkins VM"
git push
```

> 💰 B2s ≈ £0.04/hour. Kaam khatam → Step 15.

---

## Step 8: VM par Java, Jenkins aur Docker install

(Ab saare commands VM ke andar, SSH mein)

**8.1** System update:
```
sudo apt update && sudo apt upgrade -y
```

**8.2** Java 21 (Jenkins ko chahiye):
```
sudo apt install -y fontconfig openjdk-21-jre
java -version
```

**8.3** Jenkins ka official key aur repo add karo:
```
sudo mkdir -p /etc/apt/keyrings
sudo wget -O /etc/apt/keyrings/jenkins-keyring.asc https://pkg.jenkins.io/debian-stable/jenkins.io-2026.key
echo "deb [signed-by=/etc/apt/keyrings/jenkins-keyring.asc] https://pkg.jenkins.io/debian-stable binary/" | sudo tee /etc/apt/sources.list.d/jenkins.list
```
**Kyun?** Ubuntu ke default repo mein Jenkins nahi hota. Key se apt verify karta hai ki package asli Jenkins ka hai.
(Agar key error aaye toh https://www.jenkins.io/doc/book/installing/linux/ par latest key URL check karo.)

**8.4** Jenkins install + start:
```
sudo apt update
sudo apt install -y jenkins
sudo systemctl status jenkins
```
**Check:** `active (running)` (q dabake bahar aao)

**8.5** Docker install:
```
sudo apt install -y docker.io
sudo systemctl enable --now docker
sudo docker run hello-world
```

**8.6** Jenkins user ko Docker ki permission do:
```
sudo usermod -aG docker jenkins
sudo systemctl restart jenkins
sudo -u jenkins docker ps
```
**Kyun?** Jenkins ek alag Linux user `jenkins` ke roop mein chalta hai. Docker group mein nahi hoga toh pipeline mein `permission denied ... docker.sock` aayega.
**Check:** Last command khali table dikhaye, error nahi.

---

## Step 9: Jenkins first setup

**9.1** VM par password nikalo:
```
sudo cat /var/lib/jenkins/secrets/initialAdminPassword
```

**9.2** Browser: `http://<PUBLIC_IP>:8080` → password paste

**9.3** **Install suggested plugins** (2-5 min)

**9.4** Admin user banao. Strong password, kyunki yeh internet par khula hai!

**9.5** Jenkins URL: `http://<PUBLIC_IP>:8080/` → Save and Finish

**9.6** Ghoom ke dekho: **Manage Jenkins → Plugins → Installed**. `Git`, `Pipeline`, `GitHub` dikhne chahiye.

---

## Step 10: Pehla Jenkinsfile (Hello World)

Chhote se shuru karo, phir badhao.

**10.1** Laptop par, VS Code mein root mein `Jenkinsfile` banao (koi extension nahi):
```groovy
pipeline {
    agent any
    stages {
        stage('Hello') {
            steps {
                echo 'Namaste Jenkins!'
                sh 'whoami'
                sh 'docker --version'
                sh 'ls -la'
            }
        }
    }
}
```
**Kyun?**
- `pipeline {}` = declarative pipeline ka dabba
- `agent any` = kisi bhi available machine par chalao (abhi Jenkins server khud)
- `stages` → `stage` → `steps` = pipeline ka structure
- `sh` = Linux shell command chalao

**10.2** Push:
```
git add Jenkinsfile
git commit -m "Add hello Jenkinsfile"
git push
```

**10.3** Jenkins mein: **New Item** → naam `osho-site` → **Pipeline** → OK

**10.4** Pipeline section:
- Definition: **Pipeline script from SCM**
- SCM: **Git**
- Repository URL: `https://github.com/NikhilPaul06/Osho.git`
- Branch Specifier: `*/main`
- Script Path: `Jenkinsfile`
→ **Save**

**10.5** **Build Now** → build number par click → **Console Output**

**Check:** `Namaste Jenkins!`, `jenkins` (whoami), Docker version aur tumhari repo ki files dikhni chahiye. 🎉 Pehli pipeline!

---

## Step 11: Asli CI/CD pipeline

Ab `Jenkinsfile` ko step by step badhao. Har sub-step ke baad push karke **Build Now** dabao aur Console Output padho.

**11.1** Environment variables add karo (`agent any` ke neeche):
```groovy
    environment {
        IMAGE     = 'osho-site'
        TEST_PORT = '8081'
        LIVE_PORT = '80'
    }
```

**11.2** `Hello` stage hatao, yeh **Checkout** stage lagao:
```groovy
        stage('Checkout') {
            steps {
                checkout scm
                script {
                    env.SHORT_SHA = sh(script: 'git rev-parse --short HEAD', returnStdout: true).trim()
                    env.TAG = "${env.BUILD_NUMBER}-${env.SHORT_SHA}"
                }
                echo "Version: ${env.TAG}"
            }
        }
```
**Kyun?** Tag = build number + commit ID, jaise `7-a1b2c3d`. Isse har image ko uske code se trace kar sakte ho.

**11.3** **Static checks** stage:
```groovy
        stage('Static checks') {
            steps {
                sh 'sh tests/check-site.sh'
            }
        }
```

**11.4** **Docker build** stage:
```groovy
        stage('Docker build') {
            steps {
                sh 'docker build --build-arg BUILD_VERSION=$TAG -t $IMAGE:$TAG -t $IMAGE:latest .'
            }
        }
```

**11.5** **Smoke test** stage (test container alag port par):
```groovy
        stage('Smoke test') {
            steps {
                sh 'docker run -d --name osho-test -p $TEST_PORT:80 $IMAGE:$TAG'
                sh 'sh tests/smoke-test.sh http://localhost:$TEST_PORT'
            }
            post {
                always { sh 'docker rm -f osho-test || true' }
            }
        }
```
**Kyun?** Pehle naya version **test** container mein check karo. Pass hua tabhi live wala badlo. `post { always }` = pass ho ya fail, test container hata do.

**11.6** **Deploy** stage:
```groovy
        stage('Deploy') {
            steps {
                sh '''
                    docker rm -f osho-site || true
                    docker run -d --name osho-site --restart unless-stopped -p $LIVE_PORT:80 $IMAGE:$TAG
                '''
            }
        }
```

**11.7** **Verify** stage:
```groovy
        stage('Verify live') {
            steps {
                sh 'sh tests/smoke-test.sh http://localhost:$LIVE_PORT'
            }
        }
```

**11.8** Push → **Build Now** → **Stage View** mein saare stages hare dikhne chahiye.

**11.9** Browser: `http://<PUBLIC_IP>` (bina port ke)
**Check:** Osho Radio live! Footer mein `Build: 2-xxxxxxx`. 🚀

---

## Step 12: GitHub webhook (push karte hi auto build)

**12.1** Jenkinsfile mein `environment {}` ke neeche add karo:
```groovy
    triggers {
        githubPush()
    }
```

**12.2** Jenkins job → **Configure** → Triggers → ✅ **GitHub hook trigger for GITScm polling** → Save

**12.3** GitHub → Osho repo → **Settings → Webhooks → Add webhook**:
- Payload URL: `http://<PUBLIC_IP>:8080/github-webhook/` (last `/` zaroori)
- Content type: `application/json`
- Just the push event → **Add webhook**

**12.4** Webhook kholo → **Recent Deliveries** → ✅ 200

**12.5** Test: `lectures.js` mein ek title badlo → commit → push → Jenkins khud build shuru kare!

**Kyun?** Yahi asli **CI/CD** hai: developer sirf push karta hai, baaki sab automatic.

---

## Step 13: Rollback (purane version par wapas)

**13.1** Jenkinsfile mein `agent any` ke neeche:
```groovy
    parameters {
        string(name: 'ROLLBACK_TAG', defaultValue: '', description: 'Purana tag, jaise 3-a1b2c3d. Khali = normal build')
    }
```

**13.2** Static checks, Docker build aur Smoke test stages ke andar, `steps` se pehle, yeh line:
```groovy
            when { expression { !params.ROLLBACK_TAG } }
```
→ Rollback ke time yeh stages skip honge.

**13.3** Deploy stage ko aise badlo:
```groovy
        stage('Deploy') {
            steps {
                script { env.DEPLOY_TAG = params.ROLLBACK_TAG ?: env.TAG }
                sh '''
                    docker image inspect $IMAGE:$DEPLOY_TAG > /dev/null
                    docker rm -f osho-site || true
                    docker run -d --name osho-site --restart unless-stopped -p $LIVE_PORT:80 $IMAGE:$DEPLOY_TAG
                '''
            }
        }
```
**Kyun?** `?:` = agar ROLLBACK_TAG khali hai toh naya TAG lo. `docker image inspect` pehle check karta hai ki woh image VM par hai bhi ya nahi.

**13.4** Push → ek build chalao (Jenkins ko parameter seekhne do)

**13.5** VM par purane tags dekho: `docker images osho-site`

**13.6** Jenkins → **Build with Parameters** → purana tag daalo → Build
**Check:** Site ke footer mein purana version dikhe. Rollback ho gaya bina code chhede!

---

## Step 14: Todo-phodo experiments (sabse zyada seekhoge)

Har experiment ke baad Console Output padho, note karo, phir theek karo.

**14.1** `index.html` se `<title>` hata do → push → kaunsa stage fail hua? Live site par kya hua?

**14.2** Dockerfile mein `COPY site/` ko `COPY sitee/` karo → error padho

**14.3** `app.js` delete karo → kaunsa test pakdega?

**14.4** VM par `sudo gpasswd -d jenkins docker && sudo systemctl restart jenkins` → build chalao → error pehchano → Step 8.6 se theek karo

**14.5** Jenkinsfile mein `options {}` block add karo (Google karo: `buildDiscarder`, `timestamps`, `disableConcurrentBuilds`)

**14.6** **Manage Jenkins → Credentials** mein ek secret banao, Jenkinsfile mein `withCredentials` se use karo (echo mat karna!)

**14.7** `post { success {...} failure {...} }` block add karo poori pipeline ke end mein

**14.8** Purani images delete karne ka stage khud likho (hint: `docker image prune`)

---

## Step 15: Kaam khatam? Paise bachao

**15.1** Roz ke liye, VM band karo (disk aur config bache rahenge):
```
az vm deallocate -g rg-osho-jenkins -n vm-osho-jenkins
az vm start      -g rg-osho-jenkins -n vm-osho-jenkins   # agli baar
```
→ Public IP **Static** hai (7.5.3), toh Jenkins URL aur webhook nahi badlenge.

**15.2** Project poora khatam:
```
cd infra
terraform plan -destroy
terraform destroy
```
**Check:** Portal mein `rg-osho-jenkins` gayab.

**15.3** Terraform ki asli taakat dekho: `terraform apply` dobara karo. 5 minute mein same VM wapas! (Bas Step 8 ka software phir se install karna padega, isliye Bonus mein `custom_data` dekho.)

---

## Step 16: CV / LinkedIn

**16.1** CV line:
> Provisioned Azure infrastructure (VNet, NSG, static IP, Ubuntu VM) with Terraform and built a Jenkins CI/CD pipeline for a containerised website: GitHub webhook triggers, static and smoke tests, versioned Docker images, automated nginx deployment and parameterised rollback.

**16.2** Screenshots lo: Jenkins Stage View (sab hare), live site, webhook 200, rollback build

**16.3** README.md khud likho: architecture, kaise chalaye, kya seekha

---

### Bonus (jab sab ho jaye)
- Terraform mein `custom_data` (cloud-init) se Step 8 ka saara install automatic karo
- Terraform state ko **Azure Storage remote backend** mein rakho (team mein aise hi hota hai)
- Jenkins mein ek alag pipeline jo `terraform plan` chalaye aur approval ke baad `apply`
- Image ko **Azure Container Registry** ya Docker Hub par push karo
- **Multibranch Pipeline**: feature branch par sirf test, `main` par deploy
- Port 8080 NSG mein sirf **apni IP** ke liye kholo
- Same pipeline **GitHub Actions** mein banao aur dono compare karo
