/**
 * Mock Email Service
 * Simulates sending emails by logging to console
 * In production, replace with actual email service (Nodemailer, SendGrid, etc.)
 */

const sendRegistrationConfirmation = async (userEmail, userName, eventDetails) => {
  try {
    // Simulate async email sending
    await new Promise(resolve => setTimeout(resolve, 100));

    // Log email details to console (mock)
    console.log('\n========== EMAIL SENT ==========');
    console.log(`To: ${userEmail}`);
    console.log(`Subject: Registration Confirmation - ${eventDetails.title}`);
    console.log('\nEmail Body:');
    console.log(`Dear ${userName},\n`);
    console.log(`You have successfully registered for the event: "${eventDetails.title}"\n`);
    console.log('Event Details:');
    console.log(`- Date: ${eventDetails.date}`);
    console.log(`- Time: ${eventDetails.time}`);
    console.log(`- Description: ${eventDetails.description}`);
    if (eventDetails.location) {
      console.log(`- Location: ${eventDetails.location}`);
    }
    console.log('\nWe look forward to seeing you at the event!');
    console.log('\nBest regards,');
    console.log('Virtual Event Management Team');
    console.log('================================\n');

    return { success: true, message: 'Email sent successfully' };
  } catch (error) {
    console.error('Error sending email:', error.message);
    // Don't throw error - email failure shouldn't break registration
    return { success: false, message: error.message };
  }
};

module.exports = {
  sendRegistrationConfirmation,
};
