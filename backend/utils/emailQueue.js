const { sendStudentCredentials } = require('./emailTemplates');
const { sendEmail } = require('./emailService');

class EmailQueue {
  constructor() {
    this.queue = [];
    this.isProcessing = false;
  }

  // Add email to queue
  addToQueue(emailData) {
    this.queue.push({
      ...emailData,
      addedAt: new Date()
    });
    this.processQueue();
  }

  // Process the queue safely
  async processQueue() {
    if (this.isProcessing || this.queue.length === 0) return;
    this.isProcessing = true;

    while (this.queue.length > 0) {
      const emailData = this.queue.shift();
      try {
        await sendStudentCredentials(
          emailData.to,
          emailData.studentName,
          emailData.email,
          emailData.password
        );
      } catch (error) {
        console.warn(`[EmailQueue] Delivery note for ${emailData.to}:`, error.message);
      }
    }

    this.isProcessing = false;
  }
}

const emailQueue = new EmailQueue();
module.exports = emailQueue;
