// 📂 File: index.js
// 🧠 Main Core Execution Brain — SHABAAN MD-BOT

const fs = require("fs");
const path = require("path");
const readline = require("readline");
const P = require("pino");
const { 
  default: makeWASocket, 
  useMultiFileAuthState, 
  fetchLatestBaileysVersion, 
  DisconnectReason 
} = require("@whiskeysockets/baileys");

const { handleCommand } = require("./menu/case");
const { loadSettings } = require("./settings");
const { storeMessage, handleMessageRevocation } = require("./antidelete");
const AntiLinkKick = require("./antilinkick.js");
const { antibugHandler } = require("./antibug.js"); 

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const question = (text) => new Promise((resolve) => rl.question(text, resolve));

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("auth_info");
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({ version, auth: state, logger: P({ level: "fatal" }) });

  const settings = typeof loadSettings === 'function' ? loadSettings() : {};
  let ownerRaw = settings.ownerNumber?.[0] || "923143007893";
  const ownerJid = ownerRaw.includes("@s.whatsapp.net") ? ownerRaw : ownerRaw + "@s.whatsapp.net";

  global.sock = sock;
  global.settings = settings;
  global.signature = settings.signature || "> 👑 𝗦𝗛𝗔𝗕𝗔𝗔𝗡 𝗕𝗢𝗧 ❦ ✓";
  global.owner = ownerJid;
  global.ownerNumber = ownerRaw;

  // ✅ System Flags Initialization
  global.mode = global.mode || "public"; 
  global.antilink = {};
  global.antilinkick = {};
  global.antibug = false;
  global.autogreet = {};
  global.autotyping = false;
  global.autoreact = false;  
  global.antiedit = false;   
  global.autostatus = false;

  console.log("✅ BOT OWNER JID:", global.owner);

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === "open") {  
      console.log("✅ [BOT ONLINE] Connected to WhatsApp Successfully!");  
      rl.close();  
    }  

    if (connection === "close") {  
      const shouldReconnect = (lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut);  
      console.log("❌ Disconnected. Reconnecting:", shouldReconnect);  
      if (shouldReconnect) startBot();  
    }
  });

  // ✅ Anti-Edit Message Modification Listener
  sock.ev.on("messages.update", async (chatUpdate) => {
    for (const update of chatUpdate) {
      if (global.antiedit && update.update.message) {
        try {
          const chatId = update.key.remoteJid;
          if (chatId === "status@broadcast") continue;

          const sender = update.key.participant || update.key.remoteJid;
          const cleanSender = sender.replace(/\D/g, "");
          const newText = update.update.message.editedMessage?.message?.protocolMessage?.editedMessage?.conversation || 
                          update.update.message.extendedTextMessage?.text || "";

          if (!newText) continue;

          const logReport = `✏️ *[MESSAGE EDITED DETECTION]*\n\n👤 *User:* @${cleanSender}\n💬 *Updated Content:* ${newText}\n\n> 🛡️ _Secured by Shabaan Bot_`;
          await sock.sendMessage(chatId, { text: logReport, mentions: [sender] }, { quoted: update });
        } catch (err) {
          console.error("❌ AntiEdit Handler Error:", err.message);
        }
      }
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0];
    if (!msg || !msg.message) return;
    
    const jid = msg.key.remoteJid;
    const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text || "";

    // ✅ AntiDelete Check (Processes BEFORE any early cancellation)
    let fileToggles = {};
    const toggleFile = path.join(__dirname, "antidelete.json");
    if (fs.existsSync(toggleFile)) {
      try {
        fileToggles = JSON.parse(fs.readFileSync(toggleFile));
      } catch (e) {
        fileToggles = {};
      }
    }

    const isAntiDeleteOn = (fileToggles[jid] === true) || (settings.ANTIDELETE === true);

    if (isAntiDeleteOn) {  
      try {  
        storeMessage(msg);  
        if (msg.message?.protocolMessage?.type === 0 || msg.message?.protocolMessage?.type === 'REVOKE') {  
          await handleMessageRevocation(sock, msg);  
          return; // Stop execution on active revocation processing
        }  
      } catch (err) {  
        console.error("❌ AntiDelete Error:", err.message);  
      }  
    }  

    // Skip processing out status updates
    if (jid === "status@broadcast") {
      // ✅ AutoStatus View
      if (global.autostatus) {  
        try {  
          await sock.readMessages([{  
            remoteJid: jid,  
            id: msg.key.id,  
            participant: msg.key.participant || msg.participant  
          }]);  
          console.log(`👁️ Status Seen: ${msg.key.participant || "Unknown"}`);  
      } catch (err) {  
          console.error("❌ AutoStatus View Error:", err.message);  
        }  
      }
      return;  
    }

    // ✅ AutoTyping
    if (global.autotyping) {  
      try {  
        await sock.sendPresenceUpdate('composing', jid);  
      } catch (err) {}  
    }  

    // ✅ AutoReact (Works universally for incoming public/private messages)
    if (global.autoreact && !msg.key.fromMe) {
      try {
        const hearts = ["❤️","☣️","🧡","💛","💚","💙","💜","🖤","🤍","🤎","💕","💞","💓","💗","💖","💘","💝","🇵🇰","♥️"];
        const randomHeart = hearts[Math.floor(Math.random() * hearts.length)];
        await sock.sendMessage(jid, { react: { text: randomHeart, key: msg.key } });
      } catch (err) {
        console.error("❌ AutoReact Universal Loop Error:", err.message);
      }
    }  

    // ✅ Antilink Group Enforcement
    if (
      jid.endsWith("@g.us") &&
      global.antilink[jid] === true &&
      /(chat\.whatsapp\.com|t\.me|discord\.gg|wa\.me|bit\.ly|youtu\.be|https?:\/\/)/i.test(text) &&
      !msg.key.fromMe
    ) {
      try {
        await sock.sendMessage(jid, { delete: msg.key });
      } catch (err) {}
    }

    // ✅ AntilinkKick Enforcer Gateway
    if (
      jid.endsWith("@g.us") &&
      global.antilinkick[jid] === true &&
      /(chat\.whatsapp\.com|t\.me|discord\.gg|wa\.me|bit\.ly|youtu\.be|https?:\/\/)/i.test(text) &&
      !msg.key.fromMe
    ) {
      try {
        await AntiLinkKick.checkAntilinkKick({ conn: sock, m: msg });
      } catch (err) {
        console.error("❌ AntilinkKick Error:", err.message || err);
      }
    }

    // ✅ AntiBug Crash Shield Protection
    if (global.antibug === true && !msg.key.fromMe) {
      try {
        const isBug = await antibugHandler({ conn: sock, m: msg }); 
        if (isBug) return;
      } catch (err) {
        console.error("❌ AntiBug Error:", err.message || err);
      }
    }

    // ✅ Central Command Handover Router Execution
    try {  
      await handleCommand(sock, msg);  
    } catch (err) {  
      console.error("❌ Command Router Error:", err.message || err);  
    }
  });

  // ✅ AutoGreet Group Handlers
  sock.ev.on("group-participants.update", async (update) => {
    const { id, participants, action } = update;
    if (!global.autogreet?.[id] && !settings.greetings) return;

    try {
      const metadata = await sock.groupMetadata(id);
      const memberCount = metadata.participants.length;
      const groupName = metadata.subject || "Unnamed Group";

      for (const user of participants) {
        const tag = `@${user.split("@")[0]}`;
        let message = "";

        if (action === "add") {
          message = `┏━━━✨༺ 𓆩🤖𓆪 ༻✨━━━┓\n   💠 *WELCOME TO GROUP* 💠\n┗━━━✨༺ 𓆩🤖𓆪 ༻✨━━━┛\n\n👋 Hey ${tag}, Welcome to\n『 ${groupName} 』\n\n👾 *SHABAAN BOT welcomes you with power* ⚡`;
        } else if (action === "remove") {
          message = `┏━━━💔༺ 𓆩☠️𓆪 ༻💔━━━┓\n   ❌ *GOODBYE MEMBER* ❌\n┗━━━💔༺ 𓆩☠️𓆪 ༻💔━━━┛\n\n💔 ${tag} has left the group...\n⚡ Now ${memberCount} members remain in ${groupName}`;
        }

        if (message) {
          await sock.sendMessage(id, { text: message, mentions: [user] });
        }
      }
    } catch (err) {
      console.error("❌ AutoGreet Error:", err.message);
    }
  });

  // ✅ Pairing code Handler Setup
  if (!state.creds?.registered) {
    let inputNumber = global.ownerNumber;
    
    if (process.stdin.isTTY) {
      const ask = await question("📱 Enter your WhatsApp number (with country code): ");
      if (ask.trim()) inputNumber = ask.trim().replace(/[^0-9]/g, "");
    } else {
      console.log(`ℹ️ Requesting dynamic pairing code for target number: ${inputNumber}`);
    }

    setTimeout(async () => {  
      try {
        const code = await sock.requestPairingCode(inputNumber);
        if (code) {  
          console.log("\n====================================");
          console.log("🚀 [RAILWAY PAIRING CODE FOUND] 🚀");
          console.log(`🔗 CODE: ${code}`);
          console.log("====================================");
          console.log("Go to WhatsApp → Linked Devices → Link with phone number.\n");  
        } else {  
          console.log("❌ Pairing code could not be resolved.");  
        }  
      } catch (e) {
        console.error("❌ Pairing Code loop fault:", e.message);
      }
    }, 3000);
  }
}

startBot();
          
