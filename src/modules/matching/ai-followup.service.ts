import { UserProfile } from '../db/db.service';
import { config } from '../../config/env';

export interface FollowUpOptions {
  sender: UserProfile;
  recipient: UserProfile;
  notes?: string;
  tone?: 'professional' | 'casual' | 'investor_pitch';
  eventName?: string;
}

export interface GeneratedEmailDraft {
  subject: string;
  body: string;
  suggestedActionItems: string[];
}

export async function generateAIFollowUp(opts: FollowUpOptions): Promise<GeneratedEmailDraft> {
  const { sender, recipient, notes = '', tone = 'professional', eventName = 'the Summit' } = opts;

  // If Gemini or OpenAI API keys exist, we can invoke LLM via fetch/SDK
  if (config.geminiApiKey) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${config.geminiApiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are an expert executive networking assistant. Write a short, highly compelling, personalized follow-up email from ${sender.name} (${sender.role} at ${sender.company}) to ${recipient.name} (${recipient.role} at ${recipient.company}) after meeting at ${eventName}.

Sender Needs: ${sender.looking_for.join(', ')}
Sender Offers: ${sender.offering.join(', ')}
Recipient Needs: ${recipient.looking_for.join(', ')}
Recipient Offers: ${recipient.offering.join(', ')}
Meeting Notes / Context: "${notes}"
Tone: ${tone}

Return JSON strictly with fields "subject" (string) and "body" (string) and "suggestedActionItems" (array of strings).`
            }]
          }]
        })
      });
      const data: any = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (rawText) {
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          return {
            subject: parsed.subject || `Great connecting at ${eventName}, ${recipient.name.split(' ')[0]}!`,
            body: parsed.body || '',
            suggestedActionItems: parsed.suggestedActionItems || [`Follow up with ${recipient.name} next week.`]
          };
        }
      }
    } catch (e) {
      console.warn('[AIFollowUp] Gemini API call error, using smart local template generator:', e);
    }
  }

  // High-Quality Fallback AI Template Engine
  const recipientFirstName = recipient.name.split(' ')[0];
  const senderFirstName = sender.name.split(' ')[0];

  let subject = `Great connecting at ${eventName}, ${recipientFirstName}!`;
  let greeting = `Hi ${recipientFirstName},`;
  let opening = `It was fantastic meeting you at ${eventName} today and learning more about your work at ${recipient.company}.`;

  if (tone === 'investor_pitch') {
    subject = `Follow-up & Deck: ${sender.company} x ${recipient.company} (${eventName})`;
    opening = `Thank you for taking a few minutes to chat at ${eventName}. I really enjoyed sharing what we're building at ${sender.company}.`;
  } else if (tone === 'casual') {
    subject = `Great chatting at ${eventName}! 🚀`;
    greeting = `Hey ${recipientFirstName},`;
    opening = `Loved catching up with you at ${eventName}! Super glad we got connected.`;
  }

  let notesSection = '';
  if (notes.trim()) {
    notesSection = `\n\nTo follow up on our conversation:\n"${notes.trim()}"\n`;
  } else {
    notesSection = `\n\nI loved hearing about ${recipient.bio || recipient.role}. Given your expertise in ${recipient.industry}, I'd love to stay in touch.\n`;
  }

  let callToAction = `Would you have 15 minutes next week for a quick coffee or Zoom call? Let me know what day works best for you!`;
  if (tone === 'investor_pitch') {
    callToAction = `I'd love to send over our brief 10-slide deck and arrange a 20-minute call next week if you're open to exploring further.`;
  }

  const body = `${greeting}

${opening}
${notesSection}
${callToAction}

Best regards,

${sender.name}
${sender.role} | ${sender.company}
${sender.email}`;

  const suggestedActionItems = [
    `Send calendar invite for next week`,
    `Attach deck/portfolio link to follow-up email`,
    `Connect on LinkedIn with ${recipient.name}`
  ];

  if (notes.toLowerCase().includes('deck')) {
    suggestedActionItems.unshift(`Attach 10-slide pitch deck`);
  }
  if (notes.toLowerCase().includes('tuesday') || notes.toLowerCase().includes('monday')) {
    suggestedActionItems.unshift(`Schedule meeting as requested in notes`);
  }

  return {
    subject,
    body,
    suggestedActionItems
  };
}
