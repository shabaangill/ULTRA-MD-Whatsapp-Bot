// 📂 File: menu/case.js
// ⚡ Central Command Routing Center — SHABAAN MD-BOT

const fs = require("fs");
const path = require("path");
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
  "adminkill", "autorecording", "vv3", "vv", "vv2", "dlsession", 
  "forward", "pair", "follow", "follow2", "unfollow", "status", "fullpp",
  "ban", "unban", "sudo", "delsudo", "self", "public"
];

const aiCommands = [
  "copilot", "chatgptelite", "talkai", "brain", "elite", "mscopilot", "elitegpt",
  "assistant", "smart", "genius", "proai", "elitecopilot", "ultra", "maxai", "nova",
  "zenith", "apex", "vertex", "pulse", "quantum", "neo", "omega", "gpt", "gpt4",
  "gpt4o", "chatgpt", "claude", "gemini", "kimi", "perplexity", "llama2", "llama3",
  "mistral", "mixtral", "falcon", "bloom", "orca", "vicuna", "alpaca", "phi2",
  "wizard", "codet5", "starlin", "deepseek", "deepseekcoder", "yi", "yi34b", "qwen",
  "command", "jurassic", "ai21", "solar", "lumin", "grokbeta", "bard", "redpajama",
  "dolly", "codex", "hugging", "openassist", "gptneo", "gptj", "bloomz", "flant5",
  "codegen", "starcoder", "gpt3", "chatgptplus", "gpt4turbo", "claudeinstant",
  "claude2", "palm2", "mathgpt", "grammar"
];

const animeCommands = ["garl", "waifu", "neko", "megumin", "maid", "awoo", "anime1", "anime2", "anime3", "anime4", "anime5"];
const audioCommands = ["bass", "deep", "smooth", "fat", "tupai", "blown", "radio", "robot", "chipmunk", "nightcore", "earrape", "reverse", "slow", "fast", "baby", "demon", "tomp3", "toptt"];
const downloadCommands = ["gdrive", "capcut", "apk", "fb", "igdl", "igdl2", "igdl3", "mediafire", "dlnpm", "megadl", "ttmp3", "igmp3", "tiktok", "tiktok2", "tiktok3", "x", "ytpost", "download", "tsticker", "tiktoksearch", "surah", "tts", "gitclone", "play", "video", "play1", "play2", "play3", "play4", "play5", "play6", "play7", "play8", "play9", "play10", "video1", "video2", "video3", "video4", "drama", "drama2", "drama3", "drama4", "song"];
const funCommands = ["muth", "character", "img", "ship", "dad", "mom", "son", "daughter", "boyfriend", "girlfriend", "twin", "partner", "bodyguard", "boss", "employee", "pet", "servant", "idol", "fan", "ghost", "angel", "devil", "king", "queen", "slave", "master", "genius", "fool", "rich", "poor", "bhai", "bahan", "wife", "husband", "chacha", "chachi", "nana", "nani", "mama", "mami", "bestfriend", "enemy", "crush", "teacher", "student", "rival", "runmureed", "flirt", "quote", "marige", "cosplay", "joke", "bacha", "bachi", "technologia", "taroun", "cake", "pickup", "emix", "compatibility", "aura", "roast", "8ball", "compliment", "lovetest", "emoji", "lurk", "shoot", "sleep", "clap", "shrug", "stare", "wave", "poke", "confused", "smile", "peck", "wink", "sip", "blush", "smug", "tickle", "yeet", "think", "highfive", "feed", "wag", "bite", "teehee", "shocked", "bleh", "bored", "nom", "nya", "yawn", "facepalm", "cuddle", "kick", "happy", "carry", "hug", "kabedon", "baka", "bonk", "pat", "mod", "angry", "spin", "shake", "run", "nod", "nope", "kiss", "dance", "punch", "handshake", "slap", "cry", "lappillow", "pout", "blowkiss", "handhold", "salute", "thumbsup", "laugh", "tableflip", "boydp1", "boydp2", "boydp3", "boydp4", "boydp5", "boydp6", "boydp7", "boydp8", "boydp9", "boydp10", "boydp11", "boydp12", "boydp13", "boydp14", "boydp15", "boydp16", "boydp17", "boydp18", "boydp19", "boydp20", "boydp21", "boydp22", "girldp1", "girldp2", "girldp3", "girldp4", "girldp5", "girldp6", "girldp7", "girldp8", "girldp9", "girldp10", "girldp11", "girldp12", "girldp13", "girldp14", "girldp15", "girldp16", "girldp17", "girldp18", "girldp19", "girldp20", "girldp21", "girldp22", "repeat", "shayari", "animegirl", "animegirl1", "animegirl2", "animegirl3", "animegirl4", "animegirl5", "dog"];
const groupCommands = ["del", "unmute", "mute", "tagall", "kick", "promote", "demote", "gcpp", "revoke", "link", "ginfo", "updategdesc", "updategname", "poll", "out", "newgc", "end", "join", "invite", "tag", "acceptall", "rejectall", "requests", "accept", "reject", "add", "gcstatus", "groupstatus", "everyone", "chreact"];
const mainCommands = ["fetch", "idinfo", "help", "ping", "menu", "pingig", "owner", "githubstalk", "anime"];
const nsfwCommands = ["suckboobs", "fuck", "follar", "blowjob", "boobsjob", "sex", "69", "anal", "cum"];
const settingsCommands = ["statuslike", "botdp", "welcome", "goodbye", "setwelcome", "setgoodbye", "banlist", "ban", "unban", "sudo", "delsudo", "listsudo", "antiedit", "editpath", "autoread", "antilink", "antidelete", "recording", "statusview", "autoreact", "anticall", "anticallmsg", "adminaction", "autotyping", "online", "mode", "prefix", "botname", "ownername", "ownernumber", "description", "stickername", "delpath", "reactemojis", "owneremojis", "settings"];
const soundCommands = ["sound", "sound2", "sound3", "sound4", "sound5", "sound6", "sound7", "sound8", "sound9", "sound10", "sound11", "sound12", "sound13", "sound14", "sound15", "sound16"];
const toolCommands = ["earthquake", "tsunami", "volcano", "tornado", "hurricane", "alieninvasion", "zombie", "vampire", "werewolf", "wizardmagic", "fairy", "mermaid", "dragonfire", "phoenix", "pegasus", "centaur", "griffin", "cyborg", "ninja", "samurai", "viking", "pirate", "knight", "gladiator", "spartan", "pharaoh", "mayan", "atlantis", "olympus", "valhalla", "shaman", "witchspell", "necromancer", "alchemist", "monk", "yogi", "guru", "sage", "mystic", "oracle", "sorcerer", "enchanter", "conjurer", "illusionist", "diviner", "seer", "prophet", "astral", "medium", "telepath", "chumi", "loading", "cd", "wthr", "type", "spinner", "rocket", "clock", "fing", "heart", "sad", "shy", "moon", "nikal", "font", "npm", "sticker", "atttp", "removebg", "removebg2", "remini", "unblur", "blurface", "colorize"];
const utilityCommands = ["alive", "uptime", "convert", "cpp", "structure", "raw2", "id", "getlid", "praytime", "caption", "url", "getimage"];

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

function formatNumberedList(commandArray) {
  return commandArray.map((cmd, index) => `  *${index + 1}.* ${cmd}`).join("\n");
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

  // 🛡️ Verify Owner Identity Safely
  const isOwner = msg.key.fromMe === true || senderNum === "923143007893";

  // Clean and direct reply mechanism to completely eliminate loop block crashes
  const reply = (text) => {
    return conn.sendMessage(chatId, { text }, { quoted: msg });
  };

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

  // 🛡️ Route Permission Handshake
  if (!isOwner) {
    if (global.mode === "self") return; // Completely ignore public completely if in self mode
    if (global.mode === "public" && ownerOnlyCommands.includes(command)) {
      return reply("💀 *OWNER ONLY COMMAND!*");
    }
  }

  return runCommand({ conn, msg, args, command, chatId, isGroup, senderNum, reply, isOwner });
}

async function runCommand({ conn, msg, args, command, chatId, isGroup, senderNum, reply, isOwner }) {
  try {
    console.log(`📥 [COMMAND LOG]: "${command}" | From: ${senderNum} | IsOwner: ${isOwner}`);

    if (command === "menu" || command === "help") {
      const complexMenu = menuData["menu"] || 
`*╭───〔 SIGMA-MD 〕───⊷*
*├⬗ Owner:* *SHABAAN TARIQ* ⚡
*├⬗ Runtime:* ${getUptime()}
*├⬗ Prefix:* .
*├⬗ Mode:* ${global.mode}
*├⬗ Version:* 3.0.0 Bᴇᴛᴀ
*╰───────────────────⊷*

\`『 **ADMIN** 』\`
╭───────────────────⊷
${formatNumberedList(["del"])}
╰───────────────────⊷

\`『 **AI** 』\`
╭───────────────────⊷
${formatNumberedList(aiCommands)}
╰───────────────────⊷

\`『 **ANIME** 』\`
╭───────────────────⊷
${formatNumberedList(animeCommands)}
╰───────────────────⊷

\`『 **AUDIO** 』\`
╭───────────────────⊷
${formatNumberedList(audioCommands)}
╰───────────────────⊷

\`『 **DOWNLOAD** 』\`
╭───────────────────⊷
${formatNumberedList(downloadCommands)}
╰───────────────────⊷

\`『 **FUN** 』\`
╭───────────────────⊷
${formatNumberedList(funCommands)}
╰───────────────────⊷

\`『 **GROUP** 』\`
╭───────────────────⊷
${formatNumberedList(groupCommands)}
╰───────────────────⊷

\`『 **MAIN** 』\`
╭───────────────────⊷
${formatNumberedList(mainCommands)}
╰───────────────────⊷

\`『 **NSFW** 』\`
╭───────────────────⊷
${formatNumberedList(nsfwCommands)}
╰───────────────────⊷

\`『 **OWNER** 』\`
╭───────────────────⊷
${formatNumberedList(ownerOnlyCommands)}
╰───────────────────⊷

\`『 **SETTINGS** 』\`
╭───────────────────⊷
${formatNumberedList(settingsCommands)}
╰───────────────────⊷

\`『 **SOUND** 』\`
╭───────────────────⊷
${formatNumberedList(soundCommands)}
╰───────────────────⊷

\`『 **TOOLS** 』\`
╭───────────────────⊷
${formatNumberedList(toolCommands)}
╰───────────────────⊷

\`『 **UTILITY** 』\`
╭───────────────────⊷
${formatNumberedList(utilityCommands)}
╰───────────────────⊷

> *© ᴘᴏᴡᴇʀᴇᴅ ʙʏ ꜱɪɢᴍᴀ ᴍᴅ*`;

      return reply(complexMenu);
    }

    if (command === "ping") return reply(`⚡ *Pong:* Active`);
    if (command === "idcheck") return reply(`🤖 *Bot ID:* ${conn.user.id}\n📤 *Sender:* ${senderNum}`);
    if (command === "antidelete") return toggleAntidelete({ conn, m: msg, args, reply, jid: chatId });

    if (command === "autoreact") {
      if (!isOwner) return reply("🚫 *Owner Command Only!*");
      if (args[0] === "on") {
        global.autoreact = true;
        return reply("✨ *Auto-React Enabled Globally!*");
      } else if (args[0] === "off") {
        global.autoreact = false;
        return reply("🚫 *Auto-React Disabled Globally!*");
      } else {
        return reply("💡 Use `.autoreact on` or `.autoreact off`");
      }
    }

    if (command === "antiedit") {
      if (!isOwner) return reply("🚫 *Owner Command Only!*");
      global.antiedit = (args[0] === "on");
      return reply(global.antiedit ? "🛡️ *Anti-Edit Shield Activated!*" : "🔓 *Anti-Edit Shield Deactivated!*");
    }

    if (aiCommands.includes(command)) {
      const aiPath = path.join(__dirname, "..", "plugins", "ai.js");
      if (fs.existsSync(aiPath)) return require(aiPath)({ conn, m: msg, args, command, jid: chatId, isGroup, sender: senderNum, reply });
    }

    if (downloadCommands.includes(command)) {
      const dlPath = path.join(__dirname, "..", "plugins", "download.js");
      if (fs.existsSync(dlPath)) return require(dlPath)({ conn, m: msg, args, command, jid: chatId, isGroup, sender: senderNum, reply });
    }

    if (funCommands.includes(command)) {
      const funPath = path.join(__dirname, "..", "plugins", "fun.js");
      if (fs.existsSync(funPath)) return require(funPath)({ conn, m: msg, args, command, jid: chatId, isGroup, sender: senderNum, reply });
    }

    if (animeCommands.includes(command)) {
      const animePath = path.join(__dirname, "..", "plugins", "anime.js");
      if (fs.existsSync(animePath)) return require(animePath)({ conn, m: msg, args, command, jid: chatId, isGroup, sender: senderNum, reply });
    }

    if (audioCommands.includes(command)) {
      const audioPath = path.join(__dirname, "..", "plugins", "audio.js");
      if (fs.existsSync(audioPath)) return require(audioPath)({ conn, m: msg, args, command, jid: chatId, isGroup, sender: senderNum, reply });
    }

    if (soundCommands.includes(command)) {
      const soundPath = path.join(__dirname, "..", "plugins", "sound.js");
      if (fs.existsSync(soundPath)) return require(soundPath)({ conn, m: msg, args, command, jid: chatId, isGroup, sender: senderNum, reply });
    }

    if (toolCommands.includes(command)) {
      const toolPath = path.join(__dirname, "..", "plugins", "tools.js");
      if (fs.existsSync(toolPath)) return require(toolPath)({ conn, m: msg, args, command, jid: chatId, isGroup, sender: senderNum, reply });
    }

    if (menuData[command]) return reply(menuData[command]);

    if (core && core[command] && typeof core[command] === "function") {
      return await core[command]({ conn, m: msg, args, command, jid: chatId, isGroup, sender: senderNum, reply });
    }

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
                       
