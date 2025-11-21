import express from "express";
import path from "path";
import { pairingCode } from "./state.js";

const router = express.Router();

router.get("/", (req, res) => {
  res.sendFile(path.resolve("public/panel.html"));
});

router.get("/status", (req, res) => {
  res.json({ bot: "XyraBot", status: "Connected", uptime: process.uptime() });
});

router.get("/pairing", (req, res) => {
  res.json({ pairingCode: pairingCode || "Not generated" });
});

export default router;