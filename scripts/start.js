const { spawn } = require("child_process");
const path = require("path");

const frontendDirectory = path.resolve(__dirname, "..");
const backendDirectory = path.resolve(frontendDirectory, "..", "laravel-app");
const isWindows = process.platform === "win32";

const backend = spawn(
  isWindows ? "php.exe" : "php",
  ["artisan", "serve", "--host=127.0.0.1", "--port=8000"],
  {
    cwd: backendDirectory,
    stdio: "inherit",
  }
);

const frontend = spawn(
  process.execPath,
  [path.join(frontendDirectory, "node_modules", "react-scripts", "scripts", "start.js")],
  {
    cwd: frontendDirectory,
    env: { ...process.env, BROWSER: "none" },
    stdio: "inherit",
  }
);

function stopProcess(processToStop) {
  if (processToStop.exitCode !== null || processToStop.signalCode !== null) {
    return;
  }

  if (isWindows) {
    spawn("taskkill", ["/PID", String(processToStop.pid), "/T", "/F"], {
      stdio: "ignore",
    });
  } else {
    processToStop.kill("SIGTERM");
  }
}

function stopServers() {
  stopProcess(frontend);
  stopProcess(backend);
}

process.on("SIGINT", () => {
  stopServers();
});

process.on("SIGTERM", () => {
  stopServers();
});

backend.on("exit", (code, signal) => {
  if (code !== 0 && signal === null) {
    console.error(`\nLaravel backend exited with code ${code}.`);
    stopServers();
    process.exitCode = code;
  }
});

frontend.on("exit", (code, signal) => {
  if (code !== 0 && signal === null) {
    console.error(`\nReact frontend exited with code ${code}.`);
    stopServers();
    process.exitCode = code;
  } else if (signal === null && code === 0) {
    stopServers();
  }
});
