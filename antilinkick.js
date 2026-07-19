// 📂 File: antilinkick.js
// 🛡️ Automatic Group Link Protection Engine — SHABAAN MD-BOT

/**
 * Automatically evaluates messages for forbidden link invitations and removes offenders
 * @param {Object} param0 - Connection socket and message payload
 */
async function checkAntilinkKick({ conn, m }) {
  try {
    const jid = m.key.remoteJid;
    const text = m.message?.conversation || m.message?.extendedTextMessage?.text || "";
    
    if (!jid.endsWith("@g.us")) return; // Only process inside group chats

    // Regex check for group invitations and external social media hyperlinks
    const hasForbiddenLink = /(chat\.whatsapp\.com|t\.me|discord\.gg|wa\.me|bit\.ly|youtu\.be|https?:\/\/)/i.test(text);
    
    if (hasForbiddenLink && !m.key.fromMe) {
      const sender = m.key.participant || m.participant || m.key.remoteJid;
      
      // 1. Fetch group metadata to verify authorization hierarchy
      const metadata = await conn.groupMetadata(jid);
      const botId = conn.user.id.split(":")[0] + "@s.whatsapp.net";
      
      const groupAdmins = metadata.participants
        .filter(p => p.admin === "admin" || p.admin === "superadmin")
        .map(p => p.id);
        
      const isBotAdmin = groupAdmins.includes(botId);
      const isSenderAdmin = groupAdmins.includes(sender);

      // Bypass enforcement if the sender is an admin
      if (isSenderAdmin) return;

      // Warn if the action cannot execute due to missing bot permissions
      if (!isBotAdmin) {
        console.log(`⚠️ Link detected in ${metadata.subject}, but bot is not an admin.`);
        return;
      }

      // 2. Erase the violating invite link message entirely
      await conn.sendMessage(jid, { 
        delete: m.key 
      });

      // 3. Issue a prominent warning alert inside the chat window
      const alertMessage = `〔 ⚠️ *ＡＮＴＩ－ＬＩＮＫ  ＤＥＴＥＣＴＥＤ* ⚠️ 〕\n\n👤 *User:* @${sender.split("@")[0]}\n🚫 *Action:* Unauthorized external linking is strictly banned.\n\n⚡ _Removing malicious participant from the group..._`;
      
      await conn.sendMessage(jid, { 
        text: alertMessage, 
        mentions: [sender] 
      });

      // 4. Evict the user out of the conversation immediately
      await conn.groupParticipantsUpdate(jid, [sender], "remove");
    }
  } catch (err) {
    console.error("❌ AntiLinkKick Engine Runtime Warning:", err.message || err);
  }
}

module.exports = {
  checkAntilinkKick
};
    
