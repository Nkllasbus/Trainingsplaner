// Adresse des KI-Servers (server/worker.js). In Claude läuft die KI direkt, ohne diesen Server.
export const KI_URL="https://trainingsplaner.niklasbergnerbus.workers.dev";
export const viaServer=()=>!!KI_URL&&!window.claude?.use;
