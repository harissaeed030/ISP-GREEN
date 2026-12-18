# Android setup guide

This guide assumes you are using an Android phone. You do not need to install Node.js on the phone to operate the project on a VPS.

## 1. Open the project
1. Open https://github.com/harissaeed030/ISP-GREEN
2. Select the development branch.
3. Confirm you can see apps/web, apps/api, and docker-compose.yml.

## 2. Prepare the Ubuntu VPS
After purchasing a VPS, keep its IP address and SSH login details private. Prefer Ubuntu 24.04 LTS, at least 2 vCPU and 4 GB RAM for an initial test environment. This is a starting recommendation, not a production capacity guarantee.

From an Android SSH client, connect to your VPS and install Docker Engine plus the Docker Compose plugin using Docker's official Ubuntu instructions:
https://docs.docker.com/engine/install/ubuntu/

Do not send your VPS password, private SSH key, or root credentials in this chat.

## 3. Get the code on the VPS
```bash
sudo apt update
sudo apt install -y git
git clone --branch development https://github.com/harissaeed030/ISP-GREEN.git
cd ISP-GREEN
cp .env.example .env
nano .env
```

In the editor, replace the example database password with a long random password. Save and exit. Keep .env private; it must never be committed to GitHub.

## 4. Start the scaffold
```bash
docker compose up --build -d
docker compose ps
docker compose logs --tail=100
```

The Docker Compose configuration binds the web and API ports to 127.0.0.1 on the VPS, so they are not publicly reachable. For a quick private test, create SSH tunnels from your Android SSH app for local ports 3000 and 4000 to the same remote ports, then open http://127.0.0.1:3000 and http://127.0.0.1:4000/health on the phone if that SSH app supports local port forwarding. Do not change the bindings or open these ports to the internet. Public access will be configured later through a reverse proxy with HTTPS.

## 5. Stop or update
```bash
docker compose down
git pull origin development
docker compose up --build -d
```

Do not run docker compose down -v unless you intentionally want to delete the database volume and its data.

## Important
This is an early scaffold. It does not yet include admin login, role permissions, subscriber records, invoices, payment processing, MikroTik/FreeRADIUS provisioning, OLT/ONT control, or TR-069 workflows. Do not connect it to a live ISP network or store real customer data until those features and security controls are implemented and tested.
