import express from "express";
import path from "node:path";
import { loadConfig } from "./config.js";
import { createApp } from "./app.js";

const cfg = loadConfig();
const app = createApp(cfg);
const webDir = path.resolve("dist/web");
app.use(express.static(webDir));
app.listen(cfg.port, () => console.log(`IT Tech Office em :${cfg.port}`));
