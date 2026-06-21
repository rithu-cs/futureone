import { MessageCircle } from "lucide-react";

export default function WhatsAppFab() {
  return (
    <a
      href="https://wa.me/919999999999"
      target="_blank"
      rel="noopener noreferrer"
      data-testid="whatsapp-fab"
      className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-emerald-500 hover:bg-emerald-600 transition-all flex items-center justify-center shadow-lg shadow-emerald-500/40 hover:scale-105"
      aria-label="WhatsApp Chat"
    >
      <MessageCircle className="h-7 w-7 text-white" />
    </a>
  );
}
