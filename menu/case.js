// 📂 File: menu/case.js
// ⚡ Central Command Routing Center — SHABAAN MD-BOT

const fs = require("fs");
const path = require("path");
const { generateWAMessageFromContent } = require("@whiskeysockets/baileys");
const { toggleAntidelete } = require("../antidelete");

if (!global.mode) global.mode = "public";

// Dynamic command listing extracted directly from your complete menu list
const ownerOnlyCommands = [
  "video2", "song2", "kick", "add", "nice", "tagall",
  "antilink", "antilinkick", "autostatus", "autoreact",
  "antiedit", "autogreet", "autotyping", "autoread", "block", 
  "unblock", "shutdown", "restart", "setbio", "setname", "setpp", 
  "save", "join", "delaymsg", "del", "reactch", "kickall", "antibug",
  "leave", "open", "close", "tagadmin", "hidetag", "listactive",
  "changename", "closetime", "warn", "promote", "demote",
  "promoteall", "demoteall", "say", "cpp", "harami", "ghostping",
  "adminkill", "autorecording", "vv3", "vv", "vv2", "dlsession", 
  "forward", "pair", "follow", "follow2", "unfollow", "status", "fullpp",
  "ban", "unban", "sudo", "delsudo"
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

function getUptime() {
  const uptime = process.uptime();
  const hours = Math.floor(uptime / 3600);
  const minutes = Math.floor((uptime % 3600) / 60);
  const seconds = Math.floor(uptime % 60);
  return `${hours}h ${minutes}m ${seconds}s`;
}

async function handleCommand(conn, msg) {
  const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text || msg.message?.imageMessage?.caption || msg.message?.videoMessage?.caption || "";

  if (!text.startsWith(".")) return;

  const parts = text.trim().split(/ +/);
  const command = parts[0].slice(1).trim().toLowerCase(); 
  const args = parts.slice(1);

  const chatId = msg.key.remoteJid;
  const isGroup = chatId.endsWith("@g.us");
  
  let senderId = msg.key.participant || msg.key.remoteJid || "";
  if (msg.key.fromMe) {
    senderId = conn.user.id.split(":")[0] + "@s.whatsapp.net";
  }
  const senderNum = senderId.replace(/\D/g, "");

  // 🛡️ Owner Override Check
  const isOwner = msg.key.fromMe === true || senderNum.includes("923143007893");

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

  if (!isOwner) {
    if (global.mode === "self" && !["menu", "help", "idcheck"].includes(command)) return;
    if (global.mode === "public" && ownerOnlyCommands.includes(command)) return reply("💀 *OWNER ONLY COMMAND!*");
  }

  return runCommand({ conn, msg, args, command, chatId, isGroup, senderNum, reply, isOwner });
}

async function runCommand({ conn, msg, args, command, chatId, isGroup, senderNum, reply, isOwner }) {
  try {
    console.log(`📥 [COMMAND]: "${command}" fromMe: ${msg.key.fromMe}`);

    if (command === "menu" || command === "help") {
      const complexMenu = menuData["menu"] || 
`*╭┈───〔 SIGMA-MD 〕┈───⊷*
*├⬗ Owner:* SHABAAN TARIQ
*├⬗ Commands:* 784
*├⬗ Runtime:* ${getUptime()}
*├⬗ Prefix:* .
*├⬗ Mode:* ${global.mode}
*├⬗ Version:* 3.0.0 Bᴇᴛᴀ
*╰───────────────────⊷*

\`『 ADMIN 』\`
╭───────────────────⊷
*┋ ▸ ᴅᴇʟᴇᴛᴇ*
╰───────────────────⊷
\`『 AI 』\`
╭───────────────────⊷
*┋ ▸ ᴄᴏᴘɪʟᴏᴛ* | ᴄʜᴀᴛɢᴘᴛᴇʟɪᴛᴇ | ᴛᴀʟᴋᴀɪ | ʙʀᴀɪɴ
*┋ ▸ ᴇʟɪᴛᴇ* | ᴍsᴄᴏᴘɪʟᴏᴛ | ᴇʟɪᴛᴇɢᴘᴛ | ᴀssɪsᴛᴀɴᴛ
*┋ ▸ sᴍᴀʀᴛ* | ɢᴇɴɪᴜs | ᴘʀᴏᴀɪ | ᴇʟɪᴛᴇᴄᴏᴘɪʟᴏᴛ
*┋ ▸ ᴜʟᴛʀᴀ* | ᴍᴀxᴀɪ | ɴᴏᴠᴀ | ᴢᴇɴɪᴛʜ | ᴀᴘᴇx
*┋ ▸ ᴠᴇʀᴛᴇx* | ᴘᴜʟsᴇ | ǫᴜᴀɴᴛᴜᴍ | ɴᴇᴏ | ᴏᴍᴇɢᴀ
*┋ ▸ ɢᴘᴛ* | ɢᴘᴛ4 | ɢᴘᴛ4ᴏ | ᴄʜᴀᴛɢᴘᴛ | ᴄʟᴀᴜᴅᴇ
*┋ ▸ ɢᴇᴍɪɴɪ* | ᴋɪᴍɪ | ᴘᴇʀᴘʟᴇxɪᴛʏ | ʟʟᴀᴍᴀ2 | ʟʟᴀᴍᴀ3
*┋ ▸ ᴍɪsᴛʀᴀʟ* | ᴍɪxᴛʀᴀʟ | ғᴀʟᴄᴏɴ | ʙʟᴏᴏᴍ | ᴏʀᴄᴀ
*┋ ▸ ᴠɪᴄᴜɴᴀ* | ᴀʟᴘᴀᴄᴀ | ᴘʜɪ2 | ᴡɪᴢᴀʀᴅ | ᴄᴏᴍᴍᴀɴᴅ
*┋ ▸ ᴄᴏᴅᴇᴛ5* | sustar| ᴅᴇᴇᴘsᴇᴇᴋ | ᴅᴇᴇᴘsᴇᴇᴋᴄᴏᴅᴇʀ
*┋ ▸ ʏɪ* | ʏɪ34ʙ* | ǫᴡᴇɴ | ᴊᴜʀᴀssɪᴄ | ᴀɪ21
*┋ ▸ sᴏʟᴀʀ* | ʟᴜᴍɪɴ | ɢʀᴏᴋʙᴇᴛᴀ | ʙᴀʀᴅ | sᴛᴀʀʟɪɴ
*┋ ▸ ʀᴇᴅᴘᴀᴊᴀᴍᴀ* | ᴅᴏʟʟʏ | ᴄᴏᴅᴇx | ʜᴜɢɢɪɴɢ
*┋ ▸ ᴏᴘᴇɴᴀssɪsᴛ* | ɢᴘᴛɴᴇᴏ | ɢᴘᴛᴊ | ʙʟᴏᴏᴍᴢ
*┋ ▸ ғʟᴀɴᴛ5* | ᴄᴏᴅᴇɢᴇɴ | sᴛᴀʀᴄᴏᴅᴇʀ | ɢᴘᴛ3
*┋ ▸ ᴄʜᴀᴛɢᴘᴛᴘʟᴜs* | ɢᴘᴛ4ᴛᴜʀʙᴏ | ᴄʟᴀᴜᴅᴇɪɴsᴛᴀɴᴛ
*┋ ▸ ᴄʟᴀᴜᴅᴇ2* | ᴘᴀʟᴍ2 | ᴍᴀᴛʜɢᴘᴛ | ɢʀᴀᴍᴍᴀʀ
╰───────────────────⊷
\`『 ANIME 』\`
╭───────────────────⊷
*┋ ▸ ɢᴀʀʟ* | ᴡᴀɪғᴜ | ɴᴇᴋᴏ | ᴍᴇɢᴜᴍɪɴ | ᴍᴀɪᴅ | ᴀᴡᴏᴏ
╰───────────────────⊷
\`『 AUDIO 』\`
╭───────────────────⊷
*┋ ▸ ʙᴀss* | ᴅᴇᴇᴘ | sᴍᴏᴏᴛʜ | ғᴀᴛ | ᴛᴜᴘᴀɪ | ʙʟᴏᴡɴ
*┋ ▸ ʀᴀᴅɪᴏ* | ʀᴏʙᴏᴛ | ᴄʜɪᴘᴍᴜɴᴋ | ɴɪɢʜᴛᴄᴏʀᴇ | ᴇᴀʀʀᴀᴘᴇ
*┋ ▸ ʀᴇᴠᴇʀsᴇ* | sʟᴏᴡ | ғᴀsᴛ | ʙᴀʙʏ | ᴅᴇᴍᴏɴ | ᴛᴏᴍᴘ3 | ᴛᴏᴘᴛᴛ
╰───────────────────⊷
\`『 DOWNLOAD 』\`
╭───────────────────⊷
*┋ ▸ ɢDRIVE* | ᴄᴀᴘᴄᴜᴛ | ᴀᴘᴋ | ғʙ | ɪɢᴅʟ | ᴍᴇᴅɪᴀғɪʀᴇ
*┋ ▸ ᴅʟɴᴘᴍ* | ᴍᴇɢᴀᴅʟ | ᴛᴛᴍᴘ3 | ɪɢᴍᴘ3 | ᴛɪᴋᴛᴏᴋ | x
*┋ ▸ ʏᴛᴘᴏsᴛ* | ᴅᴏᴡɴʟᴏᴀᴅ | ᴛsᴛɪᴄᴋᴇʀ | ᴛɪᴋᴛᴏᴋsᴇᴀʀᴄʜ | sᴜʀᴀʜ
*┋ ▸ ᴛᴛs* | ɢɪᴛᴄʟᴏɴᴇ | ᴘbʟᴀʏ | ᴠɪᴅᴇᴏ | sᴏɴɢ | ᴅʀᴀᴍᴀ
╰───────────────────⊷
\`『 FUN 』\`
╭───────────────────⊷
*┋ ▸ ᴍᴜᴛʜ* | sʜɪᴘ | ᴅᴀᴅ | ᴍᴏᴍ | sᴏɴ | ᴅᴀᴜɢʜᴛᴇʀ | ᴡɪғᴇ
*┋ ▸ ʙᴏʏғʀɪᴇɴᴅ* | ɢɪʀʟғʀɪᴇɴᴅ | ᴘᴀʀᴛɴᴇʀ | ʙᴏss | ᴇᴍᴘʟᴏʏᴇᴇ
*┋ ▸ ᴋɪɴɢ* | ǫᴜᴇᴇɴ | sʟᴀᴠᴇ | ᴍᴀsᴛᴇʀ | ɢᴇɴɪᴜs | ғᴏᴏʟ | ʀɪᴄʜ
*┋ ▸ ǫᴜᴏᴛᴇ* | ᴍᴀʀɪɢᴇ* | ᴊᴏᴋᴇ* | ᴀᴜʀᴀ | ʀᴏᴀsᴛ | sʜᴀʏᴀʀɪ
*┋ ▸ ᴋɪss* | ʜᴜɢ | sʟᴀᴘ | ᴄʀʏ | ᴘᴜɴᴄʜ | ʙᴏɴᴋ | ᴘᴀᴛ | ᴅᴀɴᴄᴇ
╰───────────────────⊷
\`『 GROUP 』\`
╭───────────────────⊷
*┋ ▸ ᴅᴇʟ* | ᴍᴜᴛᴇ | ᴜɴᴍᴜᴛᴇ | ᴛᴀɢᴀʟʟ | ᴋɪᴄᴋ | ᴀᴅᴅ | ʟɪɴᴋ | ᴊᴏɪɴ
╰───────────────────⊷
\`『 MAIN 』\`
╭───────────────────⊷
*┋ ▸ ғᴇᴛᴄʜ* | ɪᴅɪɴғᴏ | ʜᴇʟᴘ | ᴘɪɴɢ | ᴍᴇɴᴜ | ᴏᴡɴᴇʀ
╰───────────────────⊷
\`『 NSFW 』\`
╭───────────────────⊷
*┋ ▸ sᴜᴄᴋʙᴏᴏʙs* | ғᴜᴄᴋ | ʙʟᴏᴡᴊᴏʙ | sᴇx | 69 | ᴀɴᴀʟ | ᴄᴜᴍ
╰───────────────────⊷
\`『 OWNER 』\`
╭───────────────────⊷
*┋ ▸ ᴠᴠ3* | ᴠᴠ | ᴠᴠ2 | ᴅʟsᴇssɪᴏɴ | ғᴏʀᴡᴀʀᴅ | ʟᴇᴀᴠᴇ | ʜɪᴅᴇᴛᴀɢ
*┋ ▸ ʙʟᴏᴄᴋ* | ᴜɴʙʟᴏᴄᴋ | ᴘᴀɪʀ | sᴛᴀᴛᴜs | ғᴜʟʟᴘᴘ
╰───────────────────⊷
\`『 SETTINGS 』\`
╭───────────────────⊷
*┋ ▸ ᴀɴᴛɪᴇᴅɪᴛ* | ᴀᴜᴛᴏʀᴇᴀᴅ | ᴀɴᴛɪʟɪɴᴋ | ᴀɴᴛɪᴅᴇʟᴇᴛᴇ | ᴀᴜᴛᴏʀᴇᴀᴄᴛ
*┋ ▸ sᴜᴅᴏ* | ʙᴀɴ | ᴜɴʙᴀɴ | ᴍᴏᴅᴇ | ᴘʀᴇғɪx | sᴇᴛᴛɪɴɢs
╰───────────────────⊷
\`『 TOOLS 』\`
╭───────────────────⊷
*┋ ▸ sᴛɪᴄᴋᴇʀ* | ᴀᴛᴛᴘ | ʀᴇᴍᴏᴠᴇʙɢ | ʀᴇᴍɪɴɪ | ᴜɴʙʟᴜʀ | ᴄᴏʟᴏʀɪᴢᴇ
*┋ ▸ ғᴏɴᴛ* [1-105] | ᴜᴘsᴄᴀʟᴇ [1-16] | ᴇɴʜᴀɴᴄᴇ [1-16]
╰───────────────────⊷
\`『 UTILITY 』\`
╭───────────────────⊷
*┋ ▸ ᴀʟɪᴠᴇ* | ᴜᴘᴛɪᴍᴇ | ᴄᴏɴᴠᴇʀᴛ | sᴛʀᴜᴄᴛᴜʀᴇ | ɪᴅ | ᴜʀʟ
╰───────────────────⊷

> *© ᴘᴏᴡᴇʀᴇᴅ ʙʏ ꜱɪɢᴍᴀ ᴍᴅ*`;

      return reply(complexMenu);
    }

    if (command === "ping") return reply(`⚡ *Pong:* Active`);
    if (command === "idcheck") return reply(`🤖 *Bot ID:* ${conn.user.id}\n📤 *Sender:* ${senderNum}`);
    if (command === "antidelete") return toggleAntidelete({ conn, m: msg, args, reply, jid: chatId });

    if (command === "autoreact") {
      if (!isOwner) return reply("🚫 *Owner Command Only!*");
      global.autoreact = (args[0] === "on");
      return reply(global.autoreact ? "✨ *Auto-React Enabled Globally!*" : "🚫 *Auto-React Disabled Globally!*");
    }

    if (command === "antiedit") {
      if (!isOwner) return reply("🚫 *Owner Command Only!*");
      global.antiedit = (args[0] === "on");
      return reply(global.antiedit ? "🛡️ *Anti-Edit Shield Activated!*" : "🔓 *Anti-Edit Shield Deactivated!*");
    }

    // 2️⃣ DYNAMIC ROUTING FROM EXTERNAL PLUGINS / INDIVIDUAL COMMAND FILES
    if (menuData[command]) return reply(menuData[command]);

    if (core && core[command] && typeof core[command] === "function") {
      return await core[command]({ conn, m: msg, args, command, jid: chatId, isGroup, sender: senderNum, reply });
    }

    // Checking if file command exists (e.g., download/tiktok.js or tools/sticker.js etc.)
    const rootFilePath = path.join(__dirname, "..", `${command}.js`);
    if (fs.existsSync(rootFilePath)) {
      const commandFile = require(rootFilePath);
      const execute = commandFile.run || commandFile;
      if (typeof execute === "function") {
        return await execute({ conn, m: msg, args, command, jid: chatId, isGroup, sender: senderNum, reply });
      }
    }

    return reply("*ᴜɴᴋɴᴏᴡɴ ᴄᴏᴍᴍᴀɴᴅ! ᴛʀʏ `.ᴍᴇɴᴜ` 𓄀*");

  } catch (err) {
    console.error("⚠️ Execution Error:", err);
    return reply("⚠️ Error executing command.");
  }
}

module.exports = { handleCommand };
      
