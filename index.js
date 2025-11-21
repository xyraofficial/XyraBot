import makeWASocket, { useMultiFileAuthState } from "@whiskeysockets/baileys";
import pino from "pino";
import { Boom } from "@hapi/boom";
import express from "express";
import panelRoute from "./routes.js";
import config from "./config.js";
import { pairingCode as pc } from "./state.js";
import * as stateModule from "./state.js";

const app = express();
app.use(express.json());
app.use("/", panelRoute);

app.listen(config.port, () => {
  console.log(`🌐 Panel: http://localhost:${config.port}`);
});

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("./auth");
  const sock = makeWASocket({
    logger: pino({ level: "silent" }),
    printQRInTerminal: false,
    auth: state,
    browser: ["XyraBot", "Chrome", "1.0.0"]
  });

  if (!sock.user) {
    const code = await sock.requestPairingCode("62895325844493");
    stateModule.pairingCode = code;
    console.log("🔐 Pairing Code:", code);
  }

  sock.ev.on("creds.update", saveCreds);
  sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {
    if (connection === "close") {
      if ((lastDisconnect.error = Boom)) startBot();
    } else if (connection === "open") {
      console.log("🤖 Bot Connected");
    }
  });
}

startBot();