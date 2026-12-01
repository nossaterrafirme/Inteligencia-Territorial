import React, { useState } from 'react';
import { Send, X } from 'lucide-react';
import * as turf from '@turf/turf';
import { usePlatform } from '../context/PlatformContext.tsx';
import { METHODOLOGY_VERSION } from '../../shared/methodology.ts';

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  executedTools?: string[];
  engineMode?: string;
  error?: boolean;
}

const SUGGESTED_QUESTIONS = [
  'Quais pressões são detectadas no entorno da Terra Indígena Sete de Setembro?',
  'Qual é a diferença jurídica entre CAR, SIGEF e matrícula imobiliária?',
  'Quais fontes de dados estão operacionais hoje sem tokens ou credenciais?',
  'Como funciona a proteção de patrimônio arqueológico (ARCH-PROT-001)?',
];

export const AssistantPanel: React.FC = () => {
  const { assistantOpen, setAssistantOpen, selectedProtectedArea, latestAnalysisRun, health } = usePlatform();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  if (!assistantOpen) return null;

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    const userMsg: ChatMessage = { role: 'user', text: query };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const activeTerritoryContext = selectedProtectedArea
        ? {
            name: selectedProtectedArea.name,
            kind: selectedProtectedArea.category,
            areaHa: selectedProtectedArea.areaHaComputed,
            bbox: turf.bbox(selectedProtectedArea.feature) as [number, number, number, number],
            latestRunId: latestAnalysisRun?.runId,
          }
        : undefined;

      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          activeTerritoryContext,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'model',
            text: data.error ?? 'Erro ao consultar o assistente territorial.',
            error: true,
          },
        ]);
      } else {
          setMessages((prev) => [
            ...prev,
            {
              role: 'model',
              text: data.answer,
              executedTools: data.executedTools,
              engineMode: data.engineMode,
            },
          ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: 'Falha de comunicação com o servidor ao consultar o Assistente Territorial.',
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35" role="dialog" aria-modal="true" aria-label="Assistente Territorial Unkarya">
      <div className="w-full max-w-xl bg-[#F7F6F2] h-full flex flex-col border-l border-[#D6D3C9]">
        <div className="bg-white border-b border-[#D6D3C9] px-5 py-4 flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-mono-tabular text-[#143D2B]">
              {health?.geminiConfigured
                ? `Gemini + Ferramentas determinísticas · v${METHODOLOGY_VERSION.version}`
                : `Motor determinístico local (sem token externo) · v${METHODOLOGY_VERSION.version}`}
            </div>
            <h2 className="text-lg font-semibold text-[#1A1F1C] mt-0.5">
              Assistente de Inteligência Territorial
            </h2>
            <p className="text-xs text-[#525B56] mt-0.5">
              Consulta funções determinísticas ao vivo no servidor e a minuta técnica vigente. Funciona sem exigir chaves ou tokens.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAssistantOpen(false)}
            aria-label="Fechar assistente"
            className="p-2 text-[#525B56] hover:text-[#1A1F1C]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {selectedProtectedArea && (
          <div className="bg-[#ECEAE4] border-b border-[#D6D3C9] px-5 py-2 text-xs text-[#1A1F1C]">
            <span className="font-medium">Contexto ativo:</span> {selectedProtectedArea.name} ({selectedProtectedArea.areaHaComputed.toLocaleString('pt-BR')} ha)
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 && (
            <div className="space-y-3">
              <div className="text-xs font-medium text-[#525B56]">Consultas de referência (acionam ferramentas determinísticas no servidor):</div>
              <div className="space-y-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendMessage(q)}
                    className="w-full text-left text-xs bg-white border border-[#D6D3C9] hover:border-[#143D2B] px-3.5 py-2.5 text-[#1A1F1C] transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`border p-3.5 text-xs space-y-2 ${
                msg.role === 'user'
                  ? 'bg-[#143D2B] text-[#F7F6F2] border-[#143D2B] ml-8'
                  : msg.error
                    ? 'bg-white border-[#B91C1C] text-[#B91C1C] mr-4'
                    : 'bg-white border-[#D6D3C9] text-[#1A1F1C] mr-4'
              }`}
            >
              <div className="text-[11px] font-mono-tabular opacity-75">
                {msg.role === 'user' ? 'Analista' : 'Assistente Unkarya'}
              </div>
              <div className="whitespace-pre-wrap leading-relaxed">{msg.text}</div>
              {msg.executedTools && msg.executedTools.length > 0 && (
                <div className="pt-2 border-t border-[#E4E2DA] text-[11px] text-[#525B56]">
                  <span className="font-medium text-[#1A1F1C]">Funções determinísticas executadas: </span>
                  <span className="font-mono-tabular">{msg.executedTools.join(' · ')}</span>
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="bg-white border border-[#D6D3C9] p-3.5 text-xs text-[#525B56] mr-4">
              Consultando fontes determinísticas e gerando síntese rastreável...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
          className="bg-white border-t border-[#D6D3C9] p-4 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pergunte sobre pressões, entorno, CAR/SIGEF/matrícula ou metodologia..."
            className="flex-1 border border-[#D6D3C9] bg-[#F7F6F2] px-3 py-2 text-xs text-[#1A1F1C] focus:outline-none focus:border-[#143D2B]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#143D2B] text-[#F7F6F2] hover:bg-[#1E523B] disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Enviar</span>
          </button>
        </form>
      </div>
    </div>
  );
};
