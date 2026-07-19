// 📂 File: menu/case.js
// ⚡ Central Command Routing Center — SHABAAN MD-BOT

const fs = require("fs");
const path = require("path");
const { generateWAMessageFromContent } = require("@whiskeysockets/baileys");
const { toggleAntidelete } = require("../antidelete");

// Default mode set to public for your convenience
if (!global.mode) global.mode = "public";

// Owner-only commands list
const ownerOnlyCommands = [
  "video2", "song2", "kick", "add", "nice", "tagall",
  "antilink", "antilinkick", "autostatus", "autoreact",
  "autogreet", "autotyping", "autoread", "block", "unblock",
  "shutdown", "restart", "setbio", "setname", "setpp", "save",
  "join", "delaymsg", "del", "reactch", "kickall", "antibug",
  "leave", "open", "close", "tagadmin", "hidetag", "listactive",
  "changename", "closetime", "warn", "promote", "demote",
  "promoteall", "demoteall", "say", "cpp", "harami", "ghostping",
  "adminkill", "autorecording"
];

// Load menu.js
const menuData = {};
try {
  const menuPath = path.join(__dirname, "..", "media", "menu.js");
  if (fs.existsSync(menuPath)) Object.assign(menuData, require(menuPath));
} catch (err) {
  console.error("❌ Error loading menu.js:", err);
}

// Load core.js if exists
let core;
try {
  const corePath = path.join(__dirname, "./core.js");
  if (fs.existsSync(corePath)) core = require(corePath);
} catch (err) {
  console.error("❌ Error loading core.js:", err);
}

// ===============================
// 🔹 MAIN COMMAND HANDLER
// ===============================
async function handleCommand(conn, msg) {
  const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text || msg.message?.imageMessage?.caption || msg.message?.videoMessage?.caption || "";

  if (!text.startsWith(".")) return;

  const parts = text.trim().split(/ +/);
  const command = parts[0].slice(1).toLowerCase();
  const args = parts.slice(1);

  const chatId = msg.key.remoteJid;
  const isGroup = chatId.endsWith("@g.us");
  const senderId = msg.key.fromMe ? conn.user.id.split(":")[0] + "@s.whatsapp.net" : msg.key.participant || msg.key.remoteJid;
  
  const senderNum = senderId.replace(/\D/g, "");
  const ownerNum = "923143007893"; // Your Number
  const isOwner = senderNum.includes(ownerNum);

  const reply = (text) => conn.sendMessage(chatId, { text }, { quoted: msg });

  // 🔸 Mode control
  if (command === "self") {
    if (!isOwner) return reply("🚫 *Only Shabaan Gill can switch modes*");
    global.mode = "self";
    return reply("🔒 BOT IS NOW IN *SELF MODE* — Only Shabaan Gill can use me!");
  }

  if (command === "public") {
    if (!isOwner) return reply("🚫 *Only Shabaan Gill can switch modes*");
    global.mode = "public";
    return reply("🌍 BOT IS NOW IN *PUBLIC MODE* — Everyone can use me!");
  }

  // 🔸 Mode restrictions
  if (global.mode === "self" && !isOwner && !["menu", "repo", "idcheck"].includes(command)) return;
  if (global.mode === "public" && ownerOnlyCommands.includes(command) && !isOwner) return reply("💀 *OWNER ONLY COMMAND!* Shabaan Gill only!");

  return runCommand({ conn, msg, args, command, chatId, isGroup, senderNum, reply, isOwner });
}

// ===============================
// 🔹 COMMAND EXECUTOR
// ===============================
async function runCommand({ conn, msg, args, command, chatId, isGroup, senderNum, reply, isOwner }) {
  try {
    if (command === "idcheck") {
      return reply(`🤖 *Bot JID:* ${conn.user.id}\n📤 *Sender:* ${senderNum}`);
    }

    if (menuData[command]) {
      const menuMessage = generateWAMessageFromContent(chatId, { extendedTextMessage: { text: menuData[command] } }, { userJid: chatId });
      return await conn.relayMessage(chatId, menuMessage.message, { messageId: menuMessage.key.id });
    }

    if (command === "antidelete") return toggleAntidelete({ conn, m: msg, args, reply, jid: chatId });

    if (core && core[command]) return await core[command]({ conn, m: msg, args, command, jid: chatId, isGroup, sender: senderNum, reply });

    const filePath = path.join(__dirname, "..", `${command}.js`);
    if (fs.existsSync(filePath)) {
      const commandFile = require(filePath);
      return await (commandFile.run || commandFile)({ conn, m: msg, args, command, jid: chatId, isGroup, sender: senderNum, reply });
    }

    if (command !== "menu") reply("*ᴜɴᴋɴᴏᴡɴ ᴄᴏᴍᴍᴀɴᴅ! ᴛʀʏ `.ᴍᴇɴᴜ` 𓄀*");
  } catch (err) {
    console.error("⚠️ Error:", err);
    reply("⚠️ Command execution failed.");
  }
}

module.exports = { handleCommand };
    
