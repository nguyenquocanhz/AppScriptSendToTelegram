function sendGmailToTelegram() {
  var botToken = "YOUR_BOT_TOKEN"; // Điền lại token
  var chatId = "YOUR_CHAT_ID";     // Điền lại chat ID
  
  var query = 'is:unread in:inbox newer_than:10m'; 
  var threads = GmailApp.search(query, 0, 5);
  
  if (threads.length > 0) {
    for (var i = 0; i < threads.length; i++) {
      var messages = threads[i].getMessages();
      var lastMessage = messages[messages.length - 1];
      
      // Lấy dữ liệu raw
      var subjectRaw = lastMessage.getSubject();
      var senderRaw = lastMessage.getFrom();
      var bodyRaw = lastMessage.getPlainBody().substring(0, 200) + "...";
      
      // FIX: Escape các ký tự HTML để tránh lỗi 400
      var subject = escapeHtml(subjectRaw);
      var sender = escapeHtml(senderRaw);
      var body = escapeHtml(bodyRaw);
      
      // Dùng thẻ HTML <b> thay vì *markdown*
      var text = `📧 <b>New Email</b>\n\n<b>From:</b> ${sender}\n<b>Subject:</b> ${subject}\n<b>Preview:</b> ${body}`;
      
      sendTelegramMessage(botToken, chatId, text);
    }
  }
}

function sendTelegramMessage(token, chat_id, text) {
  var url = "https://api.telegram.org/bot" + token + "/sendMessage";
  var payload = {
    "chat_id": chat_id,
    "text": text,
    "parse_mode": "HTML" // Đổi sang HTML
  };
  
  var options = {
    "method": "post",
    "contentType": "application/json",
    "payload": JSON.stringify(payload),
    "muteHttpExceptions": true // Để debug lỗi nếu có
  };
  
  var response = UrlFetchApp.fetch(url, options);
  Logger.log(response.getContentText()); // Xem log nếu cần
}

// Hàm phụ trợ để làm sạch text
function escapeHtml(text) {
  if (!text) return "";
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
} 
