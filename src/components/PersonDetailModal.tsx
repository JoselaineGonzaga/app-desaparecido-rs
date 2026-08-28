import React from 'react';
import { MissingPerson } from '../types';
import { calculateAge } from '../data/missingPersons';
import {
  X,
  Calendar,
  MapPin,
  ScanFace,
  Phone,
  Printer,
  Shield,
  User,
  Share2,
  AlertOctagon,
  Clock
} from 'lucide-react';

interface PersonDetailModalProps {
  person: MissingPerson | null;
  onClose: () => void;
  onSelectForBiometricMatch: (person: MissingPerson) => void;
}

export const PersonDetailModal: React.FC<PersonDetailModalProps> = ({
  person,
  onClose,
  onSelectForBiometricMatch,
}) => {
  if (!person) return null;

  const ageAtDisappearance = calculateAge(person.birthDate, person.disappearanceDate);
  const currentAge = calculateAge(person.birthDate);

  const handlePrintPoster = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl text-slate-900 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-emerald-400" />
            <div>
              <h2 className="text-base font-bold">Ficha de Desaparecimento Oficial</h2>
              <p className="text-xs text-slate-400 font-mono">ID: {person.id} • Rio Grande do Sul</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6">
            {/* Photo */}
            <div className="sm:col-span-5 flex flex-col items-center">
              <div className="w-full aspect-4/5 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shadow-inner relative flex items-center justify-center">
                <img
                  src={person.imageUrl}
                  alt={person.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900/80 text-white backdrop-blur-xs">
                  {person.hasRealPhoto ? 'FOTO REAL BIOMÉTRICA' : 'SILHUETA POLICIAL'}
                </span>
              </div>
            </div>

            {/* Info details */}
            <div className="sm:col-span-7 space-y-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Nome Completo
                </span>
                <h3 className="text-xl font-black text-slate-900 leading-snug">
                  {person.name}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
                <div>
                  <span className="text-slate-500 block">Data de Desaparecimento</span>
                  <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3.5 h-3.5 text-red-500" />
                    {person.disappearanceDate}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 block">Município / Local</span>
                  <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    {person.location}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 block">Data de Nascimento</span>
                  <span className="font-bold text-slate-800 mt-0.5 block">
                    {person.birthDate}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 block">Idade no Desaparecimento</span>
                  <span className="font-bold text-slate-800 mt-0.5 block">
                    {ageAtDisappearance !== undefined ? `${ageAtDisappearance} anos` : 'Não informada'}
                  </span>
                </div>
              </div>

              {/* Police notice card */}
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
                <AlertOctagon className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Tem informações sobre esta pessoa?</span>
                  Ligue anonimamente para o Disque-Denúncia{' '}
                  <strong className="text-amber-950 font-black">181</strong> ou Brigada Militar / Polícia Civil{' '}
                  <strong className="text-amber-950 font-black">190 / 197</strong>.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={handlePrintPoster}
            className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimir Cartaz
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-200 transition cursor-pointer"
            >
              Fechar
            </button>

            <button
              id="btn-modal-match"
              onClick={() => {
                onClose();
                onSelectForBiometricMatch(person);
              }}
              className="px-4 py-2 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <ScanFace className="w-4 h-4" />
              Comparar Foto / Biometria Facial
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
