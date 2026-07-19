// 📂 File: antibug.js
// 🛡️ Advanced Crash Protection & Shield Engine — SHABAAN MD-BOT

/**
 * Intercepts text strings and incoming payloads to block chat-freezing exploits
 * @param {Object} param0 - Connection socket and message payload
 * @returns {Boolean} - Returns true if a bug was detected and handled, false otherwise
 */
async function antibugHandler({ conn, m }) {
  try {
    const jid = m.key.remoteJid;
    if (!jid) return false;

    // Extract text content safely from different message variations
    const text = m.message?.conversation || 
                 m.message?.extendedTextMessage?.text || 
                 m.message?.imageMessage?.caption || 
                 m.message?.videoMessage?.caption || "";

    // 1. Check for extreme string length (Common text-bomb crash method)
    // If a single message contains more than 40,000 characters, flag it immediately
    const isOverSized = text.length > 40000;

    // 2. Check for invisible structural bugs (Massive nested character sets / Zalgo text)
    const containsCrashPatterns = /[\u200B-\u200D\uFEFF]/g.test(text) && text.length > 10000;

    if (isOverSized || containsCrashPatterns) {
      const sender = m.key.participant || m.participant || jid;

      // Log the intercept silently in your panel logs
      console.log(`🛡️ [SHIELD ACTIVE] Intercepted a crash payload from ${sender} in chat ${jid}`);

      // Delete the crash message instantly before the phone UI renders it and freezes
      await conn.sendMessage(jid, { 
        delete: m.key 
      });

      // If it's a group, issue an alert notification
      if (jid.endsWith("@g.us")) {
        const warningNotice = `〔 🛡️ *ＳＨＩＥＬＤ  ＡＣＴＩＶＥ* 🛡️ 〕\n\n⚠️ *Alert:* Malicious character payload detected and neutralized.\n👤 *Sender:* @${sender.split("@")[0]}\n⚙️ *Status:* Deleted automatically to safeguard system stability.`;
        
        await conn.sendMessage(jid, {
          text: warningNotice,
          mentions: [sender]
        });
      }
      return true; // Bug detected and neutralized
    }
  } catch (err) {
    console.error("❌ AntiBug Shield Runtime Warning:", err.message || err);
  }
  return false;
}

module.exports = {
  antibugHandler
};

