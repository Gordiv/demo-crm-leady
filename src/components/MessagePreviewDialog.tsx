import { buildEmailPreview, buildWhatsAppPreview } from '../lib/messages';
import type { AppNotification, Lead, TeamMember } from '../types';
import { Modal } from './Modal';

interface Props {
  kind: 'email' | 'whatsapp';
  notification: AppNotification;
  lead: Lead | null;
  recipient: TeamMember;
  onClose: () => void;
}

export function MessagePreviewDialog({ kind, notification, lead, recipient, onClose }: Props) {
  const isEmail = kind === 'email';
  return (
    <Modal title={isEmail ? 'Podgląd powiadomienia e-mail' : 'Podgląd powiadomienia WhatsApp'} onClose={onClose}>
      <p className="preview-banner">Podgląd, bez wysyłki. W wersji końcowej wiadomość trafi do odbiorcy automatycznie.</p>
      {isEmail ? <EmailView notification={notification} lead={lead} recipient={recipient} /> : <WhatsAppView notification={notification} lead={lead} recipient={recipient} />}
    </Modal>
  );
}

type ViewProps = Pick<Props, 'notification' | 'lead' | 'recipient'>;

function EmailView({ notification, lead, recipient }: ViewProps) {
  const mail = buildEmailPreview(notification, lead, recipient);
  return (
    <div className="mail">
      <dl className="mail-head">
        <dt>Od</dt>
        <dd>{mail.from}</dd>
        <dt>Do</dt>
        <dd>{mail.to}</dd>
        <dt>Temat</dt>
        <dd>
          <strong>{mail.subject}</strong>
        </dd>
      </dl>
      <pre className="mail-body">{mail.body}</pre>
    </div>
  );
}

function WhatsAppView({ notification, lead, recipient }: ViewProps) {
  const wa = buildWhatsAppPreview(notification, lead, recipient);
  return (
    <div className="wa">
      <p className="wa-to">Do: {wa.to}</p>
      <div className="wa-chat">
        <pre className="wa-bubble">{wa.text}</pre>
      </div>
    </div>
  );
}
