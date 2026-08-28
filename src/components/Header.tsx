import React from 'react';
import { Shield, Users, Camera, Search, AlertTriangle } from 'lucide-react';

interface HeaderProps {
  totalRecords: number;
  totalWithPhoto: number;
  onOpenBiometricScan: () => void;
  onOpenNewRecord: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  totalRecords,
  totalWithPhoto,
  onOpenBiometricScan,
  onOpenNewRecord,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-lg bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white flex items-center gap-2">
                  Desaparecidos RS
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Reconhecimento Facial IA
                  </span>
                </h1>
              </div>
              <p className="text-xs text-slate-400">
                Banco de dados estadual &amp; Identificação Biométrica Antropométrica (Rio Grande do Sul)
              </p>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-2.5">
            <button
              id="btn-add-record"
              onClick={onOpenNewRecord}
              className="px-3 py-2 text-xs sm:text-sm font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition flex items-center gap-1.5 cursor-pointer"
            >
              <Users className="w-4 h-4 text-slate-400" />
              <span>+ Cadastrar Registro</span>
            </button>

            <button
              id="btn-main-face-scan"
              onClick={onOpenBiometricScan}
              className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/30 border border-emerald-400/30 transition flex items-center gap-2 cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>Comparar Foto / Reconhecimento Facial</span>
            </button>
          </div>
        </div>

        {/* Quick Highlights Bar */}
        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="flex items-center gap-1.5 text-slate-300">
              <strong className="text-white font-semibold">{totalRecords}</strong> registros ativos
            </span>
            <span className="w-1 h-1 rounded-full bg-slate-700"></span>
            <span className="flex items-center gap-1.5 text-emerald-400">
              <strong className="font-semibold">{totalWithPhoto}</strong> com fotografias biométricas
            </span>
            <span className="w-1 h-1 rounded-full bg-slate-700"></span>
            <span className="text-slate-400">
              Disque Denúncia RS: <strong className="text-amber-400">181</strong> | Emergência: <strong className="text-amber-400">190 / 197</strong>
            </span>
          </div>
          <div className="text-[11px] text-slate-400">
            Comparação 1:1 e Busca 1:N no banco de imagens
          </div>
        </div>
      </div>
    </header>
  );
};
