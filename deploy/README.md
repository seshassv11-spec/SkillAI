# Private SkillAI deployment

## GitHub Actions

Push to main or run SkillAI from the Actions tab. Tests and the frontend build run without deployment credentials. Leave DEPLOY_ENABLED unset until the server is ready.

1. Prepare the VM and Docker as described below. The SSH user needs noninteractive sudo for Docker, which grants root-equivalent access. Use a dedicated deployment key and protect main. The runner needs SSH connectivity. A firewall allowing only your laptop will block hosted runners. Use a trusted private network connection or a runner with a trusted source address before enabling deployment. Keep the web and model ports private.
2. Under Settings → Secrets and variables → Actions → Variables, add repository variables VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY and VITE_TURNSTILE_SITE_KEY from the local frontend configuration. These values are public in the built site. Never supply a service role key.
3. Add Actions secrets DEPLOY_HOST (hostname only), DEPLOY_USER, DEPLOY_KEY (dedicated private SSH key), and DEPLOY_KNOWN_HOSTS (verified OpenSSH known_hosts entry for that hostname). Install the matching public key on the VM. Verify the host fingerprint using the server console. Prefer production environment secrets with deployment limited to main when available.
4. Set the repository variable DEPLOY_ENABLED to true last. Run the workflow on main and inspect both jobs. Remove this variable to pause future deployments. Check your GitHub Actions usage allowance before enabling runs.

The remote script uses the skillai Compose project to preserve the model volume. After successful checks, ~/skillai/current points to the release. Use that directory with sudo docker compose -p skillai for maintenance. Releases are retained for manual recovery. Monitor disk space and remove obsolete release directories only after checking the active mounts. Failed health checks do not automatically roll back. Use the tunnel below to access the site.

## VM setup and manual deployment

Use an Ubuntu VM with Docker Engine and the Compose v2 plugin. For Oracle Always Free, check remaining allowances in the home region before provisioning. Choose an eligible A1 shape with up to 2 OCPUs and 12 GB total, a default boot disk and no paid extras. Stop if the console shows a charge. Allow SSH only from your IP. Keep application ports closed.

Install Docker following https://docs.docker.com/engine/install/ubuntu/ and enable startup with `sudo systemctl enable --now docker`.

From PowerShell in the repository root, replace HOST with the VM address. Use your SSH key via ssh-agent or the -i option. Vite embeds public client settings during the build. Only use public Supabase and Turnstile keys.

```powershell
npm.cmd --prefix project run build
tar -czf skillai.tar.gz.local compose.yaml deploy/default.conf backend/Dockerfile backend/.dockerignore backend/main.py backend/requirements.txt project/dist
scp skillai.tar.gz.local ubuntu@HOST:~/
ssh ubuntu@HOST
```

On the server run the following commands. The first startup downloads the model and can take several minutes.

```sh
mkdir -p ~/skillai
cd ~/skillai
tar -xzf ~/skillai.tar.gz.local
sudo docker compose config --quiet
sudo docker compose up -d --build
sudo docker compose ps -a
curl -fsS http://127.0.0.1:8080/health
curl -fsS http://127.0.0.1:8080/api/tutor -H 'Content-Type: application/json' -d '{"question":"What is a variable?"}'
```

The model download job should exit with code 0. Check failures with `sudo docker compose logs --tail 60`. The other three services restart after reboot unless manually stopped. The model stays in a Docker volume. Use `sudo docker compose down` to stop the stack and keep the volume.

For private access, run this on a client device and keep the tunnel open while browsing.

```powershell
ssh -N -L 127.0.0.1:8080:127.0.0.1:8080 ubuntu@HOST
```

Open http://localhost:8080/ai-tutor.html. Allow that origin in your login provider settings if needed. Closing the tunnel leaves the server running. The API lacks server-side user authentication and quotas, so keep it private until those controls and HTTPS are in place.
