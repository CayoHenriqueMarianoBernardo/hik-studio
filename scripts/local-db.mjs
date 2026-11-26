/**
 * Sobe um PostgreSQL só para desenvolvimento, dentro da pasta .pgdata (porta 5433).
 * Uso: npm run db:local          (cria o cluster na primeira vez e inicia)
 *      npm run db:local -- stop
 * Defina PG_BIN se os binários do Postgres não estiverem no caminho padrão.
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";

const BIN = process.env.PG_BIN || (process.platform === "win32" ? "C:/Program Files/PostgreSQL/18/bin" : "/usr/lib/postgresql/18/bin");
const DATA = resolve(".pgdata");
const PORT = "5433";
const exe = (name) => join(BIN, process.platform === "win32" ? `${name}.exe` : name);
const run = (name, args) => execFileSync(exe(name), args, { stdio: "inherit" });

if (process.argv[2] === "stop") {
  run("pg_ctl", ["-D", DATA, "stop", "-m", "fast"]);
  process.exit(0);
}

if (!existsSync(join(DATA, "PG_VERSION"))) {
  run("initdb", ["-D", DATA, "-U", "postgres", "--auth=trust", "--encoding=UTF8", "--locale=C"]);
}

try {
  execFileSync(exe("pg_isready"), ["-h", "127.0.0.1", "-p", PORT], { stdio: "ignore" });
  console.log("Postgres já está rodando na porta", PORT);
} catch {
  // stdio "ignore": o servidor herda os descritores e, com "inherit", prenderia este script
  execFileSync(exe("pg_ctl"), ["-D", DATA, "-l", join(DATA, "server.log"), "-o", `-p ${PORT} -c listen_addresses=127.0.0.1`, "-w", "start"], { stdio: "ignore" });
  console.log("Postgres iniciado na porta", PORT);
}

for (const name of ["hik", "hik_test"]) {
  try {
    execFileSync(exe("createdb"), ["-h", "127.0.0.1", "-p", PORT, "-U", "postgres", name], { stdio: "ignore" });
    console.log("Banco criado:", name);
  } catch {
    /* já existe */
  }
}
console.log(`Pronto: postgresql://postgres@127.0.0.1:${PORT}/hik`);
