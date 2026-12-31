# Private SkillAI deployment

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
