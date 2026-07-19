// 📂 File: menu/case.js
// ⚡ Central Command Routing Center — SHABAAN MD-BOT

const fs = require("fs");
const path = require("path");
const { generateWAMessageFromContent } = require("@whiskeysockets/baileys");
const { toggleAntidelete } = require("../antidelete");

if (!global.mode) global.mode = "public";

const ownerOnlyCommands = [
  "video2", "song2", "kick", "add", "nice", "tagall",
  "antilink", "antilinkick", "autostatus", "autoreact",
  "antiedit", "autogreet", "autotyping", "autoread", "block", 
  "unblock", "shutdown", "restart", "setbio", "setname", "setpp", 
  "save", "join", "delaymsg", "del", "reactch", "kickall", "antibug",
  "leave", "open", "close", "tagadmin", "hidetag", "listactive",
  "changename", "closetime", "warn", "promote", "demote",
  "promoteall", "demoteall", "say", "cpp", "harami", "ghostping",
  "adminkill", "autorecording"
];

const menuData = {};
try {
  const menuPath = path.join(__dirname, "..", "media", "menu.js");
  if (fs.existsSync(menuPath)) Object.assign(menuData, require(menuPath));
} catch (err) {}

let core;
try {
  const corePath = path.join(__dirname, "./core.js");
  if (fs.existsSync(corePath)) core = require(corePath);
} catch (err) {}

async function handleCommand(conn, msg) {
  const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text || msg.message?.imageMessage?.caption || msg.message?.videoMessage?.caption || "";

  if (!text.startsWith(".")) return;

  const parts = text.trim().split(/ +/);
  const command = parts[0].slice(1).trim().toLowerCase(); // Clean spaces and lower-case
  const args = parts.slice(1);

  const chatId = msg.key.remoteJid;
  const isGroup = chatId.endsWith("@g.us");
  const senderId = msg.key.fromMe ? conn.user.id.split(":")[0] + "@s.whatsapp.net" : msg.key.participant || msg.key.remoteJid;
  const senderNum = senderId.replace(/\D/g, "");
  const isOwner = msg.key.fromMe || senderNum.includes("923143007893");

  const reply = (text) => conn.sendMessage(chatId, { text }, { quoted: msg });

  if (command === "self") {
    if (!isOwner) return reply("🚫 *Only Owner Can Switch Modes*");
    global.mode = "self";
    return reply("🔒 BOT IS NOW IN *SELF MODE*");
  }

  if (command === "public") {
    if (!isOwner) return reply("🚫 *Only Owner Can Switch Modes*");
    global.mode = "public";
    return reply("🌍 BOT IS NOW IN *PUBLIC MODE*");
  }

  if (global.mode === "self" && !isOwner && !["menu", "help", "idcheck"].includes(command)) return;
  if (global.mode === "public" && ownerOnlyCommands.includes(command) && !isOwner) return reply("💀 *OWNER ONLY COMMAND!*");

  return runCommand({ conn, msg, args, command, chatId, isGroup, senderNum, reply, isOwner });
}

async function runCommand({ conn, msg, args, command, chatId, isGroup, senderNum, reply, isOwner }) {
  try {
    // 🔍 DEBUG LOG
    console.log(`📥 [COMMAND RECEIVED]: "${command}"`);

    // 1️⃣ CRITICAL NATIVE OVERRIDES
    if (command === "menu" || command === "help") {
      const targetMenu = menuData["menu"] || `〔 🤖 *SHABAAN BOT* 〕\n\n📊 *Status:* Online & Active\n⚙️ *Mode:* ${global.mode.toUpperCase()}\n\n┣━━━━━━━━━━━━━━━━━━\n┃ 🌸 \`.public\` / \`.self\`\n┃ 🌸 \`.autoreact on/off\`\n┃ 🌸 \`.antiedit on/off\`\n┃ 🌸 \`.antidelete\`\n┃ 🌸 \`.ping\`\n┃ 🌸 \`.idcheck\`\n┗━━━━━━━━━━━━━━━━━━╯`;
      return reply(targetMenu);
    }

    if (command === "ping") {
      return reply(`⚡ *Pong:* Active`);
    }

    if (command === "idcheck") {
      return reply(`🤖 *Bot ID:* ${conn.user.id}\n📤 *Sender:* ${senderNum}`);
    }

    if (command === "antidelete") {
      return toggleAntidelete({ conn, m: msg, args, reply, jid: chatId });
    }

    // ⚙️ Added Switch: Auto-React Status Toggler
    if (command === "autoreact") {
      if (!isOwner) return reply("🚫 *Owner Command Only!*");
      if (args[0] === "on") {
        global.autoreact = true;
        return reply("✨ *Auto-React Enabled Globally!* I will now react to incoming messages.");
      }
      if (args[0] === "off") {
        global.autoreact = false;
        return reply("🚫 *Auto-React Disabled Globally!*");
      }
      return reply(`💡 *Usage:* \`.autoreact on\` or \`.autoreact off\`\n📊 *Current Status:* ${global.autoreact ? "ENABLED" : "DISABLED"}`);
    }

    // ⚙️ Added Switch: Anti-Edit Status Toggler
    if (command === "antiedit") {
      if (!isOwner) return reply("🚫 *Owner Command Only!*");
      if (args[0] === "on") {
        global.antiedit = true;
        return reply("🛡️ *Anti-Edit Shield Activated!* Modified messages will be caught.");
      }
      if (args[0] === "off") {
        global.antiedit = false;
        return reply("🔓 *Anti-Edit Shield Deactivated!*");
      }
      return reply(`💡 *Usage:* \`.antiedit on\` or \`.antiedit off\`\n📊 *Current Status:* ${global.antiedit ? "ENABLED" : "DISABLED"}`);
    }

    // 2️⃣ DYNAMIC CORE / FILE LOADERS
    if (menuData[command]) {
      return reply(menuData[command]);
    }

    if (core && core[command] && typeof core[command] === "function") {
      return await core[command]({ conn, m: msg, args, command, jid: chatId, isGroup, sender: senderNum, reply });
    }

    const filePath = path.join(__dirname, "..", `${command}.js`);
    if (fs.existsSync(filePath)) {
      const commandFile = require(filePath);
      const execute = commandFile.run || commandFile;
      if (typeof execute === "function") {
        return await execute({ conn, m: msg, args, command, jid: chatId, isGroup, sender: senderNum, reply });
      }
    }

    // Default Fallback
    return reply("*ᴜɴᴋɴᴏᴡɴ ᴄᴏᴍᴍᴀɴᴅ! ᴛʀʏ `.ᴍᴇɴᴜ` 𓄀*");

  } catch (err) {
    console.error("⚠️ Execution Error:", err);
    return reply("⚠️ Error executing command.");
  }
}

module.exports = { handleCommand };
    
